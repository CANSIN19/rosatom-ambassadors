import ambassadorPlaceholder from '$lib/assets/placeholders/ambassador.png'
import eventPlaceholder from '$lib/assets/placeholders/event.png'
import newsPlaceholder from '$lib/assets/placeholders/news.png'
import universityPlaceholder from '$lib/assets/placeholders/university.png'

const placeholders: Record<string, string> = {
	events: eventPlaceholder,
	news: newsPlaceholder,
	universities: universityPlaceholder,
	ambassadors: ambassadorPlaceholder,
}

export function getImageUrl(type: string, id: string, image: unknown): string {
	if (!image) {
		return placeholders[type] || placeholders.ambassadors
	}
	if (typeof image === 'string' && image.startsWith('http')) return image
	return `/api/images/${type}/${id}`
}
