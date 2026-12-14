<script setup>
import { usePageStore } from '~~/store/PageStore'

const pageStore = usePageStore()
</script>

<template>
	<!-- Outside the page layer, so it never moves or fades with a page transition -->
	<NuxtLoadingIndicator color="var(--blue)" :height="8" />
	<div :class="pageStore.page">
		<NuxtLayout>
			<NuxtPage />
		</NuxtLayout>
	</div>
</template>
