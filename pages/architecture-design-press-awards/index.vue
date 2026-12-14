<script setup>
definePageMeta({
	middleware: ['page'],
})

const { readItem } = useDirectusItems()

const { data: pressData, error } = await useAsyncData('press-index', () =>
	readItem('press', 1, {
		fields: [
			'header_image,title,introduction,articles.category,articles.title,articles.link,articles.description,articles.images.directus_files_id,articles.url,articles.sort,articles.status',
		],
	}),
)

if (error.value) {
	throw createError({ statusCode: 500, statusMessage: error.value.message, fatal: true })
}

const press = pressData.value

useHead({
	link: [
		{
			rel: 'preload',
			as: 'image',
			href: 'https://admin.rkcad.com/assets/' + press.header_image + '?key=xlarge',
		},
	],
	titleTemplate: 'Press & Awards | Rosen Kelly Conway Architecture & Interior Design of Summit NJ',
	meta: [
		{
			hid: 'description',
			name: 'description',
			content:
				'Press and Awards for Rosen Kelly Conway Architecture & Design: Embracing design heritage with a modern vision.',
		},
		{
			hid: 'og:url',
			property: 'og:url',
			content: 'https://rkcad.com/architecture-design-press-awards',
		},
		{
			hid: 'og:image',
			property: 'og:image',
			content: 'https://admin.rkcad.com/assets/' + press.header_image + '?key=xlarge',
		},
		{
			hid: 'og:title',
			property: 'og:title',
			content: 'Press & Awards | Rosen Kelly Conway Architecture & Interior Design of Summit NJ',
		},
		{
			hid: 'og:description',
			property: 'og:description',
			content:
				'Press and Awards for Rosen Kelly Conway Architecture & Design: Embracing design heritage with a modern vision.',
		},
	],
})

const formattedTitle = computed(() => {
	return press.title.replace(/\n/g, '<br>')
})

const pressArticles = computed(() => {
	return press.articles.filter((article) => {
		return article.category === 'Press' && article.status === 'published'
	})
})

const awardArticles = computed(() => {
	return press.articles.filter((article) => {
		return article.category === 'Award' && article.status === 'published'
	})
})
</script>
<template>
	<div class="relative w-full min-h-screen flex flex-wrap flex-col justify-center items-center overflow-hidden press">
		<div
			class="page__header"
			:style="'background-image: url(https://admin.rkcad.com/assets/' + press.header_image + '?key=xlarge)'"
		>
			<LayoutRkc id="rkc-bg-icon-2" class="rkc-bg-icon" />
			<h1 class="w-full uppercase white tracking-wider" v-html="formattedTitle"></h1>
		</div>
		<div class="flex flex-wrap flex-row items-center justify-stretch w-full page__body">
			<div class="w-full uppercase mt-20 mb-10 page__body-header">
				<h2 class="page__body-header-subtitle">Recognition</h2>
				<h3 class="page__body-header-title">
					Published/
					<br />
					Press
				</h3>
				<p v-if="press.introduction" class="normal-case mb-6 page__body-header-intro">
					{{ press.introduction }}
				</p>
			</div>
			<div class="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-9">
				<CardsArticleCard v-for="(article, index) in pressArticles" :key="index" :article="article" />
			</div>
			<div class="w-full uppercase mb-6 page__body-header">
				<h2 class="page__body-header-subtitle">Recognition</h2>
				<h3 class="page__body-header-title">
					Published/
					<br />
					Awards
				</h3>
			</div>
			<div class="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-9">
				<CardsArticleCard v-for="(article, index) in awardArticles" :key="index" :article="article" />
			</div>
		</div>
	</div>
</template>
