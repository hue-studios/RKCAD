// Per-module Swiper imports for <swiper-container> (core element, registered in plugins/swiper.client.js).
// The core element only ships the core styles in its shadow DOM, so each slider injects the element
// styles of the modules it uses (what the full `swiper/element/bundle` build used to inject for all modules).
// A11y is enabled by default in the bundle, so every slider that used the bundle keeps it.
import {
	A11y,
	Autoplay,
	EffectCreative,
	EffectFade,
	FreeMode,
	Grid,
	Navigation,
	Pagination,
	Parallax,
	Thumbs,
} from 'swiper/modules'
import a11yCss from 'swiper/element/css/a11y?inline'
import autoplayCss from 'swiper/element/css/autoplay?inline'
import effectCreativeCss from 'swiper/element/css/effect-creative?inline'
import effectFadeCss from 'swiper/element/css/effect-fade?inline'
import freeModeCss from 'swiper/element/css/free-mode?inline'
import gridCss from 'swiper/element/css/grid?inline'
import navigationCss from 'swiper/element/css/navigation?inline'
import paginationCss from 'swiper/element/css/pagination?inline'
import parallaxCss from 'swiper/element/css/parallax?inline'
import thumbsCss from 'swiper/element/css/thumbs?inline'

export const swiperGrid = { modules: [A11y, Grid], styles: [a11yCss, gridCss] }
export const swiperGridNav = { modules: [A11y, Grid, Navigation], styles: [a11yCss, gridCss, navigationCss] }
export const swiperGallery = {
	modules: [A11y, Thumbs, Pagination, EffectCreative],
	styles: [a11yCss, thumbsCss, paginationCss, effectCreativeCss],
}
export const swiperThumbs = {
	modules: [A11y, Thumbs, FreeMode, Navigation],
	styles: [a11yCss, thumbsCss, freeModeCss, navigationCss],
}
// The home hero was a swiper/vue slider with only these three modules (no A11y), so it stays without it.
export const swiperHero = {
	modules: [EffectFade, Parallax, Autoplay],
	styles: [effectFadeCss, parallaxCss, autoplayCss],
}
