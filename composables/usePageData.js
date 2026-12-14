import { pageDefinition, cachedPageData, rememberPageData } from '~~/utils/pageData'

// useAsyncData for a page's Directus query (see utils/pageData.js). On client-side navigation it returns
// data that was warmed before the click without waiting on the network.
export function usePageData(name, param) {
	const definition = pageDefinition(name, param)
	const directus = useDirectusItems()
	const nuxtApp = useNuxtApp()

	return useAsyncData(
		definition.key,
		async () => {
			const result = await definition.load(directus)
			rememberPageData(definition.key, result)
			return result
		},
		{
			getCachedData(key) {
				if (nuxtApp.isHydrating) {
					rememberPageData(key, nuxtApp.payload.data[key])
					return nuxtApp.payload.data[key]
				}

				return cachedPageData(key)
			},
		},
	)
}
