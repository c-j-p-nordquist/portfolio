import { SITE_URL } from '#lib/site.js';
import { getProjects } from '#lib/server/projects.js';

export const prerender = true;

export function GET() {
	const projects = getProjects();
	const latestDate =
		projects.reduce(
			(max, p) => (p.date && (!max || new Date(p.date) > new Date(max)) ? p.date : max),
			null
		) || new Date().toISOString().slice(0, 10);

	const pages = [
		{ path: '/', priority: '1.0', lastmod: latestDate },
		{ path: '/about', priority: '0.7', lastmod: latestDate },
		{ path: '/lookslike', priority: '0.6', lastmod: latestDate },
		...projects.map((project) => ({ path: project.path, priority: '0.8', lastmod: project.date }))
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
	.map(
		(page) =>
			`\t<url>\n\t\t<loc>${SITE_URL}${page.path}</loc>\n${
				page.lastmod
					? `\t\t<lastmod>${new Date(page.lastmod).toISOString().slice(0, 10)}</lastmod>\n`
					: ''
			}\t\t<priority>${page.priority}</priority>\n\t</url>`
	)
	.join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: { 'Content-Type': 'application/xml' }
	});
}
