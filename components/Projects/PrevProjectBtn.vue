<script setup>
const props = defineProps({
	sort: {
		type: [String, Number],
		default: '',
	},
})

const { data: prevProject, pending } = await useLazyFetch(
	`https://admin.rkcad.com/items/projects?filter[sort][_lt]=${props.sort}&filter[status][_eq]=published&fields=url,sort,id&meta=*`,
)

// Warm the neighbouring project (data + first image) as soon as the button is on screen
const link = ref(null)
const nuxtApp = useNuxtApp()

useIntersectionObserver(link, ([entry]) => {
	const url = prevProject.value?.data?.[0]?.url
	if (entry?.isIntersecting && url) nuxtApp.$pageTransition?.warm(url)
})
</script>
<template>
	<nuxt-link
		v-if="!pending && prevProject.data.length"
		ref="link"
		class="prev-project-btn"
		:to="prevProject.data[0].url + '?direction=prev'"
	>
		<Icon name="ArrowLeft" class="mr-2 arrow-left-icon" />

		Prev Project
	</nuxt-link>
	<a v-else class="opacity-40 prev-project-btn" href="#" @click.prevent>
		<Icon name="ArrowLeft" class="mr-2 arrow-left-icon" />
		Prev Project
	</a>
</template>
