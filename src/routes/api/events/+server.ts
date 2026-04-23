import type { RequestHandler } from './$types'
import { getEvents } from '$lib/server/data'
import { json } from '@sveltejs/kit'

export const GET: RequestHandler = async () => {
	const events = await getEvents()
	return json(events)
}
