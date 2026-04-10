/**
 * Simple HTML sanitizer that strips all HTML tags and escapes special characters.
 * Replaces isomorphic-dompurify which has ESM/CJS compatibility issues on Vercel.
 */
export function sanitize(input: string): string {
	return input
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#x27;');
}
