import { usePageStore } from '~~/store/PageStore'

export default defineNuxtRouteMiddleware((to, from) => {
	const getDepth = (path: string) => {
		return path.split('/').filter((seg) => seg.length > 0).length
	}

	const routeName = ref()

	if (to.name === 'index') {
		routeName.value = 'page-home'
	} else if (to.name === 'architecture-design-press-awards') {
		routeName.value = 'page-press'
	} else if (to.name === 'architecture-design-press-awards-url') {
		routeName.value = 'page-press-detail'
	} else if (to.name === 'interior-design-architecture-portfolio') {
		routeName.value = 'page-work'
	} else if (to.name === 'interior-design-architecture-portfolio-url') {
		routeName.value = 'page-work-detail'
	} else if (to.name === 'new-york-architecture-design-studio') {
		routeName.value = 'page-about'
	} else if (to.name === 'rosen-kelly-conway-architecture-design-team') {
		routeName.value = 'page-team'
	} else if (to.name === 'contact') {
		routeName.value = 'page-contact overflow-hidden h-screen'
	} else if (!to.name) {
		routeName.value = 'page-error h-screen'
	} else {
		routeName.value = to.name
	}

	const pageStore = usePageStore()

	// The body-level page class (logo colour, Back buttons, ...) changes at the moment the new page is swapped
	// in, so the outgoing page keeps its look until then: plugins/page-transitions.client.ts applies
	// `to.meta.pageClass` once the old page has been captured. On the server and on first load there is
	// nothing to transition from, so it is applied straight away.
	to.meta.pageClass = routeName.value

	if (import.meta.server || !from.matched.length || to.path === from.path) {
		pageStore.addClass(routeName.value)
	}

	// Motion between the two pages (see the view-transition rules in assets/css/main.css)
	const toDepth = getDepth(to.path)
	const fromDepth = getDepth(from.path)

	if (to.query.direction === 'next') {
		to.meta.pageMotion = 'next'
	} else if (to.query.direction === 'prev') {
		to.meta.pageMotion = 'prev'
	} else if (toDepth > fromDepth) {
		to.meta.pageMotion = 'forward'
	} else if (toDepth < fromDepth) {
		to.meta.pageMotion = 'back'
	} else {
		to.meta.pageMotion = 'fade'
	}
})
