import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	getAmbassadors,
	createAmbassador,
	updateAmbassador,
	deleteAmbassador
} from '$lib/server/data';
import sharp from 'sharp';
import slugify from 'slugify';
import { z } from 'zod';
import DOMPurify from 'isomorphic-dompurify';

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
	isAlumni: z.union([z.boolean(), z.string().transform((val) => val === 'true')]).default(false),
	awards_json: z.string().optional().default('[]')
});

export const GET: RequestHandler = async () => {
	const ambassadors = await getAmbassadors(false);
	return json(ambassadors);
};

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		const formData = await request.formData();

		// Parse and validate fields
		// formData.get() returns null for missing fields; Zod expects string | undefined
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
			awards_json: formData.get('awards_json')?.toString() || '[]'
		};

		const validation = ambassadorSchema.safeParse(rawData);

		if (!validation.success) {
			return json({ error: validation.error.issues[0].message }, { status: 400 });
		}

		const vData = validation.data;

		// Sanitize inputs
		const data = {
			name_en: DOMPurify.sanitize(vData.name_en),
			name_ru: DOMPurify.sanitize(vData.name_ru),
			slug: vData.slug
				? DOMPurify.sanitize(vData.slug)
				: slugify(vData.name_en, { lower: true, strict: true }),
			email: DOMPurify.sanitize(vData.email || ''),
			country_en: DOMPurify.sanitize(vData.country_en),
			country_ru: DOMPurify.sanitize(vData.country_ru),
			role_en: DOMPurify.sanitize(vData.role_en),
			role_ru: DOMPurify.sanitize(vData.role_ru),
			about_en: DOMPurify.sanitize(vData.about_en),
			about_ru: DOMPurify.sanitize(vData.about_ru),
			contributions_en: DOMPurify.sanitize(vData.contributions_en),
			contributions_ru: DOMPurify.sanitize(vData.contributions_ru),
			isAlumni: vData.isAlumni,
			awards_json: vData.awards_json
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} as Record<string, any>;

		// Handle Image
		const imageFile = formData.get('image') as File | null;
		if (imageFile && imageFile.size > 0) {
			const buffer = Buffer.from(await imageFile.arrayBuffer());
			data.image = await sharp(buffer)
				.resize(800, 800, { fit: 'inside', withoutEnlargement: true })
				.webp({ quality: 80 })
				.toBuffer();
			data.image_mime_type = 'image/webp';
		}

		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const ambassador = await createAmbassador(data as any);
		if (!ambassador) {
			return json({ error: 'Failed to create ambassador' }, { status: 500 });
		}
		return json({ id: ambassador.id, success: true }, { status: 201 });
	} catch (error) {
		console.error('API POST Error:', error);
		const message = error instanceof Error ? error.message : 'Server error';
		return json({ error: message }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		const formData = await request.formData();
		const id = formData.get('id') as string;

		if (!id) {
			return json({ error: 'Missing ID' }, { status: 400 });
		}

		// Parse and validate fields
		// formData.get() returns null for missing fields; Zod expects string | undefined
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
			awards_json: formData.get('awards_json')?.toString() || '[]'
		};

		const validation = ambassadorSchema.safeParse(rawData);

		if (!validation.success) {
			return json({ error: validation.error.issues[0].message }, { status: 400 });
		}

		const vData = validation.data;

		// Sanitize inputs
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const data: any = {
			name_en: DOMPurify.sanitize(vData.name_en),
			name_ru: DOMPurify.sanitize(vData.name_ru),
			country_en: DOMPurify.sanitize(vData.country_en),
			country_ru: DOMPurify.sanitize(vData.country_ru),
			role_en: DOMPurify.sanitize(vData.role_en),
			role_ru: DOMPurify.sanitize(vData.role_ru),
			about_en: DOMPurify.sanitize(vData.about_en),
			about_ru: DOMPurify.sanitize(vData.about_ru),
			contributions_en: DOMPurify.sanitize(vData.contributions_en),
			contributions_ru: DOMPurify.sanitize(vData.contributions_ru),
			isAlumni: vData.isAlumni,
			awards_json: vData.awards_json,
			email: DOMPurify.sanitize(vData.email || '')
		};

		if (vData.slug) {
			data.slug = DOMPurify.sanitize(vData.slug);
		}

		// Handle Image
		const imageFile = formData.get('image') as File | null;
		if (imageFile && imageFile.size > 0) {
			const buffer = Buffer.from(await imageFile.arrayBuffer());
			data.image = await sharp(buffer)
				.resize(800, 800, { fit: 'inside', withoutEnlargement: true })
				.webp({ quality: 80 })
				.toBuffer();
			data.image_mime_type = 'image/webp';
		}

		const ambassador = await updateAmbassador(id, data);
		if (!ambassador) {
			return json({ error: 'Ambassador not found' }, { status: 404 });
		}
		return json({ id: ambassador.id, success: true });
	} catch (error) {
		console.error('API PUT Error:', error);
		const message = error instanceof Error ? error.message : 'Server error';
		return json({ error: message }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const { id } = await request.json();
	const success = await deleteAmbassador(id);
	if (!success) {
		return json({ error: 'Not found' }, { status: 404 });
	}
	return json({ success: true });
};
