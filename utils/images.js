// Directus image presets (configured admin-side, all WebP):
//   small  = 400 px wide, medium = 1024 px wide, xlarge = 2200 px wide (all upscaled when the original is smaller)
//   large  = 1080 px TALL, so its width depends on the aspect ratio (1620 px for 3:2, ~720-780 px for portraits)
// srcset `w` descriptors must be the real pixel widths, so `large` can only be offered when the file's
// dimensions are known.

export const assetBase = 'https://admin.rkcad.com/assets/'

export function assetUrl(id, key) {
	return assetBase + id + (key ? '?key=' + key : '')
}

export function largeWidth(file) {
	return file && file.width && file.height ? Math.round((1080 * file.width) / file.height) : 0
}

// srcset of small / medium / large (exact widths). Falls back to small / medium when dimensions are unknown.
export function presetSrcset(file) {
	const id = typeof file === 'object' ? file.id : file

	const candidates = [
		[assetUrl(id, 'small'), 400],
		[assetUrl(id, 'medium'), 1024],
	]

	const lw = largeWidth(file)
	if (lw && lw !== 400 && lw !== 1024) candidates.push([assetUrl(id, 'large'), lw])
	return candidates
		.sort((a, b) => a[1] - b[1])
		.map(([url, w]) => url + ' ' + w + 'w')
		.join(', ')
}

// Width of the main slide area of UtilitiesSlideshowThumbs (project and press detail pages):
// 100vw minus the page padding (15px / 35px from `sm`), capped at 1130px. It is an upper bound for
// the rendered image, which keeps the slide image's natural CSS size >= its box (the image is sized
// by max-width / max-height), so it is always shown contain-fitted in the box. The extra 2px absorb
// sub-pixel rounding of the natural size.
export const gallerySizes = '(min-width: 1200px) 1132px, (min-width: 640px) calc(100vw - 68px), calc(100vw - 28px)'
