/* eslint-disable no-console */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@libsql/client'
import dotenv from 'dotenv'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/libsql'
import { Argon2id } from 'oslo/password'
import * as schema from './schema.ts'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') })

const client = createClient({
	url: process.env.TURSO_CONNECTION_URL as string,
	authToken: process.env.TURSO_AUTH_TOKEN as string,
})

const db = drizzle(client, { schema })

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'adminpassword123'

// Load countries from the generated JSON file
const countriesPath = path.resolve(__dirname, './data/countries.json')
const COUNTRIES_DATA = JSON.parse(fs.readFileSync(countriesPath, 'utf-8'))

async function _seedAdmin() {
	console.log('🌱 Seeding admin user...')
	try {
		const argon2id = new Argon2id()
		const hashedPassword = await argon2id.hash(ADMIN_PASSWORD)

		const existing = await db.select().from(schema.user).where(eq(schema.user.username, ADMIN_EMAIL)).get()
		if (existing) {
			console.log('Admin user already exists. Updating password...')
			await db.update(schema.user).set({ password_hash: hashedPassword }).where(eq(schema.user.id, existing.id))
			console.log('✅ Admin password updated (hashed).')
		}
		else {
			await db.insert(schema.user).values({
				id: crypto.randomUUID(),
				username: ADMIN_EMAIL,
				password_hash: hashedPassword,
			})
			console.log(`✅ Admin user created: ${ADMIN_EMAIL}`)
		}
	}
	catch (error) {
		console.error('❌ Failed to seed admin:', error)
	}
}

async function _seedCountries() {
	console.log('🌱 Seeding countries (bulk)...')
	try {
		const existingCountries = await db.select({ code: schema.countries.code }).from(schema.countries).all()
		const existingCodes = new Set(existingCountries.map(c => c.code).filter(c => c !== null))

		const countriesToInsert = COUNTRIES_DATA
			.filter((c: { code: string }) => !existingCodes.has(c.code))
			.map((c: schema.Country) => ({
				id: crypto.randomUUID(),
				name_en: c.name_en,
				name_ru: c.name_ru,
				flag: c.flag,
				code: c.code,
				latitude: c.latitude,
				longitude: c.longitude,
			}))

		if (countriesToInsert.length > 0) {
			await db.insert(schema.countries).values(countriesToInsert)
			console.log(`✅ Bulk created ${countriesToInsert.length} countries.`)
		}
		else {
			console.log('All countries already exist. Skipping.')
		}
	}
	catch (error) {
		console.error('❌ Failed to seed countries:', error)
	}
}

async function main() {
	// await _seedAdmin()
	// await _seedCountries()
	console.log('🎉 Seeding completed!')
}

main()
