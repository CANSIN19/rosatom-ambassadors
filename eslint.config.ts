import antfu from '@antfu/eslint-config'

export default antfu(
	{
		svelte: true,
		typescript: true,
		stylistic: {
			indent: 'tab',
			quotes: 'single',
		},
		formatters: {
			css: true,
			html: true,
			markdown: 'prettier',
		},
	},
	{
		rules: {
			'no-undef': 'off',
			'no-unused-vars': 'off',
			'ts/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_',
				},
			],
			'ts/no-explicit-any': 'error',
			'ts/no-use-before-define': 'off',
			'node/prefer-global/process': 'off',
			'node/prefer-global/buffer': 'off',
			'svelte/no-navigation-without-resolve': 'off',
			'antfu/if-newline': 'off',
			'no-alert': 'off',
		},
	},
)
