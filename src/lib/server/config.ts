import { env } from '$env/dynamic/private'
import { z } from 'zod'

/**
 * Environment variable validation schema.
 *
 * Required variables will crash the app if missing.
 * Optional variables will log a warning about degraded functionality.
 */
const envSchema = z.object({
	// Database (required — nothing works without these)
	TURSO_CONNECTION_URL: z.string().min(1, 'Database connection URL is required'),
	TURSO_AUTH_TOKEN: z.string().optional(),

	// Admin seed credentials
	ADMIN_EMAIL: z.string().email().optional(),
	ADMIN_PASSWORD: z.string().min(6).optional(),

	// Telegram notifications
	TELEGRAM_BOT_TOKEN: z.string().optional(),
	THE_USER_CHAT_ID: z.string().optional(),

	// Deployment
	DEPLOY_TARGET: z.string().optional(),
	ORIGIN: z.string().url().optional(),
})

type Env = z.infer<typeof envSchema>

/**
 * Feature impact map — explains what breaks when an optional env is missing.
 */
const featureImpact: Record<string, string> = {
	TURSO_AUTH_TOKEN: '⚠️  Remote Turso database connections will fail (local file:db still works)',
	ADMIN_EMAIL: '⚠️  Admin seed will use default credentials (admin@example.com)',
	ADMIN_PASSWORD: '⚠️  Admin seed will use a weak default password',
	TELEGRAM_BOT_TOKEN: '⚠️  Contact form messages will NOT be forwarded to Telegram',
	THE_USER_CHAT_ID: '⚠️  Contact form messages will NOT be forwarded to Telegram',
	DEPLOY_TARGET: 'ℹ️  Defaulting to Vercel adapter (set to "node" for Docker/Coolify)',
	ORIGIN: 'ℹ️  CSRF origin not set — required for Docker/self-hosted deployments',
}

function validateEnv(): Env {
	const result = envSchema.safeParse(env)

	if (result.success) {
		// Check for optional but recommended vars
		const warnings: string[] = []

		for (const [key, impact] of Object.entries(featureImpact)) {
			if (!env[key]) {
				warnings.push(`  ${key}: ${impact}`)
			}
		}

		if (warnings.length > 0) {
			console.warn('\n┌─────────────────────────────────────────────┐')
			console.warn('│  🔧 Missing optional environment variables  │')
			console.warn('└─────────────────────────────────────────────┘')
			warnings.forEach(w => console.warn(w))
			console.warn('')
		}

		return result.data
	}

	// Required env vars are missing — fatal
	const errors = result.error.issues.map(
		issue => `  ❌ ${issue.path.join('.')}: ${issue.message}`,
	)

	console.error('\n┌──────────────────────────────────────────────────┐')
	console.error('│  💀 Missing REQUIRED environment variables        │')
	console.error('│  The application cannot start without these.      │')
	console.error('└──────────────────────────────────────────────────┘')
	errors.forEach(e => console.error(e))
	console.error('\n  → Check your .env file against .env.example\n')

	throw new Error(`Environment validation failed: ${errors.length} error(s)`)
}

export const config = validateEnv()
