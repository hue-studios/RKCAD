<script setup>
definePageMeta({
	middleware: ['page'],
})

import { usePageStore } from '~~/store/PageStore'
import { assetUrl, presetSrcset } from '~~/utils/images'
import { swiperHero } from '~~/utils/swiper'

const { readItem } = useDirectusItems()
const pageStore = usePageStore()
const imageUrl = 'https://admin.rkcad.com/assets/'
// First visit plays the intro animation; internal navigation (pageStore.internal) skips it
const showIntroAnimation = ref(!pageStore.internal)

const { data: homeData, error } = await useAsyncData('home', () =>
	readItem('home', 1, {
		fields: [
			'featured_images.directus_files_id,about_intro,team_intro,team_image.id,team_image.width,team_image.height,featured_profile.*,featured_project.title,featured_project.intro,featured_project.url,featured_project.category,featured_project.images.directus_files_id.id,featured_project.images.directus_files_id.width,featured_project.images.directus_files_id.height,featured_profile.featured_projects.project.title,featured_profile.featured_projects.project.url,featured_profile.featured_projects.image,featured_projects.title,featured_projects.category,featured_projects.location,featured_projects.style,featured_projects.url,featured_projects.images.directus_files_id.id,featured_projects.sort,featured_projects.status',
		],
	}),
)

if (error.value) {
	throw createError({ statusCode: 500, statusMessage: error.value.message, fatal: true })
}

const home = homeData.value

const hideIntroAnimation = () => {
	showIntroAnimation.value = false
	pageStore.setInternal(true)
}

const heroImage = home.featured_images.length ? imageUrl + home.featured_images[0].directus_files_id : ''

useHead({
	link: heroImage ? [{ rel: 'preload', as: 'image', href: heroImage + '?key=large' }] : [],
})

useSeoMeta({
	ogImage: heroImage ? heroImage + '?key=xlarge' : undefined,
})

onMounted(() => {
	if (!showIntroAnimation.value) return

	// The intro CSS animation starts at first paint of the server-rendered HTML, which is
	// before hydration, so hide it 6s after the animation actually started.
	const introAnimation = document.getElementById('intro-animation')?.getAnimations?.()[0]
	const elapsed = Number(introAnimation?.currentTime) || 0

	setTimeout(hideIntroAnimation, Math.max(0, 6000 - elapsed))
})

// Hero slides keep their fixed (parallax) background, but each slide only gets its image when it is
// next in line: the first two at once, then one ahead of the autoplay (which shows each slide for 5s).
const heroLoaded = ref(1)
function onHeroSlideChange(event) {
	const swiper = event.detail?.[0]

	if (swiper) heroLoaded.value = Math.max(heroLoaded.value, swiper.realIndex + 1)
}

// Rendered width of the team / project spotlight images: full content width, half from `md`
// (page__body: 15px / 35px padding, max-w-7xl)
const halfSizes =
	'(min-width: 1280px) 605px, (min-width: 768px) calc(50vw - 35px), (min-width: 640px) calc(100vw - 70px), calc(100vw - 30px)'
const featuredProjectImage = home.featured_project?.images[0]?.directus_files_id

const work = [...home.featured_projects]

const architecture = computed(() => {
	if (home.featured_images.length > 0) {
		return work.filter((item) => {
			return item.category.find((el) => el === 'Architecture') && item.status === 'published'
		})
	} else {
		return false
	}
})

