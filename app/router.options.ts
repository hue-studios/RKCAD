import type { RouterOptions } from '@nuxt/schema'

// Scrolling is instant and happens at the moment the new page is swapped in (never smooth during a
// transition): a page change goes to the top, Back / Forward restore the position the page was left at.
// plugins/page-transitions.client.ts waits for this before the new page is captured, so the incoming
// page (and any shared-element morph target) is already at its final scroll position.
export default <RouterOptions>{
	async scrollBehavior(to, from, savedPosition) {
		const nuxtApp = useNuxtApp()
		const transition = nuxtApp.$pageTransition as { pageReady?: () => Promise<void>; scrolled?: () => void } | undefined

		if (to.path === from.path) {
			// Query / hash change on the same page: leave the scroll position alone unless there is a hash
			return to.hash ? { el: to.hash, behavior: 'smooth' } : false
		}

		await transition?.pageReady?.()

		const top = savedPosition?.top ?? 0
		const left = savedPosition?.left ?? 0
		window.scrollTo({ top, left, behavior: 'instant' })
		transition?.scrolled?.()
		return false
	},
}
