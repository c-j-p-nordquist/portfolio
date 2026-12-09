import fs from 'node:fs';
import path from 'node:path';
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

const STATIC_DIR = path.resolve('static');
const VIRTUAL_IMAGE_DIMS_ID = 'virtual:static-image-dimensions';
const RESOLVED_IMAGE_DIMS_ID = '\0' + VIRTUAL_IMAGE_DIMS_ID;

/** Reads pixel dimensions from PNG, JPEG, or WebP headers without external deps. */
function readImageDimensions(filePath) {
	let buf;
	try {
		buf = fs.readFileSync(filePath);
	} catch {
		return null;
	}
	if (buf.length < 16) return null;

	// PNG: 8-byte signature + IHDR chunk
	if (
		buf.length >= 24 &&
		buf[0] === 0x89 &&
		buf[1] === 0x50 &&
		buf[2] === 0x4e &&
		buf[3] === 0x47 &&
		buf[4] === 0x0d &&
		buf[5] === 0x0a &&
		buf[6] === 0x1a &&
		buf[7] === 0x0a &&
		buf.toString('ascii', 12, 16) === 'IHDR'
	) {
		return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
	}

	// WebP: RIFF....WEBP followed by VP8 , VP8L, or VP8X
	if (
		buf.length >= 25 &&
		buf.toString('ascii', 0, 4) === 'RIFF' &&
		buf.toString('ascii', 8, 12) === 'WEBP'
	) {
		const chunk = buf.toString('ascii', 12, 16);
		if (
			chunk === 'VP8 ' &&
			buf.length >= 30 &&
			buf[23] === 0x9d &&
			buf[24] === 0x01 &&
			buf[25] === 0x2a
		) {
			return {
				width: buf.readUInt16LE(26) & 0x3fff,
				height: buf.readUInt16LE(28) & 0x3fff
			};
		}
		if (chunk === 'VP8L' && buf[20] === 0x2f) {
			const bits = buf.readUInt32LE(21);
			return {
				width: (bits & 0x3fff) + 1,
				height: ((bits >> 14) & 0x3fff) + 1
			};
		}
		if (chunk === 'VP8X' && buf.length >= 30) {
			return {
				width: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1,
				height: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1
			};
		}
	}

	// JPEG: SOI (FF D8), walk markers until SOF0..SOF15 (excluding DHT/JPG/DAC)
	if (buf[0] === 0xff && buf[1] === 0xd8) {
		let offset = 2;
		while (offset < buf.length) {
			if (buf[offset] !== 0xff) {
				offset++;
				continue;
			}
			while (offset < buf.length && buf[offset] === 0xff) offset++;
			if (offset >= buf.length) break;
			const marker = buf[offset++];
			if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
			if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue;
			if (offset + 2 > buf.length) break;
			const len = buf.readUInt16BE(offset);
			if (len < 2 || offset + len > buf.length) break;
			if (
				marker >= 0xc0 &&
				marker <= 0xcf &&
				marker !== 0xc4 &&
				marker !== 0xc8 &&
				marker !== 0xcc &&
				offset + 7 <= buf.length
			) {
				return {
					height: buf.readUInt16BE(offset + 3),
					width: buf.readUInt16BE(offset + 5)
				};
			}
			offset += len;
		}
	}

	return null;
}

function collectStaticImageDimensions(dir = path.join(STATIC_DIR, 'images'), out = {}) {
	if (!fs.existsSync(dir)) return out;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			collectStaticImageDimensions(full, out);
		} else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) {
			const dims = readImageDimensions(full);
			if (dims) {
				const publicPath = '/' + path.relative(STATIC_DIR, full).split(path.sep).join('/');
				out[publicPath] = dims;
			}
		}
	}
	return out;
}

