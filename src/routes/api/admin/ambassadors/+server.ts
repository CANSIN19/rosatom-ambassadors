import type { NewAmbassador, NewAward } from '$lib/server/db/schema'
import type { RequestHandler } from './$types'
import {
	createAmbassador,
	deleteAmbassador,
	getAmbassadorsWithAwards,
	updateAmbassador,
} from '$lib/server/data'
import { sanitize } from '$lib/server/sanitize'
import { json } from '@sveltejs/kit'
import sharp from 'sharp'
import slugify from 'slugify'
import { z } from 'zod'

const awardSchema = z.object({
	title_en: z.string().min(1, 'Award title (EN) is required'),
	title_ru: z.string().min(1, 'Award title (RU) is required'),
	year: z.string().optional(),
	description_en: z.string().optional(),
	description_ru: z.string().optional(),
})

const ambassadorSchema = z.object({
	name_en: z.string().min(1, 'Name (EN) is required'),
	name_ru: z.string().min(1, 'Name (RU) is required'),
	slug: z.string().optional(),
	email: z.string().email().optional().or(z.literal('')),
	country_en: z.string().min(1, 'Country (EN) is required'),
	country_ru: z.string().min(1, 'Country (RU) is required'),
	role_en: z.string().min(1, 'Role (EN) is required'),
	role_ru: z.string().min(1, 'Role (RU) is required'),
	about_en: z.string().optional().default(''),
	about_ru: z.string().optional().default(''),
	contributions_en: z.string().optional().default(''),
	contributions_ru: z.string().optional().default(''),
	isAlumni: z.union([z.boolean(), z.string().transform(val => val === 'true')]).default(false),
	awards: z.array(awardSchema).optional().default([]),
})

export const GET: RequestHandler = async () => {
	const ambassadors = await getAmbassadorsWithAwards(false)
	return json(ambassadors)
}

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 })
	}

	try {
		const formData = await request.formData()

		const awardsJson = formData.get('awards_json')?.toString() || '[]'
		let parsedAwards: z.infer<typeof awardSchema>[] = []
		try {
			parsedAwards = JSON.parse(awardsJson)
		}
		catch {
			parsedAwards = []
		}

		const rawData = {
			name_en: formData.get('name_en')?.toString() ?? '',
			name_ru: formData.get('name_ru')?.toString() ?? '',
			slug: formData.get('slug')?.toString() || undefined,
			email: formData.get('email')?.toString() || '',
			country_en: formData.get('country_en')?.toString() ?? '',
			country_ru: formData.get('country_ru')?.toString() ?? '',
			role_en: formData.get('role_en')?.toString() ?? '',
			role_ru: formData.get('role_ru')?.toString() ?? '',
			about_en: formData.get('about_en')?.toString() ?? '',
			about_ru: formData.get('about_ru')?.toString() ?? '',
			contributions_en: formData.get('contributions_en')?.toString() ?? '',
			contributions_ru: formData.get('contributions_ru')?.toString() ?? '',
			isAlumni: formData.get('isAlumni')?.toString() ?? 'false',
			awards: parsedAwards,
		}

		const validation = ambassadorSchema.safeParse(rawData)

		if (!validation.success) {
			return json({ error: validation.error.issues[0].message }, { status: 400 })
		}

		const vData = validation.data

		const ambassadorData: NewAmbassador = {
			name_en: sanitize(vData.name_en),
			name_ru: sanitize(vData.name_ru),
			slug: vData.slug
				? sanitize(vData.slug)
				: slugify(vData.name_en, { lower: true, strict: true }),
			email: sanitize(vData.email || ''),
			country_en: sanitize(vData.country_en),
			country_ru: sanitize(vData.country_ru),
			role_en: sanitize(vData.role_en),
			role_ru: sanitize(vData.role_ru),
			about_en: sanitize(vData.about_en),
			about_ru: sanitize(vData.about_ru),
			contributions_en: sanitize(vData.contributions_en),
			contributions_ru: sanitize(vData.contributions_ru),
			isAlumni: vData.isAlumni,
		}

		const imageFile = formData.get('image') as File | null
		if (imageFile && imageFile.size > 0) {
			const buffer = Buffer.from(await imageFile.arrayBuffer())
			ambassadorData.image = await sharp(buffer)
				.resize(800, 800, { fit: 'inside', withoutEnlargement: true })
				.webp({ quality: 80 })
				.toBuffer()
			ambassadorData.image_mime_type = 'image/webp'
		}

		const awardsList: Omit<NewAward, 'ambassador_id' | 'id'>[] = vData.awards.map(a => ({
			title_en: sanitize(a.title_en),
			title_ru: sanitize(a.title_ru),
			year: a.year ? sanitize(a.year) : null,
			description_en: a.description_en ? sanitize(a.description_en) : null,
			description_ru: a.description_ru ? sanitize(a.description_ru) : null,
		}))

		const result = await createAmbassador(ambassadorData, awardsList)
		if (!result) {
			return json({ error: 'Failed to create ambassador' }, { status: 500 })
		}
		return json({ id: result.id, success: true }, { status: 201 })
	}
	catch (error) {
		console.error('API POST Error:', error)
		const message = error instanceof Error ? error.message : 'Server error'
		return json({ error: message }, { status: 500 })
	}
}

