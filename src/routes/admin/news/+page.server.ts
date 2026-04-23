import type { PageServerLoad } from './$types'
import { getNews } from '$lib/server/data'

export const load: PageServerLoad = async () => {
	return {
		streamed: {
			news: getNews(),
		},
	}
}
