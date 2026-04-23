import type { PageServerLoad } from './$types'
import { getCountries } from '$lib/server/data'

export const load: PageServerLoad = async () => {
	return {
		streamed: {
			countries: getCountries(),
		},
	}
}
