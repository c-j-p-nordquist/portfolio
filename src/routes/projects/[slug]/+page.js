import { error } from '@sveltejs/kit';

const modules = import.meta.glob('/src/content/projects/*/+page.md');

export async function load({ params, data }) {
	const importer = modules[`/src/content/projects/${params.slug}/+page.md`];
	if (!importer) throw error(404, 'Project not found');

	const project = await importer();

	return {
		content: project.default,
		metadata: {
			...project.metadata,
			...data.meta,
			slug: data.slug,
			index: data.index,
			total: data.total,
			allProjects: data.allProjects,
			prevProject: data.prevProject,
			nextProject: data.nextProject,
			firstProject: data.firstProject,
			lastProject: data.lastProject
		}
	};
}
