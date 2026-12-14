// Directus queries behind every page, in one place so a page's data can be fetched *before* navigating
// to it (on hover / touch / focus of a link, or when a Next / Prev project button becomes visible).
// Pages read through `usePageData()` (composables/usePageData.js), whose cache returns warmed data
// instantly, so a client-side navigation renders the new page in the same frame instead of waiting on
// the network behind a frozen view transition.
import { assetUrl, presetSrcset, gallerySizes } from '~~/utils/images'

const PROJECTS = '/interior-design-architecture-portfolio'
const PRESS = '/architecture-design-press-awards'

const firstOrNull = (items) => items?.[0] ?? null

// Every page's query. `load(directus)` takes the object returned by useDirectusItems().
// `hero(data)` describes the image that is above the fold on arrival, so it can be decoded ahead of time.
const definitions = {
	home: () => ({
		key: 'home',
		load: ({ readItem }) =>
			readItem('home', 1, {
				fields: [
					'featured_images.directus_files_id,about_intro,team_intro,team_image.id,team_image.width,team_image.height,featured_profile.*,featured_project.title,featured_project.intro,featured_project.url,featured_project.category,featured_project.images.directus_files_id.id,featured_project.images.directus_files_id.width,featured_project.images.directus_files_id.height,featured_profile.featured_projects.project.title,featured_profile.featured_projects.project.url,featured_profile.featured_projects.image,featured_projects.title,featured_projects.category,featured_projects.location,featured_projects.style,featured_projects.url,featured_projects.images.directus_files_id.id,featured_projects.sort,featured_projects.status',
				],
			}),
		hero: (home) =>
			home?.featured_images?.length && { src: assetUrl(home.featured_images[0].directus_files_id, 'large') },
	}),

	work: () => ({
		key: 'work-index',
		load: async ({ readItem, readItems }) => {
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
		},
		hero: (data) => data?.work?.header_image && { src: assetUrl(data.work.header_image, 'xlarge') },
	}),

	project: (url) => ({
		key: 'project-' + url,
		load: ({ readItems }) =>
			readItems('projects', {
				filter: {
					url: {
						_eq: url,
					},
				},
				fields: [
					'approach,location,before_after.directus_files_id,category,challenge,credits,id,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.description,images.directus_files_id.tags,intro,result,sort,style,title,url,press_and_awards.press_id.category,press_and_awards.press_id.category,press_and_awards.press_id.title,press_and_awards.press_id.description,press_and_awards.press_id.url,press_and_awards.press_id.link,press_and_awards.press_id.images.directus_files_id.id,press_and_awards.press_id.images.directus_files_id.description,press_and_awards.press_id.images.directus_files_id.tags',
				],
			}).then(firstOrNull),
		hero: (project) => galleryHero(project?.images),
	}),

	press: () => ({
		key: 'press-index',
		load: ({ readItem }) =>
			readItem('press', 1, {
				fields: [
					'header_image,title,introduction,articles.category,articles.title,articles.link,articles.description,articles.images.directus_files_id,articles.url,articles.sort,articles.status',
				],
			}),
		hero: (press) => press?.header_image && { src: assetUrl(press.header_image, 'xlarge') },
	}),

	article: (url) => ({
		key: 'press-article-' + url,
		load: ({ readItems }) =>
			readItems('articles', {
				filter: {
					url: {
						_eq: url,
					},
				},
				fields: [
					'category,title,description,link,url,project.title,project.url,images.directus_files_id.id,images.directus_files_id.width,images.directus_files_id.height,images.directus_files_id.description,images.directus_files_id.tags',
				],
			}).then(firstOrNull),
		hero: (article) => galleryHero(article?.images),
	}),

	about: () => ({
		key: 'about',
		load: ({ readItem }) =>
			readItem('about', 1, {
				fields: ['header_image,title,who_we_are,our_approach,what_we_do'],
			}),
		hero: (about) => about?.header_image && { src: assetUrl(about.header_image, 'xlarge') },
	}),

	team: () => ({
		key: 'team',
		load: ({ readItem }) =>
			readItem('team', 1, {
				fields: [
					'header_image,title,people.sort,people.name,people.title,people.bio,people.image,people.education,people.status,people.email,people.quote,positions.title,positions.status,positions.description',
				],
			}),
		hero: (team) => team?.header_image && { src: assetUrl(team.header_image, 'xlarge') },
	}),
}

// First gallery slide, requested exactly as UtilitiesSlideshowThumbs renders it (same srcset and sizes,
// so the browser picks the same candidate and the slide finds it in the image cache).
function galleryHero(images) {
	const file = images?.find((item) => item.directus_files_id?.id)?.directus_files_id
	return file && { src: assetUrl(file.id, 'medium'), srcset: presetSrcset(file), sizes: gallerySizes }
}

export function pageDefinition(name, param) {
	return definitions[name](param)
}

// Which page (if any) a path belongs to.
export function pageDefinitionForPath(path) {
	const clean = path.replace(/\/+$/, '') || '/'
	if (clean === '/') return definitions.home()
	if (clean === PROJECTS) return definitions.work()
	if (clean === PRESS) return definitions.press()
	if (clean === '/new-york-architecture-design-studio') return definitions.about()
	if (clean === '/rosen-kelly-conway-architecture-design-team') return definitions.team()

	const detail = clean.match(/^(\/[^/]+)\/([^/]+)$/)
	if (detail?.[1] === PROJECTS) return definitions.project(decodeURIComponent(detail[2]))
	if (detail?.[1] === PRESS) return definitions.article(decodeURIComponent(detail[2]))
	return null
}

// ---- client cache -------------------------------------------------------------------------------------
// Content changes rarely and page HTML is already edge-cached for 10 minutes, so data fetched during this
// visit is reused for a few minutes (Back / Forward and repeat visits are instant too).
const TTL = 5 * 60 * 1000
const cache = new Map() // key -> { data, time }
const inflight = new Map() // key -> Promise

export function rememberPageData(key, data) {
	if (import.meta.client && data != null) cache.set(key, { data, time: Date.now() })
}

export function cachedPageData(key) {
	const hit = cache.get(key)
	if (!hit) return undefined

	if (Date.now() - hit.time > TTL) {
		cache.delete(key)
		return undefined
	}

	return hit.data
}

const decoded = new Set()

// Fetch the page's data and decode its hero image. Resolves when both are ready (never rejects).
export function warmPageData(definition, directus) {
	if (!definition) return Promise.resolve()

	let data = cachedPageData(definition.key)
	let promise

	if (data !== undefined) {
		promise = Promise.resolve(data)
	} else {
		promise = inflight.get(definition.key)

		if (!promise) {
			promise = definition
				.load(directus)
				.then((result) => {
					rememberPageData(definition.key, result)
					return result
				})
				.finally(() => inflight.delete(definition.key))

			inflight.set(definition.key, promise)
		}
	}

	return promise.then((result) => decodeHero(definition.hero?.(result))).catch(() => {})
}

function decodeHero(hero) {
	if (!hero || !hero.src) return
	const id = hero.src + '|' + (hero.srcset || '')
	if (decoded.has(id)) return
	const img = new Image()
	if (hero.sizes) img.sizes = hero.sizes
	if (hero.srcset) img.srcset = hero.srcset
	img.src = hero.src
	return img
		.decode()
		.then(() => decoded.add(id))
		.catch(() => {})
}
