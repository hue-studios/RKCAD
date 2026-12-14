// Registers the <swiper-container> / <swiper-slide> custom elements once, using Swiper's core build only.
// Each slider passes the modules it uses (and their shadow-DOM styles) via its `modules` / `inject-styles` props;
// see utils/swiper.js.
import { register } from 'swiper/element'
import { defineNuxtPlugin } from '#app'

export default defineNuxtPlugin(() => {
	register()
})
