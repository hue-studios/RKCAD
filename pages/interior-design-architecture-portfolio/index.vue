<script setup>
definePageMeta({
	middleware: ['page'],
})

const { readItem, readItems } = useDirectusItems()

const { data: workData, error } = await useAsyncData('work-index', async () => {
	const [work, projects] = await Promise.all([
		readItem('work', 1, {
			fields: ['header_image,title'],
		}),
		readItems('projects', {
			filter: {
				status: {
					_eq: 'published',
				},
			},
			fields: [
				'status,title,category,style,location,images.directus_files_id.id,images.directus_files_id.title,images.directus_files_id.tags,images.directus_files_id.width,images.directus_files_id.height,url',
			],
		}),
	])

	return { work, projects }
})

if (error.value) {
	throw createError({ statusCode: 500, statusMessage: error.value.message, fatal: true })
}

const work = workData.value.work
const projectsReq = workData.value.projects

useHead({
	link: [
		{
			rel: 'preload',
			as: 'image',
			href: 'https://admin.rkcad.com/assets/' + work.header_image + '?key=xlarge',
		},
	],
	titleTemplate: 'Architecture & Interior Design Portfolio | Rosen Kelly Conway of Summit NJ',
	meta: [
		{
			hid: 'description',
			name: 'description',
			content: 'Rosen Kelly Conway Architecture & Design Portfolio: Embracing design heritage with a modern vision.',
		},
		{
			hid: 'og:url',
			property: 'og:url',
			content: 'https://rkcad.com/interior-design-archtecture-portfolio',
		},
		{
			hid: 'og:image',
			property: 'og:image',
			content: 'https://admin.rkcad.com/assets/' + work.header_image + '?key=xlarge',
		},
		{
			hid: 'og:title',
			property: 'og:title',
			content: 'Architecture & Interior Design Portfolio | Rosen Kelly Conway of Summit NJ',
		},
		{
			hid: 'og:description',
			property: 'og:description',
			content: 'Rosen Kelly Conway Architecture & Design Portfolio: Embracing design heritage with a modern vision.',
		},
	],
})

const formattedTitle = computed(() => {
	return work.title.replace(/\n/g, '<br>')
})

const projects = [...projectsReq]

const architecture = computed(() => {
	return projects.filter((item) => {
		return item.category.find((el) => el === 'Architecture') && item.status === 'published'
	})
})

const interior = computed(() => {
	return projects.filter((item) => {
		return item.category.find((el) => el === 'Interior Design') && item.status === 'published'
	})
})

const commercial = computed(() => {
	return projects.filter((item) => {
		return item.category.find((el) => el === 'Commercial') && item.status === 'published'
	})
})
</script>
<template>
	<div class="relative w-full min-h-screen flex flex-wrap flex-col justify-center items-center work">
		<div
			class="page__header"
			:style="'background-image: url(https://admin.rkcad.com/assets/' + work.header_image + '?key=xlarge)'"
		>
			<LayoutRkc id="rkc-bg-icon-2" class="rkc-bg-icon" />
			<h1 class="w-full uppercase white tracking-wider" v-html="formattedTitle"></h1>
		</div>
		<div class="flex flex-wrap flex-row items-center justify-center w-full page__body">
			<div class="w-full uppercase mt-20 page__body-header">
				<h3 class="mb-10 page__body-header-title">
					Architecture
					<br />
					Design
				</h3>
			</div>
			<div class="w-full">
				<ClientOnly>
					<UtilitiesSlideshowGridNav :slides="architecture" class="One" />
					<template #fallback>
						<div class="w-full relative slideshow-placeholder--grid-nav"></div>
					</template>
				</ClientOnly>
			</div>
			<div v-if="interior.length" class="w-full uppercase mt-20 page__body-header">
				<h3 class="mb-10 page__body-header-title">
					Interior
					<br />
					Design
				</h3>
			</div>
			<div v-if="interior.length" class="w-full">
				<ClientOnly>
					<UtilitiesSlideshowGridNav :slides="interior" class="Two" />
					<template #fallback>
						<div class="w-full relative slideshow-placeholder--grid-nav"></div>
					</template>
				</ClientOnly>
			</div>
			<div v-if="commercial.length" class="w-full uppercase mt-20 page__body-header">
				<h3 class="mb-10 page__body-header-title">
					Commercial / Institutional
					<br />
					Design
				</h3>
			</div>
			<div v-if="commercial.length" class="w-full">
				<ClientOnly>
					<UtilitiesSlideshowGridNav :slides="commercial" class="Three" />
					<template #fallback>
						<div class="w-full relative slideshow-placeholder--grid-nav"></div>
					</template>
				</ClientOnly>
			</div>
		</div>
	</div>
</template>

<style scoped>
/* swiper-container is a web component Vue does not SSR, so the grids mount on the client only.
   This holds the same height UtilitiesSlideshowGridNav renders at (.slideshowSwiperGridwithNav) until then. */
.slideshow-placeholder--grid-nav {
	height: 435px;

	@media (min-width: theme('screens.md')) {
		height: 650px;
	}

	@media (min-width: theme('screens.xl')) {
		height: 740px;
	}
}
</style>
