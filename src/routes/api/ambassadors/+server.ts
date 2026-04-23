import type { RequestHandler } from './$types'
import { getAmbassadors } from '$lib/server/data'
import { json } from '@sveltejs/kit'

export const GET: RequestHandler = async () => {
	const ambassadors = await getAmbassadors()
	return json(ambassadors)
}
