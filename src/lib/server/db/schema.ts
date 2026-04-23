import type { InferInsertModel, InferSelectModel } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { blob, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const user = sqliteTable('user', {
	id: text('id').primaryKey(),
	username: text('username').notNull().unique(),
	password_hash: text('password_hash').notNull(),
})

export const session = sqliteTable('session', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id),
	expiresAt: integer('expires_at').notNull(),
})

export const ambassadors = sqliteTable('ambassadors', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	slug: text('slug').unique(),
	email: text('email'),
	name_en: text('name_en').notNull(),
	name_ru: text('name_ru').notNull(),
	country_id: text('country_id').references(() => countries.id),
	country_en: text('country_en').notNull(),
	country_ru: text('country_ru').notNull(),
	role_en: text('role_en').notNull(),
	role_ru: text('role_ru').notNull(),
	about_en: text('about_en'),
	about_ru: text('about_ru'),
	contributions_en: text('contributions_en'),
	contributions_ru: text('contributions_ru'),
	image: blob('image'),
	image_mime_type: text('image_mime_type'),
	isAlumni: integer('is_alumni', { mode: 'boolean' }).default(false),
	created: text('created').default(sql`CURRENT_TIMESTAMP`),
	updated: text('updated').default(sql`CURRENT_TIMESTAMP`),
})

export const awards = sqliteTable('awards', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	ambassador_id: text('ambassador_id')
		.notNull()
		.references(() => ambassadors.id, { onDelete: 'cascade' }),
	title_en: text('title_en').notNull(),
	title_ru: text('title_ru').notNull(),
	year: text('year'),
	description_en: text('description_en'),
	description_ru: text('description_ru'),
	created: text('created').default(sql`CURRENT_TIMESTAMP`),
})

export const events = sqliteTable('events', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	slug: text('slug').unique(),
	title_en: text('title_en').notNull(),
	title_ru: text('title_ru').notNull(),
	date_day: text('date_day').notNull(),
	date_month_en: text('date_month_en').notNull(),
	date_month_ru: text('date_month_ru').notNull(),
	time: text('time').notNull(),
	location_en: text('location_en').notNull(),
	location_ru: text('location_ru').notNull(),
	description_en: text('description_en'),
	description_ru: text('description_ru'),
	image: blob('image'),
	image_mime_type: text('image_mime_type'),
	event_date: text('event_date'),
	created: text('created').default(sql`CURRENT_TIMESTAMP`),
	updated: text('updated').default(sql`CURRENT_TIMESTAMP`),
})

export const news = sqliteTable('news', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	slug: text('slug').unique(),
	category_en: text('category_en').notNull(),
	category_ru: text('category_ru').notNull(),
	date: text('date').notNull(),
	title_en: text('title_en').notNull(),
	title_ru: text('title_ru').notNull(),
	excerpt_en: text('excerpt_en'),
	excerpt_ru: text('excerpt_ru'),
	content_en: text('content_en'),
	content_ru: text('content_ru'),
	image: blob('image'),
	image_mime_type: text('image_mime_type'),
	created: text('created').default(sql`CURRENT_TIMESTAMP`),
	updated: text('updated').default(sql`CURRENT_TIMESTAMP`),
})

export const countries = sqliteTable('countries', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name_en: text('name_en').notNull(),
	name_ru: text('name_ru').notNull(),
	flag: text('flag'),
	code: text('code').unique(),
	latitude: text('latitude'),
	longitude: text('longitude'),
	created: text('created').default(sql`CURRENT_TIMESTAMP`),
	updated: text('updated').default(sql`CURRENT_TIMESTAMP`),
})

export const cms_content = sqliteTable('cms_content', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	key: text('key').unique().notNull(),
	image: blob('image'),
	image_mime_type: text('image_mime_type'),
	updated: text('updated').default(sql`CURRENT_TIMESTAMP`),
})

export const messages = sqliteTable('messages', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name: text('name').notNull(),
	contact: text('contact').notNull(),
	message: text('message').notNull(),
	is_read: integer('is_read', { mode: 'boolean' }).default(false),
	created: text('created').default(sql`CURRENT_TIMESTAMP`),
})

export const universities = sqliteTable('universities', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name_en: text('name_en').notNull(),
	name_ru: text('name_ru').notNull(),
	city_en: text('city_en'),
	city_ru: text('city_ru'),
	website: text('website'),
	founded: text('founded'),
	student_count: integer('student_count'),
	intl_student_count: integer('intl_student_count'),
	budget_places: integer('budget_places'),
	program_count: integer('program_count'),
	image: blob('image'),
	image_mime_type: text('image_mime_type'),
	created: text('created').default(sql`CURRENT_TIMESTAMP`),
	updated: text('updated').default(sql`CURRENT_TIMESTAMP`),
})

export type User = InferSelectModel<typeof user>
export type NewUser = InferInsertModel<typeof user>

export type Session = InferSelectModel<typeof session>
export type NewSession = InferInsertModel<typeof session>

export type Ambassador = InferSelectModel<typeof ambassadors>
export type NewAmbassador = InferInsertModel<typeof ambassadors>

export type Award = InferSelectModel<typeof awards>
export type NewAward = InferInsertModel<typeof awards>

export type AmbassadorWithAwards = Ambassador & { awards: Award[], flag?: string | null }

export type Event = InferSelectModel<typeof events>
export type NewEvent = InferInsertModel<typeof events>

export type NewsItem = InferSelectModel<typeof news>
export type NewNewsItem = InferInsertModel<typeof news>

export type Country = InferSelectModel<typeof countries> & { ambassador_count?: number }
export type NewCountry = InferInsertModel<typeof countries>

export type CMSContent = InferSelectModel<typeof cms_content>
export type NewCMSContent = InferInsertModel<typeof cms_content>

export type Message = InferSelectModel<typeof messages>
export type NewMessage = InferInsertModel<typeof messages>

export type University = InferSelectModel<typeof universities>
export type NewUniversity = InferInsertModel<typeof universities>

export interface Stat {
	ambassadors: number
	activeAmbassadors: number
	events: number
	news: number
	countries: number
	messages: number
	unreadMessages: number
}
