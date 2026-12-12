import { error } from '@sveltejs/kit';
import { getProjects } from '#lib/server/projects.js';

export function load({ params }) {
	const projects = getProjects();
	const currentIndex = projects.findIndex((p) => p.slug === params.slug);
	if (currentIndex === -1) throw error(404, 'Project not found');

	const meta = projects[currentIndex];
	const allProjects = projects.map(({ title, path }) => ({
		title,
		path
	}));

	return {
		slug: params.slug,
		meta,
		index: currentIndex + 1,
		total: allProjects.length,
		prevProject: allProjects.length > 1 ? allProjects.at(currentIndex - 1) : null,
		nextProject:
			allProjects.length > 1 ? allProjects[(currentIndex + 1) % allProjects.length] : null
	};
}
