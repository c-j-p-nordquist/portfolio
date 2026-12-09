import { error } from '@sveltejs/kit';
import { getProjects } from '#lib/server/projects.js';

export function load({ params }) {
	const projects = getProjects();
	const currentIndex = projects.findIndex((p) => p.slug === params.slug);
	if (currentIndex === -1) throw error(404, 'Project not found');

	const meta = projects[currentIndex];
	const allProjects = projects.map(({ slug, title, kind, tags, path }) => ({
		slug,
		title,
		kind: kind ?? tags?.[0] ?? 'Project',
		path
	}));

	return {
		slug: params.slug,
		meta,
		index: currentIndex + 1,
		total: allProjects.length,
		allProjects,
		prevProject: currentIndex > 0 ? allProjects[currentIndex - 1] : null,
		nextProject: currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : null,
		firstProject: currentIndex > 0 ? allProjects[0] : null,
		lastProject: currentIndex < allProjects.length - 1 ? allProjects.at(-1) : null
	};
}
