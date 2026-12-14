// Card images in a swiper use loading="lazy". Chrome also lazy-loads inside the slider's overflow clip
// with its usual ~1250px margin, so the visible page and the next one load as the page scrolls near
// them. Browsers without that margin (Safari, Firefox) would only fetch a slide once it is visible, so
// this also upgrades to eager the lazy images within one slider-width either side of the visible area:
//   - when the user shows intent to use the slider (pointer over it or its nav, touch, keyboard focus),
//   - after every slide change / drag, for the page after that.
// `root` is the element wrapping the slider and its navigation buttons; `containers` are the
// <swiper-container> elements whose images are primed.
import { onBeforeUnmount, onMounted } from 'vue'

export function useSliderImages(root, ...containers) {
	let frame = 0

	function primeNow() {
		frame = 0

		for (const container of containers) {
			const el = container.value
			if (!el) continue
			const box = el.getBoundingClientRect()
			if (!box.width) continue

			for (const img of el.querySelectorAll('img[loading="lazy"]')) {
				const r = img.getBoundingClientRect()
				if (r.right > box.left - box.width && r.left < box.right + box.width) img.loading = 'eager'
			}
		}
	}

	function prime() {
		if (!frame) frame = requestAnimationFrame(primeNow)
	}

	const intentEvents = ['pointerenter', 'touchstart', 'focusin']
	const swiperEvents = ['swiperslidechange', 'swipertransitionend', 'swipertouchmove']

	onMounted(() => {
		intentEvents.forEach((name) => root.value?.addEventListener(name, prime, { passive: true }))
		for (const container of containers) swiperEvents.forEach((name) => container.value?.addEventListener(name, prime))
	})

	onBeforeUnmount(() => {
		if (frame) cancelAnimationFrame(frame)
		intentEvents.forEach((name) => root.value?.removeEventListener(name, prime))

		for (const container of containers) {
			swiperEvents.forEach((name) => container.value?.removeEventListener(name, prime))
		}
	})

	return { prime }
}
