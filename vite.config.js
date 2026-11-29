import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex, escapeSvelte } from 'mdsvex';
import remarkUnwrapImages from 'remark-unwrap-images';
import rehypeSlug from 'rehype-slug';
import { visit } from 'unist-util-visit';
import { createHighlighter } from 'shiki';

// The site moved from Cloudflare Pages to Workers (SvelteKit 3 only builds for Workers).
// The old Pages project now only deploys pages-redirect/; this stops it from ever
// publishing the Worker's build output as plain files if its build command changes back.
if (process.env.CF_PAGES) {
	throw new Error('This site deploys as a Cloudflare Worker now, not through Pages.');
}

let highlighter;

// Custom rehype plugin for inline code
function rehypeInlineCode() {
	return (tree) => {
		visit(tree, 'element', (node) => {
			if (
				node.tagName === 'code' &&
				(!node.properties.className || !node.properties.className.includes('language-'))
			) {
				node.properties.className = node.properties.className || [];
				node.properties.className.push('inline-code');
			}
		});
	};
}

// Wraps markdown images with alt text into <figure> + <figcaption> so the description
// is visible below each image instead of hidden in the alt attribute.
function rehypeFigureCaptions() {
	return (tree) => {
		visit(tree, 'element', (node, index, parent) => {
			if (!parent || typeof index !== 'number' || node.tagName !== 'img') return;
			if (parent.tagName === 'figure') return;

			const alt = typeof node.properties?.alt === 'string' ? node.properties.alt.trim() : '';
			const children = [node];
			if (alt) {
				children.push({
					type: 'element',
					tagName: 'figcaption',
					properties: { className: ['project-figcaption'] },
					children: [{ type: 'text', value: alt }]
				});
			}

			parent.children[index] = {
				type: 'element',
				tagName: 'figure',
				properties: { className: ['project-figure'] },
				children
			};
		});
	};
}

export default defineConfig({
	plugins: [
		sveltekit({
			extensions: ['.svelte', '.md'],
			preprocess: [
				vitePreprocess(),
				mdsvex({
					extensions: ['.md'],
					layout: {
						_: './src/routes/projects/project.svelte'
					},
					highlight: {
						highlighter: async (code, lang = 'text') => {
							if (!highlighter) {
								highlighter = await createHighlighter({
									themes: ['github-light', 'github-dark'],
									langs: []
								});
							}

							if (!highlighter.getLoadedLanguages().includes(lang)) {
								try {
									await highlighter.loadLanguage(lang);
								} catch {
									console.warn(`Failed to load language: ${lang}. Falling back to plain text.`);
									lang = 'text';
								}
							}

							const html = escapeSvelte(
								highlighter.codeToHtml(code, {
									lang,
									themes: {
										light: 'github-light',
										dark: 'github-dark'
									},
									defaultColor: false
								})
							);
							return `{@html \`${html}\`}`;
						}
					},
					remarkPlugins: [remarkUnwrapImages],
					rehypePlugins: [rehypeSlug, rehypeInlineCode, rehypeFigureCaptions]
				})
			],
			adapter: adapter()
		})
	]
});
