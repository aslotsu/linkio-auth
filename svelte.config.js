import adapter from '@sveltejs/adapter-vercel';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	compilerOptions: {
		// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
		runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
	},
	kit: {
		adapter: adapter({ runtime: 'nodejs22.x' }),
		// Content Security Policy, REPORT-ONLY: nothing is blocked. Browsers post
		// violations to the main app's /api/csp-report. After a week with no
		// unexpected reports, rename `reportOnly` to `directives` to enforce it.
		csp: {
			mode: 'auto',
			reportOnly: {
				'default-src': ['self'],
				'script-src': ['self'],
				'style-src': ['self', 'unsafe-inline', 'https://fonts.googleapis.com'],
				'img-src': ['self', 'data:', 'https:'],
				'font-src': ['self', 'data:', 'https://fonts.gstatic.com'],
				'connect-src': ['self', 'https://*.linkio.ca', 'https://*.supabase.co'],
				'frame-ancestors': ['none'],
				'base-uri': ['self'],
				// Sign-in forms post here; OAuth then redirects to the provider.
				'form-action': [
					'self',
					'https://*.linkio.ca',
					'https://*.supabase.co',
					'https://accounts.google.com'
				],
				'object-src': ['none'],
				'report-uri': ['https://app.linkio.ca/api/csp-report']
			}
		}
	}
};

export default config;
