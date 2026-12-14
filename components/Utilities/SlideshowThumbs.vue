<script setup>
import { assetUrl, presetSrcset, gallerySizes } from '~~/utils/images'
import { swiperGallery, swiperThumbs } from '~~/utils/swiper'

const props = defineProps({
	title: {
		type: String,
		default: '',
	},
	slides: {
		type: Array,
		default: () => {
			return []
		},
	},
})

const images = computed(() => {
	return props.slides.filter((item) => {
		return item.directus_files_id.id
	})
})

const thumbs = ref(null)
const { prime: primeThumbs } = useSliderImages(thumbs, thumbs)

// Main slides: only the active one and its neighbours get a source. The creative effect parks every other
// slide at the neighbour positions, just off-screen, where browsers' lazy loading would fetch them all.
const nearSlides = ref(new Set())
// (also called when a thumbnail is hovered / touched, so a jump to it starts loading before the click)
function loadAround(index) {
	const n = images.value.length
	if ([index - 1, index, index + 1].every((i) => nearSlides.value.has((i + n) % n))) return
	const next = new Set(nearSlides.value)
	for (const i of [index - 1, index, index + 1]) next.add((i + n) % n)
	nearSlides.value = next
}
loadAround(0)
function onGallerySlideChange(event) {
	const swiper = event.detail?.[0]
	if (swiper) loadAround(swiper.realIndex)
	primeThumbs()
}

// The lightbox is only needed once an image is clicked: load its code then, warming it up on first hover/touch.
const loadLightbox = () => import('~/components/Utilities/ImageLightbox.vue')
let lightboxWarm = false
function warmLightbox() {
	if (lightboxWarm) return
	lightboxWarm = true
	loadLightbox()
}

const lightboxOpen = ref(false)
const lightboxStartIndex = ref(0)

function openLightbox(index) {
	lightboxStartIndex.value = index
	lightboxOpen.value = true
}

