// Server-only project metadata loader. Keeps markdown bodies and interactive demos
// out of the shared client bundle, and attaches real image dimensions computed at build time.
import imageDimensions from 'virtual:static-image-dimensions';

const modules = import.meta.glob('/src/content/projects/*/+page.md', {
	eager: true,
	import: 'metadata'
});

const DEFAULT_WIDTH = 1600;
const DEFAULT_HEIGHT = 1112;

export function getProjects() {
	return Object.entries(modules)
		.map(([filePath, meta]) => {
			const slug = filePath.split('/').at(-2);
			const coverDims = meta.cover ? imageDimensions[meta.cover] : null;
			const coverWidth = coverDims?.width ?? meta.coverWidth ?? DEFAULT_WIDTH;
			const coverHeight = coverDims?.height ?? meta.coverHeight ?? DEFAULT_HEIGHT;

			const project = {
				...meta,
				slug,
				path: `/projects/${slug}`,
				coverWidth,
				coverHeight
			};

			if (meta.homeCover) {
				const homeDims = imageDimensions[meta.homeCover];
				project.homeCoverWidth = homeDims?.width ?? meta.homeCoverWidth ?? DEFAULT_WIDTH;
				project.homeCoverHeight = homeDims?.height ?? meta.homeCoverHeight ?? DEFAULT_HEIGHT;
			}

			return project;
		})
		.filter((project) => project.published === true)
		.sort((a, b) => {
			const orderDiff = (a.order ?? 999) - (b.order ?? 999);
			if (orderDiff !== 0) return orderDiff;
			return new Date(b.date).getTime() - new Date(a.date).getTime();
		});
}
