import type { PageServerLoad } from './$types'
import { getAmbassadors, getCountries } from '$lib/server/data'

export const load: PageServerLoad = async () => {
	return {
		streamed: {
			ambassadors: getAmbassadors(false),
			countries: getCountries(),
		},
	}
}
