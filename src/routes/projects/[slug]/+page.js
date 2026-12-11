import { error } from '@sveltejs/kit';

const modules = import.meta.glob('/src/content/projects/*/+page.md');

export async function load({ params, data }) {
	const importer = modules[`/src/content/projects/${params.slug}/+page.md`];
	if (!importer) throw error(404, 'Project not found');

	const project = await importer();
	const { meta, ...navigation } = data;

	return {
		content: project.default,
		metadata: { ...meta, ...navigation }
	};
}
