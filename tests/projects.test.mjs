import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compile } from 'mdsvex';
import { RESUME_URL } from '../src/lib/site.js';

const content = new URL('../src/content/projects/', import.meta.url);
const assets = new URL('../static/', import.meta.url);
const published = new Map();

for (const entry of readdirSync(content, { withFileTypes: true })) {
	if (!entry.isDirectory()) continue;
	const file = new URL(`${entry.name}/+page.md`, content);
	if (!existsSync(file)) continue;
	const { code, data } = await compile(readFileSync(file, 'utf8'));
	if (data.fm?.published === true) published.set(entry.name, { code, meta: data.fm });
}

test('published projects have gallery text and accessible local covers', () => {
	assert.ok(published.size);
	for (const [slug, { meta }] of published) {
		assert.ok(meta.title?.trim(), slug);
		assert.ok(meta.summary?.trim(), slug);
		for (const key of ['cover', 'homeCover']) {
			if (!meta[key]) continue;
			assert.ok(meta[key + 'Alt']?.trim(), `${slug} needs ${key}Alt`);
			assert.ok(existsSync(new URL(meta[key].slice(1), assets)), meta[key]);
		}
	}
});

test('article links point to published projects and screenshots exist', () => {
	for (const [slug, { code }] of published) {
		for (const [, target] of code.matchAll(/href="\/projects\/([^"?#/]+)/g)) {
			assert.ok(published.has(target), `${slug} links to missing project ${target}`);
		}
		for (const [, image] of code.matchAll(/src="\/(images\/[^"]+)"/g)) {
			assert.ok(existsSync(new URL(image, assets)), `${slug} references missing ${image}`);
		}
	}
});

test('the résumé linked from the navigation and profile exists', () => {
	assert.ok(existsSync(new URL(RESUME_URL.slice(1), assets)), RESUME_URL);
});