export const PUT: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 })
	}

	try {
		const formData = await request.formData()
		const id = formData.get('id') as string

		if (!id) {
			return json({ error: 'Missing ID' }, { status: 400 })
		}

		const awardsJson = formData.get('awards_json')?.toString() || '[]'
		let parsedAwards: z.infer<typeof awardSchema>[] = []
		try {
			parsedAwards = JSON.parse(awardsJson)
		}
		catch {
			parsedAwards = []
		}

		const rawData = {
			name_en: formData.get('name_en')?.toString() ?? '',
			name_ru: formData.get('name_ru')?.toString() ?? '',
			slug: formData.get('slug')?.toString() || undefined,
			email: formData.get('email')?.toString() || '',
			country_en: formData.get('country_en')?.toString() ?? '',
			country_ru: formData.get('country_ru')?.toString() ?? '',
			role_en: formData.get('role_en')?.toString() ?? '',
			role_ru: formData.get('role_ru')?.toString() ?? '',
			about_en: formData.get('about_en')?.toString() ?? '',
			about_ru: formData.get('about_ru')?.toString() ?? '',
			contributions_en: formData.get('contributions_en')?.toString() ?? '',
			contributions_ru: formData.get('contributions_ru')?.toString() ?? '',
			isAlumni: formData.get('isAlumni')?.toString() ?? 'false',
			awards: parsedAwards,
		}

		const validation = ambassadorSchema.safeParse(rawData)

		if (!validation.success) {
			return json({ error: validation.error.issues[0].message }, { status: 400 })
		}

		const vData = validation.data

		const ambassadorData: Partial<NewAmbassador> = {
			name_en: sanitize(vData.name_en),
			name_ru: sanitize(vData.name_ru),
			country_en: sanitize(vData.country_en),
			country_ru: sanitize(vData.country_ru),
			role_en: sanitize(vData.role_en),
			role_ru: sanitize(vData.role_ru),
			about_en: sanitize(vData.about_en),
			about_ru: sanitize(vData.about_ru),
			contributions_en: sanitize(vData.contributions_en),
			contributions_ru: sanitize(vData.contributions_ru),
			isAlumni: vData.isAlumni,
			email: sanitize(vData.email || ''),
		}

		if (vData.slug) {
			ambassadorData.slug = sanitize(vData.slug)
		}

		const imageFile = formData.get('image') as File | null
		if (imageFile && imageFile.size > 0) {
			const buffer = Buffer.from(await imageFile.arrayBuffer())
			ambassadorData.image = await sharp(buffer)
				.resize(800, 800, { fit: 'inside', withoutEnlargement: true })
				.webp({ quality: 80 })
				.toBuffer()
			ambassadorData.image_mime_type = 'image/webp'
		}

		const awardsList: Omit<NewAward, 'ambassador_id' | 'id'>[] = vData.awards.map(a => ({
			title_en: sanitize(a.title_en),
			title_ru: sanitize(a.title_ru),
			year: a.year ? sanitize(a.year) : null,
			description_en: a.description_en ? sanitize(a.description_en) : null,
			description_ru: a.description_ru ? sanitize(a.description_ru) : null,
		}))

		const result = await updateAmbassador(id, ambassadorData, awardsList)
		if (!result) {
			return json({ error: 'Ambassador not found' }, { status: 404 })
		}
		return json({ id: result.id, success: true })
	}
	catch (error) {
		console.error('API PUT Error:', error)
		const message = error instanceof Error ? error.message : 'Server error'
		return json({ error: message }, { status: 500 })
	}
}

export const DELETE: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 })
	}

	const { id } = (await request.json()) as { id: string }
	const success = await deleteAmbassador(id)
	if (!success) {
		return json({ error: 'Not found' }, { status: 404 })
	}
	return json({ success: true })
}
