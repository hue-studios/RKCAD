<script setup>
import { presetSrcset, gallerySizes } from '~~/utils/images'

definePageMeta({
	middleware: ['page'],
})

const { params } = useRoute()
const { readItems } = useDirectusItems()

const { data, error } = await useAsyncData('press-article-' + params.url, () =>
	readItems('articles', {
		filter: {
			url: {
				_eq: params.url,
			},
		},
		fields: [
			'category,title,description,link,url,project.title,project.url,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.description,images.directus_files_id.tags',
		],
	}).then((items) => items?.[0] ?? null),
)

if (error.value) {
	throw createError({ statusCode: 500, statusMessage: error.value.message, fatal: true })
}

if (!data.value) {
	throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
}

const article = computed(() => data.value)
// Normalise CRLF: the HTML parser turns \r\n into \n, which would otherwise cause a hydration text mismatch
const articleDescription = computed(() => (article.value.description || '').replace(/\r\n?/g, '\n').trim())
const category = ref('')
const title = ref('')
const description = ref('')
const pageImage = ref('')

title.value = article.value.title + ' ' + category.value + ' | Rosen Kelly Conway Architecture & Design'

description.value =
	article.value.title +
	': ' +
	category.value +
	' for Rosen Kelly Conway Architecture & Design, a full-service architecture and interior design firm based in Summit, NJ.'

if (article.value.images.length) {
	pageImage.value = 'https://admin.rkcad.com/assets/' + article.value.images[0].directus_files_id.id + '?key=large'
} else {
	pageImage.value = 'https://rkcad.com/images/rkcad-logo.png'
}

// Preload the first slide exactly as UtilitiesSlideshowThumbs renders it
const heroFile = article.value.images[0]?.directus_files_id
const heroImageId = heroFile?.id
const heroUrl = (key) => 'https://admin.rkcad.com/assets/' + heroImageId + '?key=' + key

useHead({
	titleTemplate: title.value,
	link: heroImageId
		? [
				{
					rel: 'preload',
					as: 'image',
					href: heroUrl('medium'),
					imagesrcset: presetSrcset(heroFile),
					imagesizes: gallerySizes,
					fetchpriority: 'high',
				},
			]
		: [],
	meta: [
		{
			hid: 'description',
			name: 'description',
			content: description.value,
		},
		{
			hid: 'og:url',
			property: 'og:url',
			content: 'https://rkcad.com/architecture-design-press-awards/' + params.url,
		},
		{
			hid: 'og:image',
			property: 'og:image',
			content: pageImage.value,
		},
		{
			hid: 'og:title',
			property: 'og:title',
			content: title.value,
		},
		{
			hid: 'og:description',
			property: 'og:description',
			content: description.value,
		},
	],
})
</script>
<template>
	<div
		class="relative w-full flex items-center justify-center flex-col min-h-screen mx-auto article"
		:class="{ 'article--described': articleDescription }"
		:data-description="articleDescription || undefined"
	>
		<div class="w-full flex items-center flex-col article__inner">
			<div class="w-full relative article__slideshow">
				<!-- swiper-container is a web component Vue does not SSR; render it on the client only (height is fixed by .article__slideshow) -->
				<ClientOnly>
					<UtilitiesSlideshowThumbs
						v-if="article.images.length"
						:slides="article.images"
						:title="'RKC ' + article.category + ': ' + article.title"
					/>
				</ClientOnly>
			</div>
			<div
				class="w-full flex items-start flex-col justify-between uppercase tracking-wide mt-20 max-w-7xl article__header mx-w-7xl mt-10 lg:mt-14"
			>
				<h1 class="relative">
					{{ article.title }}
					<span class="hidden">
						<span>{{ article.category }}</span>
						Article for Rosen Kelly Conway
					</span>
				</h1>
				<p
					v-if="articleDescription"
					class="w-full normal-case text-sm leading-8 whitespace-pre-line mb-4 article__description"
				>
					{{ articleDescription }}
				</p>
				<a v-if="article.link" :href="article.link" target="_blank">
					View Article
					<Icon name="ArrowRight" class="ml-1 arrow-right-icon" />
				</a>
				<nuxt-link v-if="article.project" :to="'/interior-design-architecture-portfolio/' + article.project.url">
					View Project
					<Icon name="ArrowRight" class="ml-1 arrow-right-icon" />
				</nuxt-link>
			</div>
		</div>
	</div>
</template>

<style>
.article {
	margin-top: 65px;
	padding-left: 15px;
	padding-right: 15px;
	@apply max-w-7xl;

	@media (min-width: theme('screens.sm')) {
		padding-left: 35px;
		padding-right: 35px;
	}

	/*
	 * .article centres its content in min-h-screen. A description would eat into that free space and lift the
	 * slideshow, so on described articles the page becomes a one-cell grid: the content (.article__inner) is centred
	 * over an invisible sizer that is 100vh plus the description's exact height (same text, width and type as
	 * p.article__description, read from data-description). The free space above the slideshow is therefore the
	 * same as on an article without a description.
	 */
	&--described {
		display: grid;
		grid-template-columns: minmax(0, 1fr);

		&::before {
			content: attr(data-description);
			grid-area: 1 / 1;
			visibility: hidden;
			pointer-events: none;
			padding-top: 100vh;
			margin-bottom: 1rem; /* p.article__description mb-4 */
			white-space: pre-line;
			font-size: 14px;
			line-height: 2rem; /* leading-8 */
			letter-spacing: 0.1rem; /* tracking-wide (.1em) as computed on .article__header's 1rem text */
		}

		.article__inner {
			grid-area: 1 / 1;
			align-self: center;
		}
	}

	&__slideshow {
		transition: all 0.5s var(--curve);
		height: calc(100vh - 167px);
		padding-bottom: 20px;
		@apply max-w-7xl;

		@media (min-width: theme('screens.lg')) {
		}

		.swiper {
			@apply py-4;
		}

		.swiper-pagination {
			font-size: 14px;
			line-height: 14px;
			letter-spacing: 0.2em;
		}
	}

	&__header {
		/* max-width: var(--max-width); */
		@apply max-w-8xl;

		h1 {
			font-size: 30px;
			letter-spacing: 0.1em;
			line-height: 1em;
			@apply mb-4;
		}

		p.article__description {
			font-size: 14px;
		}

		a {
			font-size: 0.75rem;
			line-height: 1rem;
			margin-top: 10px;
			font-weight: 900;
			@apply inline-block tracking-wider my-4;

			.icon {
				height: 12px;
				fill: black;
				transition: 0.4s var(--curve);
				display: inline-block !important;
				transform: translateX(0px);

				margin-top: -2px;
				height: 12px;
				display: inline-block !important;

				path {
					stroke-width: 10px;
					stroke: var(--blue) !important;
				}
			}
		}

		/* &-category {
      height: 10px;
      font-size: 9px;
      line-height: 10px;
      margin-top: 5px;

      @media (min-width: theme('screens.lg')) {
        margin-bottom: -10px;
      }
    } */
	}

	/* &__content {
    @apply max-w-8xl;

  } */
}
</style>