function closeLightbox() {
	lightboxOpen.value = false
}
</script>
<template>
	<swiper-container
		style="
			--swiper-navigation-color: var(--grey);
			--swiper-pagination-color: var(--blue);
			--swiper-pagination-bullet-width: 15px;
			--swiper-pagination-bullet-height: 4px;
			--swiper-pagination-bullet-border-radius: 3px;
			--swiper-pagination-bottom: 4px;
		"
		:modules="swiperGallery.modules"
		:injectStyles="swiperGallery.styles"
		class="z-50 gallerySwiper"
		@swiperslidechange="onGallerySlideChange"
		thumbs-swiper=".thumbSwiper"
		:loop="true"
		space-between="10"
		:slides-per-view="1"
		:pagination="{
			enabled: true,
			dynamicBullets: true,
			clickable: true,
		}"
		effect="creative"
		:creativeEffect="{
			prev: {
				opacity: 0.8,
				translate: ['-102%', 0, -1],
			},
			next: {
				opacity: 0.8,
				translate: ['102%', 0, 0],
			},
		}"
	>
		<swiper-slide
			v-for="(slide, index) in images"
			:key="index"
			class="swiper-slide"
			@pointerenter.once="warmLightbox"
			@touchstart.once.passive="warmLightbox"
		>
			<!-- The first slide is the page's LCP image (preloaded with the same srcset/sizes by the page) -->
			<img
				v-if="slide.directus_files_id.id"
				:src="nearSlides.has(index) ? assetUrl(slide.directus_files_id.id, 'medium') : undefined"
				:srcset="nearSlides.has(index) ? presetSrcset(slide.directus_files_id) : undefined"
				:sizes="gallerySizes"
				:width="slide.directus_files_id.width || undefined"
				:height="slide.directus_files_id.height || undefined"
				:fetchpriority="index === 0 ? 'high' : undefined"
				decoding="async"
				:title="'RKC Project: ' + title + ' Image ' + (index + 1)"
				:alt="nearSlides.has(index) ? title + ' Image ' + (index + 1) : ''"
				class="shadow-lg main-image"
				@click="openLightbox(index)"
			/>
		</swiper-slide>
	</swiper-container>

	<swiper-container
		ref="thumbs"
		:modules="swiperThumbs.modules"
		:injectStyles="swiperThumbs.styles"
		class="thumbSwiper"
		:loop="false"
		slides-per-view="auto"
		:free-mode="true"
		:watch-slides-progress="true"
		:center-insufficient-slides="true"
		:navigation="{
			enabled: true,
			nextEl: '#slideshowSwiperThumbs__next-btn',
			prevEl: '#slideshowSwiperThumbs__prev-btn',
		}"
	>
		<swiper-slide
			v-for="(slide, index) in images"
			:key="index"
			class="w-auto flex items-center justify-center swiper-slide"
			@pointerenter="loadAround(index)"
			@touchstart.passive="loadAround(index)"
		>
			<!-- Real width/height give the thumb its final aspect ratio before it loads (it used to start 100x100) -->
			<img
				v-if="slide.directus_files_id.id"
				:src="assetUrl(slide.directus_files_id.id, 'small')"
				:width="slide.directus_files_id.width || 100"
				:height="slide.directus_files_id.height || 100"
				loading="lazy"
				decoding="async"
				:title="title + ' - Rosen Kelly Conway Project'"
				:alt="title + ' Image ' + (index + 1)"
			/>
		</swiper-slide>
	</swiper-container>

	<div
		id="slideshowSwiperThumbs__prev-btn"
		class="flex items-center justify-center flex-row cursor-pointer px-2 md:px-4 py-2 slideshowSwiperThumbs__nav"
	>
		<Icon name="ArrowLeft" class="mr-2 arrow-left-icon" />
	</div>
	<div
		id="slideshowSwiperThumbs__next-btn"
		class="flex items-center justify-center flex-row cursor-pointer px-2 md:px-4 py-2 slideshowSwiperThumbs__nav"
	>
		<Icon name="ArrowRight" class="ml-2 arrow-right-icon" />
	</div>

	<LazyUtilitiesImageLightbox
		v-if="lightboxOpen"
		:images="images"
		:start-index="lightboxStartIndex"
		:title="title"
		@close="closeLightbox"
	/>
</template>

<style>
.gallerySwiper {
	height: calc(100% - 110px);
	@media (min-width: theme('screens.lg')) {
		background: none;
	}

	.swiper-slide {
		align-items: center;
		justify-content: center;
		display: flex;
		position: relative;
		width: 100% !important;

		.main-image {
			max-height: 100%;
			max-width: 100%;
			width: auto;
			height: auto;
			object-fit: contain;
			object-position: center;
			cursor: zoom-in;
		}
	}
}

.thumbSwiper {
	height: 100px;
	margin: 10px 0px;
	.swiper-slide {
		opacity: 0.6;
		width: auto;
		height: 100%;
		@apply px-2 cursor-pointer transition-all duration-300 ease-in-out;
		img {
			height: 100px;
			width: auto;
			@apply transition-all duration-300 ease-in-out;
		}
		&:hover {
			opacity: 1;
			img {
				transform: scale(1.1);
			}
		}
	}

	.swiper-slide-thumb-active {
		opacity: 1;
	}
}

.slideshowSwiperThumbs__nav {
	bottom: 20px;
	z-index: 10;
	height: 100px;
	background: rgba(255, 255, 255, 0.75);
	transition: all 0.4s var(--curve);
	@apply absolute;

	.icon {
		height: 50px;
		fill: black;
		transition: 0.4s var(--curve);
		height: 50px;
		display: inline-block !important;

		path {
			stroke-width: 5px;
			stroke: var(--grey) !important;
		}
	}
}

#slideshowSwiperThumbs__prev-btn {
	left: 0px;
}

#slideshowSwiperThumbs__next-btn {
	right: 0px;
}

.swiper-button-disabled {
	opacity: 0.2;
	cursor: not-allowed;
}
</style>