const interior = computed(() => {
	if (home.featured_images.length > 0) {
		return work.filter((item) => {
			return item.category.find((el) => el === 'Interior Design' && item.status === 'published')
		})
	} else {
		return false
	}
})
</script>
<template>
	<div class="relative w-full min-h-screen flex items-center justify-center flex-col home">
		<div class="w-full page__header-placeholder">
			<div class="w-full page__header-placeholder">
				<transition name="fade" mode="out-in">
					<div v-if="showIntroAnimation" id="animation" class="w-full flex items-center justify-center flex-col">
						<IntroAnimation />
					</div>
					<div v-else class="flex items-center justify-center flex-col page__header">
						<swiper-container
							:modules="swiperHero.modules"
							:injectStyles="swiperHero.styles"
							:speed="2000"
							effect="fade"
							:loop="true"
							:parallax="true"
							:autoplay="true"
							class="h-full flex items-center justify-center flex-col slideshowSwiperHome"
							@swiperslidechange="onHeroSlideChange"
						>
							<swiper-slide
								v-for="(slide, index) in home.featured_images"
								:key="index"
								class="w-full flex items-center justify-center"
							>
								<div class="relative w-full h-full flex items-center justify-center">
									<div
										class="w-full h-full bg-cover bg-center bg-no-repeat lg:bg-fixed"
										:style="
											index <= heroLoaded
												? 'background-image: url(' + assetUrl(slide.directus_files_id, 'large') + ')'
												: undefined
										"
									></div>
								</div>
							</swiper-slide>
						</swiper-container>
						<LayoutRkc id="rkc-bg-icon-2" class="rkc-bg-icon" />
					</div>
				</transition>
			</div>
		</div>
		<div class="flex flex-wrap flex-row items-center justify-center w-full page__body">
			<div class="w-full flex items-center justify-between flex-col lg:flex-row relative page__body-header">
				<div class="w-full lg:w-1/2">
					<h2 class="uppercase page__body-header-subtitle">Process</h2>
					<h3 class="uppercase page__body-header-title">
						Great Design Begins
						<br />
						with Collaboration
					</h3>
					<p class="mt-6 mb-3" v-html="home.about_intro"></p>
					<LayoutLinkBtn link="/new-york-architecture-design-studio/">Learn About Our Process</LayoutLinkBtn>
				</div>

				<LayoutRkcName />
			</div>

			<div class="w-full uppercase page__body-header">
				<h2 class="uppercase page__body-header-subtitle">Featured Projects</h2>
				<h3 class="page__body-header-title">
					Architecture
					<br />
					Design
				</h3>
			</div>
			<div class="w-full">
				<!-- swiper-container is a web component Vue does not SSR; the placeholder holds its exact height until it mounts -->
				<ClientOnly>
					<UtilitiesSlideshowGrid :slides="architecture" />
					<template #fallback>
						<div class="w-full relative slideshow-placeholder--grid"></div>
					</template>
				</ClientOnly>
				<LayoutLinkBtn class="mt-8" link="/interior-design-architecture-portfolio/">
					More Architectural Work
				</LayoutLinkBtn>
			</div>
			<div v-if="interior.length" class="w-full uppercase page__body-header">
				<h2 class="uppercase page__body-header-subtitle">Featured Projects</h2>
				<h3 class="page__body-header-title">
					Interior
					<br />
					Design
				</h3>
			</div>
			<div v-if="interior.length" class="w-full">
				<!-- swiper-container is a web component Vue does not SSR; the placeholder holds its exact height until it mounts -->
				<ClientOnly>
					<UtilitiesSlideshowGrid :slides="interior" />
					<template #fallback>
						<div class="w-full relative slideshow-placeholder--grid"></div>
					</template>
				</ClientOnly>
				<LayoutLinkBtn class="mt-8" link="/interior-design-architecture-portfolio/">
					More Interior Design Work
				</LayoutLinkBtn>
			</div>
			<div class="w-full page__body-header">
				<div
					class="w-full flex items-center justify-between flex-row flex-wrap lg:items-start lg:flex-row home-section"
				>
					<div class="w-full md:w-1/2 flex items-start flex-col">
						<h2 class="uppercase page__body-header-subtitle">Culture</h2>
						<h3 class="uppercase page__body-header-title">
							Meet
							<br />
							the Team
						</h3>
						<p style="width: 375px" class="mb-4" v-html="home.team_intro"></p>
						<LayoutLinkBtn link="/rosen-kelly-conway-architecture-design-team/">More About the Team</LayoutLinkBtn>
					</div>

					<img
						v-if="home.team_image"
						alt="RKC Team"
						class="w-full md:w-1/2 h-auto mt-4 mb-8 shadow-xl"
						:srcset="presetSrcset(home.team_image)"
						:sizes="halfSizes"
						:src="assetUrl(home.team_image.id, 'medium')"
						:width="home.team_image.width || undefined"
						:height="home.team_image.height || undefined"
						loading="lazy"
						decoding="async"
					/>

					<div class="w-full flex items-start flex-col mt-12 xl:-mt-2 2xl:-mt-10">
						<h2 class="uppercase page__body-header-subtitle">
							{{ home.featured_profile.name }}
						</h2>
						<h3 class="uppercase page__body-header-title">
							Designer
							<br />
							Spotlight
						</h3>
						<div
							class="w-full mt-4 mb-8 flex items-start md:items-center justify-between flex-col lg:flex-row home-section__images"
						>
							<div
								class="flex items-start justify-start flex-col md:flex-row relative w-full"
								:class="{
									'lg:w-1/2': home.featured_profile.featured_projects.length,
								}"
							>
								<img
									:src="assetUrl(home.featured_profile.image, 'small')"
									alt="RKC Team"
									class="profile-pic shadow-xl"
								/>

								<div
									class="mt-4 md:mt-0 md:ml-2 flex items-end justify-end flex-col home-section__quote"
									v-html="home.featured_profile.quote"
								></div>
							</div>
							<UtilitiesDesignerProjects
								v-if="home.featured_profile.featured_projects.length"
								:name="home.featured_profile.name"
								:projects="home.featured_profile.featured_projects"
							/>
						</div>
						<p class="home-section____intro" v-html="home.featured_profile.bio"></p>
					</div>
				</div>
				<div v-if="home.featured_project" class="w-full page__body-header">
					<div
						class="w-full flex items-start justify-between lg:items-start flex-row flex-wrap home-section project-spotlight"
					>
						<div class="w-full md:w-1/2 flex items-start flex-col">
							<h2 class="uppercase page__body-header-subtitle">Project Spotlight</h2>
							<h3 class="uppercase page__body-header-title">
								{{ removeFirst(home.featured_project.title) }}
							</h3>
							<p v-if="home.featured_project.intro" class="mb-4 md:pr-4 home-section____intro">
								{{ home.featured_project.intro }}
							</p>
							<p v-else class="mb-4 home-section____intro">
								Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc posuere, odio a mattis dapibus, nisi elit
								tempus urna, rutrum egestas ipsum quam vel erat. Nulla id ligula id nisl bibendum malesuada. Quisque
								volutpat a odio id dictum. Donec vehicula dolor mauris, sed condimentum enim auctor at.
							</p>
							<LayoutLinkBtn :link="'/interior-design-architecture-portfolio/' + home.featured_project.url">
								{{ removeFirst(home.featured_project.title) }} Details
							</LayoutLinkBtn>
						</div>

						<img
							v-if="featuredProjectImage"
							:alt="removeFirst(home.featured_project.title) + ' by RKC'"
							class="w-full md:w-1/2 h-auto mt-8 md:mt-4 mb-8 shadow-xl"
							:srcset="presetSrcset(featuredProjectImage)"
							:sizes="halfSizes"
							:src="assetUrl(featuredProjectImage.id, 'medium')"
							:width="featuredProjectImage.width || undefined"
							:height="featuredProjectImage.height || undefined"
							loading="lazy"
							decoding="async"
						/>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<style>
