import type { PageServerLoad } from './$types'
import { getAmbassadors, getCountries, getEvents, getMessages, getNews } from '$lib/server/data'

const DATE_REGEX = /\d+/

export const load: PageServerLoad = async ({ locals }) => {
	// Ensure user is authenticated (though layout handles this, it's good practice)
	if (!locals.user) {
		return {
			stats: {
				ambassadors: 0,
				activeAmbassadors: 0,
				events: 0,
				news: 0,
				countries: 0,
				messages: 0,
				unreadMessages: 0,
			},
			recentMessages: [],
			topCountries: [],
			upcomingEvents: [],
			recentNews: [],
			ambassadorRoles: [],
		}
	}

	const [ambassadors, events, news, countries, messages] = await Promise.all([
		getAmbassadors(false), // Fetch all to count active/inactive if needed
		getEvents(),
		getNews(),
		getCountries(true), // Only countries with ambassadors for the "Top Countries" list
		getMessages(),
	])

	const unreadMessagesCount = messages.filter(m => !m.is_read).length

	// Helper to parse event dates for sorting
	const monthMap: Record<string, number> = {
		January: 0,
		February: 1,
		March: 2,
		April: 3,
		May: 4,
		June: 5,
		July: 6,
		August: 7,
		September: 8,
		October: 9,
		November: 10,
		December: 11,
	}

	const now = new Date()
	const currentSortValue = now.getMonth() * 100 + now.getDate()

	const upcomingEvents = events
		.map((e) => {
			const month = monthMap[e.date_month_en] ?? 0
			const day = Number.parseInt(e.date_day.match(DATE_REGEX)?.[0] || '1', 10)
			return { ...e, sortValue: month * 100 + day }
		})
		.sort((a, b) => a.sortValue - b.sortValue)
		.filter(e => e.sortValue >= currentSortValue)
		.slice(0, 5)

	const stats = {
		ambassadors: ambassadors.length,
		activeAmbassadors: ambassadors.filter(a => !a.isAlumni).length,
		events: events.length,
		news: news.length,
		countries: new Set(ambassadors.map(a => a.country_en)).size,
		messages: messages.length,
		unreadMessages: unreadMessagesCount,
	}

	// Get 5 recent messages
	const recentMessages = messages.slice(0, 5)

	// Get top 5 countries by ambassador count
	const topCountries = countries
		.sort((a, b) => (b.ambassador_count || 0) - (a.ambassador_count || 0))
		.slice(0, 5)

	// Get 5 recent news
	const recentNews = news
		.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
		.slice(0, 5)

	// Aggregate ambassador roles
	const roleCounts: Record<string, number> = {}
	ambassadors.forEach((a) => {
		if (!a.isAlumni && a.role_en) {
			roleCounts[a.role_en] = (roleCounts[a.role_en] || 0) + 1
		}
	})

	const ambassadorRoles = Object.entries(roleCounts)
		.map(([role, count]) => ({ role, count }))
		.sort((a, b) => b.count - a.count)

	return {
		stats,
		recentMessages,
		topCountries,
		upcomingEvents,
		recentNews,
		ambassadorRoles,
	}
}
