import sanitizeHtml from 'sanitize-html'

/**
 * Robust HTML sanitizer using sanitize-html.
 * Configured to allow basic formatting while stripping dangerous tags and attributes.
 * Works reliably in ESM/Vercel environments.
 */
export function sanitize(input: string): string {
	if (!input) return ''

	return sanitizeHtml(input, {
		allowedTags: [
			'b',
			'i',
			'em',
			'strong',
			'a',
			'p',
			'br',
			'ul',
			'ol',
			'li',
			'h1',
			'h2',
			'h3',
		],
		allowedAttributes: {
			a: ['href', 'name', 'target'],
		},
		// Disallow schemes like javascript:
		allowedSchemesByTag: {
			a: ['http', 'https', 'mailto', 'tel'],
		},
	}).trim()
}
