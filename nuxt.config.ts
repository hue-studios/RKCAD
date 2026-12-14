export default defineNuxtConfig({
	ssr: true,
	app: {
		// Page-to-page motion is handled by plugins/page-transitions.client.ts (View Transitions API,
		// with a CSS cross-fade fallback set per navigation), not by a global Vue <Transition>.
		pageTransition: false,
		head: {
			link: [
				// Self-hosted Helvetica Neue faces rendered above the fold on every page.
				// (Ult Lt is only used on the home page, so it is not preloaded globally.)
				...[
					'aff68211-86bb-476d-882e-f7a3face144c', // HelveticaNeueW01-Thin (body / html default)
					'5a13f7d1-b615-418e-bc3a-525001b9a671', // HelveticaNeueW01-45Ligh (font-bold)
				].map((id) => ({
					rel: 'preload',
					as: 'font',
					type: 'font/woff2',
					href: `/fonts/${id}.woff2`,
					crossorigin: 'anonymous',
				})),
				// Monotype (fonts.com) licence pageview beacon. Returns an empty stylesheet;
				// media="print" keeps it off the critical render path while still requesting it.
				{
					rel: 'stylesheet',
					href: 'https://fast.fonts.net/t/1.css?apiType=css&projectid=fc18d970-c0d6-4bd4-b982-93d12102f11f',
					media: 'print',
				},
				{
					rel: 'preconnect',
					href: 'https://admin.rkcad.com',
				},
				{
					rel: 'preconnect',
					href: 'https://plausible.io',
				},
				{
					rel: 'icon',
					type: 'image/x-icon',
					href: '/favicon.ico',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '57x57',
					href: '/images/icons/apple-icon-57x57.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '60x60',
					href: '/images/icons/apple-icon-60x60.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '72x72',
					href: '/images/icons/apple-icon-72x72.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '76x76',
					href: '/images/icons/apple-icon-76x76.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '114x114',
					href: '/images/icons/apple-icon-114x114.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '120x120',
					href: '/images/icons/apple-icon-120x120.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '144x144',
					href: '/images/icons/apple-icon-144x144.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '152x152',
					href: '/images/icons/apple-icon-152x152.png',
				},
				{
					rel: 'apple-touch-icon',
					sizes: '180x180',
					href: '/images/icons/apple-icon-180x180.png',
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '192x192',
					href: '/images/icons/android-icon-192x192.png',
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '32x32',
					href: '/images/icons/favicon-32x32.png',
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '96x96',
					href: '/icons/favicon-96x96.png',
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '16x16',
					href: '/images/icons/favicon-16x16.png',
				},
				{
					rel: 'manifest',
					href: '/manifest.json',
				},
			],
		},
	},

	// Order matters and reproduces the previous cascade exactly:
	// custom CSS, then Tailwind (emitted once), then the former @nuxt/ui base styles.
	css: ['~/assets/css/main.css', '~/assets/css/tailwind.css', '~/assets/css/ui-base.css'],

	tailwindcss: {
		// tailwind.css is listed in `css` above; don't let the module inject it a second time.
		cssPath: false,
	},

	colorMode: {
		// Previously configured by @nuxt/ui: adds `dark`/`light` to <html> from the OS preference.
		classSuffix: '',
	},

	routeRules: {
		// Page HTML: cached at Vercel's edge (ISR), regenerated in the background at most every 10 min.
		'/**': { isr: 600 },
		// Self-hosted font files never change (content-addressed names).
		'/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
	},

	imports: {
		dirs: ['stores'],
	},

	modules: [
		'@nuxt/image',
		'@nuxtjs/color-mode',
		'@vueuse/nuxt',
		'@nuxtjs/plausible',
		'@nuxtjs/tailwindcss',
		// '@nuxtjs/seo',
		[
			'@pinia/nuxt',
			{
				autoImports: ['defineStore', 'acceptHMRUpdate'],
			},
		],
		[
			'@vee-validate/nuxt',
			{
				// disable or enable auto imports
				autoImports: true,
				// Use different names for components
				componentNames: {
					Form: 'VeeForm',
					Field: 'VeeField',
					ErrorMessage: 'VeeErrorMessage',
				},
			},
		],
		'nuxt-directus-next',
		'nuxt-icon',
	],

	// Nuxt DevTools only ever run in `nuxt dev`; never part of a production build.
	devtools: {
		enabled: process.env.NODE_ENV !== 'production',
		vscode: {},
	},

	plausible: {
		domain: 'rkcad.com',
	},

	directus: {
		url: process.env.DIRECTUS_URL || '',
		staticToken: process.env.DIRECTUS_STATIC_TOKEN,
	},

	runtimeConfig: {
		public: {
			assetsUrl: process.env.DIRECTUS_URL + '/assets/',
			staticToken: process.env.DIRECTUS_STATIC_TOKEN || '',
			adminUrl: process.env.DIRECTUS_URL || '',
			plausible: {
				domain: 'rkcad.com',
			},
		},
	},

	postcss: {
		plugins: {
			'postcss-import': {},
			'tailwindcss/nesting': {},
			tailwindcss: {},
			autoprefixer: {},
		},
	},

	image: {
		provider: 'directus',
		directus: {
			baseURL: `https://admin.rkcad.com/assets/`,
		},
	},

	build: {
		transpile: ['swiper'],
	},

	vite: {
		optimizeDeps: {
			include: ['vue', 'pinia'],
		},
	},
})
