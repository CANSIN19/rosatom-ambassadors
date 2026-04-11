import type { RequestHandler } from './$types'
import { getNews } from '$lib/server/data'
import { json } from '@sveltejs/kit'

export const GET: RequestHandler = async () => {
	const news = await getNews()
	return json(news)
}
