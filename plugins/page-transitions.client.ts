// Page-to-page motion.
//
// Browsers with the View Transitions API: the outgoing and incoming pages overlap in one cross-fade, with
// a small directional move (assets/css/main.css, "Page transitions"). The header, logo, nav button,
// background mark and loading bar are lifted out of the animating page so they stay perfectly still,
// and the clicked project / press card grows into the first gallery image of its detail page (and back).
// Other browsers get a short CSS opacity fade-in of the new page (Vue <Transition> "page-xfade").
//
// Nuxt's built-in `experimental.viewTransition` is not used: in this Nuxt version it skips the transition
// altogether for prefers-reduced-motion users (who should get a short cross-fade), and it gives no hook
// between "new page rendered" and "new page captured", which is where the scroll position, the page class
// and the shared-element names have to be set.
//
// Navigation is made instant first: a link's data (and above-the-fold image) is fetched when the pointer
// goes over it, it is touched or focused, so by the click the new page renders from cache.
import { nextTick } from 'vue'
import { usePageStore } from '~~/store/PageStore'
import { pageDefinitionForPath, warmPageData } from '~~/utils/pageData'

// Longest we hold a navigation to finish fetching the next page's data before transitioning anyway
// (the loading bar shows meanwhile). Warmed links take no time here.
const WARM_CAP = 1500
// Longest the incoming page may take to render inside the transition before it is shown regardless
const RENDER_CAP = 2500
// Longest we wait for the morph target image to decode
const DECODE_CAP = 600

const HERO = 'rkc-hero'
const PROJECTS = '/interior-design-architecture-portfolio'
const PRESS = '/architecture-design-press-awards'

type Deferred = { promise: Promise<void>; resolve: () => void }

function deferred(): Deferred {
	let resolve!: () => void
	const promise = new Promise<void>((r) => (resolve = r))
	return { promise, resolve }
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const trimSlash = (path: string) => path.replace(/\/+$/, '') || '/'

const listOf = (path: string) => {
	const m = trimSlash(path).match(/^(\/[^/]+)\/[^/]+$/)
	return m && (m[1] === PROJECTS || m[1] === PRESS) ? m[1] : null
}

const isDetail = (path: string) => listOf(path) !== null

// Fully on screen, and not clipped by the slider it sits in (a snapshot ignores ancestors' clipping, so a
// partly hidden card would pop to full size as the morph starts)
function fullyVisible(el: Element | null | undefined) {
	if (!el) return false
	const r = el.getBoundingClientRect()
	if (!r.width || !r.height) return false

	const inBox = (b: { top: number; left: number; bottom: number; right: number }) =>
		r.top >= b.top - 1 && r.left >= b.left - 1 && r.bottom <= b.bottom + 1 && r.right <= b.right + 1

	if (!inBox({ top: 0, left: 0, bottom: window.innerHeight, right: document.documentElement.clientWidth })) return false
	const slider = el.closest('swiper-container')
	return !slider || inBox(slider.getBoundingClientRect())
}

const cardOf = (link: Element | null | undefined) =>
	(link?.closest('swiper-slide, .article-card-wrapper') as HTMLElement | null) ?? null

function visibleCardFor(path: string) {
	for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
		if (trimSlash(a.pathname) !== trimSlash(path)) continue
		const card = cardOf(a)
		if (card && card.querySelector('img') && fullyVisible(card)) return card
	}

	return null
}

const galleryHero = () =>
	document.querySelector<HTMLImageElement>('.gallerySwiper .swiper-slide-active .main-image') ??
	document.querySelector<HTMLImageElement>('.gallerySwiper .main-image')

async function waitFor<T>(find: () => T | null, ms: number) {
	const end = performance.now() + ms

	for (;;) {
		const found = find()
		if (found || performance.now() > end) return found
		await nextTick()
		await wait(16)
	}
}