function staticImageDimensionsPlugin() {
	return {
		name: 'static-image-dimensions',
		resolveId(id) {
			if (id === VIRTUAL_IMAGE_DIMS_ID) return RESOLVED_IMAGE_DIMS_ID;
		},
		load(id) {
			if (id === RESOLVED_IMAGE_DIMS_ID) {
				return `export default ${JSON.stringify(collectStaticImageDimensions())};`;
			}
		},
		configureServer(server) {
			const imagesDir = path.join(STATIC_DIR, 'images');
			server.watcher.add(imagesDir);
			const invalidate = (file) => {
				if (!file.startsWith(imagesDir)) return;
				for (const env of Object.values(server.environments)) {
					const mod = env.moduleGraph.getModuleById(RESOLVED_IMAGE_DIMS_ID);
					if (mod) env.moduleGraph.invalidateModule(mod);
				}
			};
			server.watcher.on('add', invalidate);
			server.watcher.on('change', invalidate);
			server.watcher.on('unlink', invalidate);
		}
	};
}

let highlighterPromise;
const loadedLangPromises = new Map();

function getHighlighter() {
	highlighterPromise ??= createHighlighter({
		themes: ['github-light', 'github-dark'],
		langs: ['bash', 'text']
	});
	return highlighterPromise;
}

async function ensureLanguage(hl, lang) {
	if (hl.getLoadedLanguages().includes(lang)) return lang;
	if (!loadedLangPromises.has(lang)) {
		loadedLangPromises.set(
			lang,
			hl
				.loadLanguage(lang)
				.then(() => lang)
				.catch(() => {
					console.warn(`Failed to load language: ${lang}. Falling back to plain text.`);
					return 'text';
				})
		);
	}
	return loadedLangPromises.get(lang);
}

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

// Wraps markdown images into <figure> + <figcaption>, injects real width/height + lazy/async
// attributes for local /images/... files, and clears img alt when moved into <figcaption>
// so screen readers don't announce the description twice.
function rehypeFigureCaptions() {
	return (tree) => {
		visit(tree, 'element', (node, index, parent) => {
			if (!parent || typeof index !== 'number' || node.tagName !== 'img') return;
			if (parent.tagName === 'figure') return;

			node.properties = node.properties || {};
			const src = typeof node.properties.src === 'string' ? node.properties.src : '';
			if (src.startsWith('/images/')) {
				const resolved = path.resolve(STATIC_DIR, src.slice(1));
				if (resolved.startsWith(STATIC_DIR + path.sep)) {
					const dims = readImageDimensions(resolved);
					if (dims) {
						node.properties.width ??= dims.width;
						node.properties.height ??= dims.height;
					}
				}
			}
			node.properties.loading ??= 'lazy';
			node.properties.decoding ??= 'async';

			const alt = typeof node.properties.alt === 'string' ? node.properties.alt.trim() : '';
			const children = [node];
			if (alt) {
				node.properties.alt = '';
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
		staticImageDimensionsPlugin(),
		sveltekit({
			extensions: ['.svelte', '.md'],
			csp: {
				mode: 'auto',
				directives: {
					'default-src': ['self'],
					'script-src': ['self', 'https://static.cloudflareinsights.com'],
					'connect-src': [
						'self',
						'https://cloudflareinsights.com',
						'https://cloudflare-dns.com',
						'https://dns.google'
					],
					'style-src': ['self', 'unsafe-inline', 'https://fonts.googleapis.com'],
					'font-src': ['self', 'https://fonts.gstatic.com', 'data:'],
					'img-src': ['self', 'data:'],
					'object-src': ['none'],
					'base-uri': ['self'],
					'frame-ancestors': ['none']
				}
			},
			preprocess: [
				vitePreprocess(),
				mdsvex({
					extensions: ['.md'],
					layout: {
						_: './src/routes/projects/project.svelte'
					},
					highlight: {
						highlighter: async (code, lang = 'text') => {
							const hl = await getHighlighter();
							const resolvedLang = await ensureLanguage(hl, lang);

							const html = escapeSvelte(
								hl.codeToHtml(code, {
									lang: resolvedLang,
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
