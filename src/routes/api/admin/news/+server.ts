import type { NewsItem } from '$lib/server/db/schema'
import type { RequestHandler } from './$types'
import { createNews, deleteNews, getNews, updateNews } from '$lib/server/data'
import { sanitize } from '$lib/server/sanitize'
import { json } from '@sveltejs/kit'
import sharp from 'sharp'
import slugify from 'slugify'
import { z } from 'zod'

const newsSchema = z.object({
	category_en: z.string().min(1, 'Category (EN) is required'),
	category_ru: z.string().min(1, 'Category (RU) is required'),
	date: z.string().min(1, 'Date is required'),
	title_en: z.string().min(1, 'Title (EN) is required'),
	title_ru: z.string().min(1, 'Title (RU) is required'),
	slug: z.string().optional(),
	excerpt_en: z.string().optional().default(''),
	excerpt_ru: z.string().optional().default(''),
})

export const GET: RequestHandler = async () => {
	const news = await getNews()
	return json(news)
}

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 })
	}

	try {
		const formData = await request.formData()

		const rawData = {
			category_en: formData.get('category_en'),
			category_ru: formData.get('category_ru'),
			date: formData.get('date'),
			title_en: formData.get('title_en'),
			title_ru: formData.get('title_ru'),
			slug: formData.get('slug'),
			excerpt_en: formData.get('excerpt_en'),
			excerpt_ru: formData.get('excerpt_ru'),
		}

		const validation = newsSchema.safeParse(rawData)

		if (!validation.success) {
			return json({ error: validation.error.issues[0].message }, { status: 400 })
		}

		const vData = validation.data

		// Sanitize inputs
		// Note: We use Partial<NewsItem> because id and timestamps are handled by DB
		const data: Partial<NewsItem> = {
			category_en: sanitize(vData.category_en),
			category_ru: sanitize(vData.category_ru),
			date: sanitize(vData.date),
			title_en: sanitize(vData.title_en),
			title_ru: sanitize(vData.title_ru),
			slug: vData.slug
				? sanitize(vData.slug)
				: slugify(vData.title_en, { lower: true, strict: true }),
			excerpt_en: sanitize(vData.excerpt_en),
			excerpt_ru: sanitize(vData.excerpt_ru),
		}

		// Handle Image
		const imageFile = formData.get('image') as File | null
		if (imageFile && imageFile.size > 0) {
			const buffer = Buffer.from(await imageFile.arrayBuffer())
			data.image = await sharp(buffer)
				.resize(1200, 630, { fit: 'cover', withoutEnlargement: true })
				.webp({ quality: 80 })
				.toBuffer()
			data.image_mime_type = 'image/webp'
		}

		// we cast to NewsItem because createNews expects a full item or we should update createNews to accept Partial
		// Actually createNews in data.ts was updated to accept NewsItem.
		const result = await createNews(data as NewsItem)
		if (!result) {
			return json({ error: 'Failed to create' }, { status: 500 })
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

		const rawData = {
			category_en: formData.get('category_en'),
			category_ru: formData.get('category_ru'),
			date: formData.get('date'),
			title_en: formData.get('title_en'),
			title_ru: formData.get('title_ru'),
			slug: formData.get('slug'),
			excerpt_en: formData.get('excerpt_en'),
			excerpt_ru: formData.get('excerpt_ru'),
		}

		const validation = newsSchema.safeParse(rawData)

		if (!validation.success) {
			return json({ error: validation.error.issues[0].message }, { status: 400 })
		}

		const vData = validation.data

		// Sanitize inputs
		const data: Partial<NewsItem> = {
			category_en: sanitize(vData.category_en),
			category_ru: sanitize(vData.category_ru),
			date: sanitize(vData.date),
			title_en: sanitize(vData.title_en),
			title_ru: sanitize(vData.title_ru),
			excerpt_en: sanitize(vData.excerpt_en),
			excerpt_ru: sanitize(vData.excerpt_ru),
		}

		if (vData.slug) {
			data.slug = sanitize(vData.slug)
		}

		// Handle Image
		const imageFile = formData.get('image') as File | null
		if (imageFile && imageFile.size > 0) {
			const buffer = Buffer.from(await imageFile.arrayBuffer())
			data.image = await sharp(buffer)
				.resize(1200, 630, { fit: 'cover', withoutEnlargement: true })
				.webp({ quality: 80 })
				.toBuffer()
			data.image_mime_type = 'image/webp'
		}

		const result = await updateNews(id, data)
		if (!result) {
			return json({ error: 'Not found' }, { status: 404 })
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
	const success = await deleteNews(id)
	if (!success) {
		return json({ error: 'Not found' }, { status: 404 })
	}
	return json({ success: true })
}