export default defineNuxtPlugin((nuxtApp) => {
	const router = useRouter()
	const html = document.documentElement
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
	const supportsViewTransitions = typeof document.startViewTransition === 'function'

	// ---- Warming the next page -----------------------------------------------------------------------
	let directus: any
	const getDirectus = () => (directus ??= nuxtApp.runWithContext(() => useDirectusItems()))

	function warm(to: string) {
		const path = router.resolve(to).path
		if (trimSlash(path) === trimSlash(router.currentRoute.value.path)) return Promise.resolve()
		preloadRouteComponents(path).catch(() => {})
		return warmPageData(pageDefinitionForPath(path), getDirectus())
	}

	function onIntent(event: Event) {
		const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
		if (!link || link.target === '_blank' || link.origin !== location.origin) return
		warm(link.pathname)
	}

	for (const type of ['pointerover', 'pointerdown', 'focusin', 'touchstart']) {
		document.addEventListener(type, onIntent, { passive: true, capture: true })
	}

	// What was clicked (capture phase: before handlers close the nav drawer)
	let lastClick: { link: HTMLAnchorElement | null; drawerOpen: boolean; time: number } | null = null

	document.addEventListener(
		'click',
		(event) => {
			lastClick = {
				link: ((event.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null) ?? null,
				drawerOpen: !!(document.getElementById('nav-drawer-toggle') as HTMLInputElement | null)?.checked,
				time: performance.now(),
			}
		},
		{ capture: true },
	)

	// Back / Forward: which way through history (vue-router keeps `position` in history.state)
	let historyStep = 0
	let lastPosition = (history.state?.position as number) ?? 0

	window.addEventListener('popstate', (event) => {
		const position = event.state?.position
		historyStep = typeof position === 'number' ? Math.sign(position - lastPosition) || -1 : -1
	})

	// ---- Per-navigation state shared with app/router.options.ts --------------------------------------
	type Nav = { ready: Deferred; scrolled: Deferred }
	let nav: Nav | null = null
	const pendingReady = new Set<Deferred>()

	nuxtApp.provide('pageTransition', {
		warm,
		// router.options scrollBehavior waits for the incoming page before scrolling …
		pageReady: () => nav?.ready.promise ?? Promise.resolve(),
		// … and reports when it has scrolled, so the new page is captured at its final position
		scrolled: () => nav?.scrolled.resolve(),
	})

	nuxtApp.hook('page:finish', () => {
		for (const ready of pendingReady) ready.resolve()
		pendingReady.clear()
	})

	nuxtApp.hook('vue:error', () => {
		for (const ready of pendingReady) ready.resolve()
		pendingReady.clear()
	})

	router.afterEach((to, from, failure) => {
		lastPosition = (history.state?.position as number) ?? lastPosition
		historyStep = 0
		// The page class switches with the page (after the outgoing page has been captured)
		if (!failure && typeof to.meta.pageClass === 'string') usePageStore().addClass(to.meta.pageClass)
	})

	function motionFor(to: { path: string; meta: Record<string, unknown> }, from: { path: string }) {
		let motion = (to.meta.pageMotion as string) || 'fade'
		// History navigation between two projects mirrors the way through history
		if (historyStep && isDetail(to.path) && isDetail(from.path)) motion = historyStep < 0 ? 'prev' : 'next'
		return motion
	}

	// No View Transitions API (browsers older than Safari 18 / Firefox 144): the incoming page fades in under
	// the still header. A real overlap is not possible there: the page sits in a <Suspense> inside Nuxt's
	// <Transition>, and outside `out-in` mode Vue removes the old page at the moment the new one resolves.
	const fallbackTransition = { name: 'page-xfade' }

	// ---- The transition ------------------------------------------------------------------------------
	router.beforeResolve(async (to, from) => {
		if (!from.matched.length || trimSlash(to.path) === trimSlash(from.path)) return

		const click = lastClick && performance.now() - lastClick.time < 1000 ? lastClick : null
		lastClick = null
		const step = historyStep

		const current: Nav = { ready: deferred(), scrolled: deferred() }
		nav = current
		pendingReady.add(current.ready)

		// Data and hero image first, while the current page stays live (and the loading bar can show)
		await Promise.race([warm(to.fullPath), wait(WARM_CAP)])
		if (nav !== current) return

		if (!supportsViewTransitions) {
			to.meta.pageTransition = fallbackTransition
			return
		}

		to.meta.pageTransition = false
		historyStep = step

		// A transition interrupted by this one may have left names behind
		for (const el of document.querySelectorAll<HTMLElement>('[style*="view-transition-name"]')) {
			el.style.removeProperty('view-transition-name')
		}

		const reduced = reducedMotion.matches
		html.dataset.pageMotion = reduced ? 'reduced' : motionFor(to, from)

		// Old state: what is named now is captured as its own layer
		const named = new Set<HTMLElement>()

		const name = (el: Element | null | undefined, value: string) => {
			if (!el) return
			;(el as HTMLElement).style.setProperty('view-transition-name', value)
			named.add(el as HTMLElement)
		}

		const unnameAll = () => {
			for (const el of named) el.style.removeProperty('view-transition-name')
			named.clear()
		}

		const nameStill = (drawer: boolean) => {
			const header = document.querySelector('.header')
			// The header scrolls with the page: it is held still only where it is on screen
			if (header && header.getBoundingClientRect().bottom > 0) name(header, 'site-header')
			name(document.getElementById('rkc-bg-icon'), 'site-bg')
			name(document.querySelector('.nuxt-loading-indicator'), 'loading-bar')
			if (drawer) name(document.getElementById('nav-drawer'), 'nav-drawer')
		}

		const drawer = !!click?.drawerOpen
		nameStill(drawer)

		// Shared element: card -> detail hero, or detail hero -> card
		let morph: 'to-detail' | 'to-list' | null = null
		let source: HTMLElement | null = null

		if (!reduced) {
			if (isDetail(to.path) && !isDetail(from.path)) {
				const card = click?.link && trimSlash(click.link.pathname) === trimSlash(to.path) ? cardOf(click.link) : null

				if (card && card.querySelector('img') && fullyVisible(card)) {
					morph = 'to-detail'
					source = card
				}
			} else if (isDetail(from.path) && listOf(from.path) === trimSlash(to.path)) {
				const hero = galleryHero()

				if (hero?.complete && fullyVisible(hero)) {
					morph = 'to-list'
					source = hero
				}
			}
		}

		if (source) {
			name(source, HERO)
			source.classList.add('vt-morph-source')
		}

		const committed = deferred()

		const transition = document.startViewTransition!(async () => {
			// The old page is captured: release its names, swap the page
			unnameAll()
			source?.classList.remove('vt-morph-source')
			committed.resolve()

			await Promise.race([current.ready.promise, wait(RENDER_CAP)])
			await Promise.race([current.scrolled.promise, wait(100)])
			await nextTick()

			if (morph === 'to-detail') {
				const hero = await waitFor(() => {
					const img = galleryHero()
					return img && img.currentSrc ? img : null
				}, DECODE_CAP)

				if (hero) {
					await Promise.race([hero.decode().catch(() => {}), wait(DECODE_CAP)])
					if (hero.complete && hero.naturalWidth && fullyVisible(hero)) name(hero, HERO)
				}
			} else if (morph === 'to-list') {
				const card = await waitFor(() => visibleCardFor(from.path), 300)
				if (card) name(card, HERO)
			}

			nameStill(drawer)
		})

		transition.ready.catch(() => {})
		transition.updateCallbackDone.catch(() => {})

		transition.finished.finally(() => {
			if (nav !== current) return
			unnameAll()
			delete html.dataset.pageMotion
		})

		await committed.promise
	})
})