.home {
	.page__header {
		padding-left: 0px;
		padding-right: 0px;
	}

	#animation {
		position: absolute;
		z-index: 10;
		height: 550px;
		margin-bottom: 50px;
		overflow: hidden !important;
		@apply bg-cover bg-center bg-no-repeat w-full flex items-center justify-center px-4 overflow-hidden relative;

		@media (min-width: theme('screens.sm')) {
			height: 550px;
		}

		@media (min-width: theme('screens.md')) {
			height: 600px;
		}

		@media (min-width: theme('screens.lg')) {
			height: calc(100vh);
		}

		img {
			width: 100%;
			height: auto;
			max-width: 400px;
		}
	}

	.slideshowSwiperHome {
		height: 100vh;
		width: 100vw;
	}

	/* a {
    font-size: 10px;

    @apply uppercase tracking-wider py-4 px-6 font-bold;
  } */

	#rkc-bg-icon-2 {
		z-index: 5;
	}

	.rkc-name {
		max-width: 400px;
		opacity: 0.85;
		position: absolute;
		height: 80px;
		bottom: -60px;
		right: -120px;
		display: none;

		@media (min-width: theme('screens.sm')) {
			bottom: -100px;
			height: 100px;
			display: flex;
		}

		@media (min-width: theme('screens.lg')) {
			position: relative;
			max-width: 400px;
			height: auto;
			right: auto;
			bottom: auto;
		}
	}

	&-section {
		/* margin-top: 100px;
    margin-bottom: 100px; */
		/* img {
      width: 55%;
      height: auto;
    } */
		&__images {
			img {
				height: 250px;
				width: auto;
			}

			img.profile-pic {
				height: auto;
				width: 100%;

				@media (min-width: theme('screens.sm')) {
					height: 250px;
					width: auto;
				}
			}
		}

		&__quote {
			background: var(--blue);
			height: 250px;
			color: var(--white);
			font-size: 14px;
			font-weight: 400;

			@apply p-4 uppercase tracking-wide flex-grow;
			@media (min-width: theme('screens.lg')) {
				font-size: 12px;
			}
			p {
				@apply mt-4 w-full;
			}
		}
	}
}

.home-section__quote {
	p:last-of-type {
		font-size: 7px;
		@apply italic text-right;
	}
}

/* Same height UtilitiesSlideshowGrid renders at (.slideshowSwiperGrid), held until it mounts on the client */
.slideshow-placeholder--grid {
	height: 350px;

	@media (min-width: theme('screens.md')) {
		height: 650px;
	}

	@media (min-width: theme('screens.xl')) {
		height: 740px;
	}
}

.home-section____intro {
	width: 100%;

	@media (min-width: theme('screens.md')) {
		max-width: 450px;
	}
}
</style>
