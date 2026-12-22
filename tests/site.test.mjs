import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { compile } from 'mdsvex';
import { regions } from '../src/lib/data/expertise.js';
import { results, workHistory } from '../src/lib/data/workHistory.js';
import { parseDomain } from '../src/lib/lookalike/variants.js';
import { difference, showcase } from '../src/lib/lookalike/showcase.js';
import { cityOf } from '../src/lib/server/colos.js';
import { isTerminal, resumeText } from '../src/lib/server/resume.js';

test('evidence links on the home page point to something that exists', () => {
	const ids = new Set(
		workHistory.flatMap((job) => [job.id, ...job.highlights.map((item) => item.id)])
	);
	for (const href of [...regions.map((r) => r.link.href), ...results.map((r) => r.href)]) {
		if (href.startsWith('/about#')) assert.ok(ids.has(href.slice(7)), href);
		else if (href.startsWith('/projects/'))
			assert.ok(
				existsSync(new URL(`../src/content${href}/+page.md`, import.meta.url)),
				`missing ${href}`
			);
		else assert.equal(href, '/lookslike');
	}
});

test('the terminal résumé fits 80 columns and covers every role and project', async () => {
	const content = new URL('../src/content/projects/', import.meta.url);
	const projects = [];
	for (const slug of readdirSync(content)) {
		const { data } = await compile(readFileSync(new URL(`${slug}/+page.md`, content), 'utf8'));
		projects.push({ ...data.fm, path: `/projects/${slug}` });
	}
	const text = resumeText(projects);
	for (const line of text.split('\n')) assert.ok(line.length <= 80, line);
	for (const job of workHistory) assert.ok(text.includes(`${job.position}, ${job.company}`));
	for (const project of projects) assert.ok(text.includes(project.path), project.path);
	assert.doesNotMatch(text, /undefined/);
});

test('only command-line clients get plain text', () => {
	const headers = (agent, accept = '*/*') => new Headers({ 'user-agent': agent, accept });
	assert.ok(isTerminal(headers('curl/8.9.1')));
	assert.ok(isTerminal(headers('Wget/1.24')));
	assert.ok(!isTerminal(headers('curl/8.9.1', 'text/html')));
	assert.ok(!isTerminal(headers('facebookexternalhit/1.1')));
	assert.ok(!isTerminal(headers('Slackbot-LinkExpanding 1.0')));
	assert.ok(!isTerminal(headers('Mozilla/5.0', 'text/html,*/*')));
	assert.ok(!isTerminal(new Headers()));
});

test('lookalikes are marked where they differ', () => {
	assert.deepEqual(difference('example.se', 'examp1e.se'), {
		before: 'examp',
		changed: '1',
		after: 'e.se'
	});
	assert.deepEqual(difference('aab.se', 'ab.se'), { before: 'a', changed: '', after: 'b.se' });
	for (const domain of [
		'nordquist.me',
		'x.se',
		'åäö.se',
		'bbc.co.uk',
		`${'long'.repeat(10)}.com`
	]) {
		const parsed = parseDomain(domain);
		const variants = showcase(parsed);
		assert.ok(variants.length, domain);
		for (const v of variants) assert.notEqual(v.before + v.changed + v.after, parsed.domain);
	}
});

test('data centre codes become cities, and unknown ones stay as they are', () => {
	assert.equal(cityOf('ARN'), 'Stockholm');
	assert.equal(cityOf('LIM'), 'Lima');
	assert.equal(cityOf('XXX'), 'XXX');
});
