import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { describe, it } from 'node:test';
import {
	DEFAULT_TECHNIQUES,
	MAX_SERVER_LABEL_LENGTH,
	generate,
	parseDomain
} from '../src/lib/lookalike/variants.js';
import {
	check,
	createResolverState,
	level,
	query,
	scanVariants
} from '../src/lib/lookalike/dns.js';

function jsonResponse(payload, status = 200) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { 'content-type': 'application/dns-json' }
	});
}

describe('variants.js', () => {
	it('parses domains, URLs, emails, and two-label suffixes cleanly', () => {
		assert.deepEqual(parseDomain('https://www.Nordquist.me/path?x=1'), {
			name: 'nordquist',
			suffix: 'me',
			domain: 'nordquist.me',
			ascii: 'nordquist.me'
		});
		assert.deepEqual(parseDomain('user@example.co.uk'), {
			name: 'example',
			suffix: 'co.uk',
			domain: 'example.co.uk',
			ascii: 'example.co.uk'
		});
		assert.ok(parseDomain('notadomain').error);
		assert.ok(parseDomain('').error);
	});

	it('rejects private and reserved pseudo-TLDs', () => {
		for (const bad of [
			'printer.local',
			'app.localhost',
			'corp.internal',
			'1.0.0.127.in-addr.arpa'
		]) {
			const res = parseDomain(bad);
			assert.ok(res.error, `expected error for ${bad}`);
		}
	});

	it('enforces optional server-side maxLabelLength', () => {
		const longLabel = 'a'.repeat(MAX_SERVER_LABEL_LENGTH + 1);
		const browserParsed = parseDomain(`${longLabel}.com`);
		assert.equal(browserParsed.error, undefined);
		assert.equal(browserParsed.name, longLabel);

		const serverParsed = parseDomain(`${longLabel}.com`, {
			maxLabelLength: MAX_SERVER_LABEL_LENGTH
		});
		assert.ok(serverParsed.error);
	});

	it('generates deduplicated ASCII and punycode IDN variants accurately', () => {
		const parsed = parseDomain('nordquist.me');
		const rows = generate(parsed, new Set(DEFAULT_TECHNIQUES));
		assert.ok(rows.length > 50);

		const asciiSet = new Set(rows.map((r) => r.ascii));
		assert.equal(asciiSet.size, rows.length, 'variants must be deduplicated by punycode');
		assert.ok(!asciiSet.has('nordquist.me'), 'original domain must be excluded');
		assert.ok(rows.some((r) => r.ascii === 'nordquist.com'));
		assert.ok(
			rows.some((r) => r.ascii.startsWith('xn--') && r.technique === 'Accented and Cyrillic')
		);
	});

	it('handles a 63-character label well under Cloudflare Workers CPU budgets', () => {
		const label63 = 'abcdefghij0123456789klmnopqrst0123456789uvwxyz0123456789abcdefg';
		assert.equal(label63.length, 63);
		const parsed = parseDomain(`${label63}.com`);
		assert.equal(parsed.error, undefined);

		// Warm up JIT once, then measure pure-ASCII + IDN generation
		generate(parsed, new Set(['omission', 'replacement', 'homoglyph', 'hyphen', 'bitsquat']));

		const asciiOnly = new Set(DEFAULT_TECHNIQUES.filter((id) => id !== 'idn'));
		const t0 = performance.now();
		const asciiRows = generate(parsed, asciiOnly);
		const asciiElapsed = performance.now() - t0;
		assert.ok(asciiRows.length > 300);
		assert.ok(
			asciiElapsed < 25,
			`expected 63-char ASCII fast-path generation < 25ms, took ${asciiElapsed.toFixed(2)}ms`
		);

		const t1 = performance.now();
		const fullRows = generate(parsed, new Set(DEFAULT_TECHNIQUES));
		const fullElapsed = performance.now() - t1;
		// Punycode for a 63-char ASCII label always exceeds the 63-byte DNS label limit,
		// so IDN adds zero valid variants and must not stall on wasted URL/IDNA calls.
		assert.equal(fullRows.length, asciiRows.length);
		assert.ok(
			fullElapsed < 15,
			`expected 63-char full generation < 15ms, took ${fullElapsed.toFixed(2)}ms`
		);
	});
});

describe('dns.js', () => {
	it('preserves confirmed registered status and A records when MX fails (Promise.allSettled)', async () => {
		const variant = {
			domain: 'examp1e.se',
			ascii: 'examp1e.se',
			technique: 'Lookalike characters',
			status: 'pending',
			a: [],
			mx: []
		};

		const mockFetch = async (url) => {
			if (url.includes('type=NS')) {
				return jsonResponse({ Status: 0, Answer: [{ type: 2, data: 'ns1.example.net.' }] });
			}
			if (url.includes('type=A')) {
				return jsonResponse({ Status: 0, Answer: [{ type: 1, data: '93.184.216.34' }] });
			}
			if (url.includes('type=MX')) {
				return new Response('upstream error', { status: 503 });
			}
			throw new Error('unexpected url: ' + url);
		};

		await check('cf', variant, mockFetch);
		assert.equal(variant.status, 'registered');
		assert.deepEqual(variant.a, ['93.184.216.34']);
		assert.deepEqual(variant.mx, []);
		assert.equal(level(variant), 'web');
	});

	it('preserves confirmed registered status and MX records when A fails', async () => {
		const variant = {
			domain: 'examp1e.se',
			ascii: 'examp1e.se',
			technique: 'Lookalike characters',
			status: 'pending',
			a: [],
			mx: []
		};

		const mockFetch = async (url) => {
			if (url.includes('type=NS')) {
				return jsonResponse({ Status: 0, Answer: [{ type: 2, data: 'ns1.example.net.' }] });
			}
			if (url.includes('type=A')) {
				throw new Error('timeout');
			}
			if (url.includes('type=MX')) {
				return jsonResponse({ Status: 0, Answer: [{ type: 15, data: '10 mail.examp1e.se.' }] });
			}
			throw new Error('unexpected url: ' + url);
		};

		await check('cf', variant, mockFetch);
		assert.equal(variant.status, 'registered');
		assert.deepEqual(variant.a, []);
		assert.deepEqual(variant.mx, ['mail.examp1e.se']);
		assert.equal(level(variant), 'mail');
	});

	it('propagates AbortSignal and skips fallback resolver when aborted', async () => {
		const ctl = new AbortController();
		let calls = 0;

		const mockFetch = (url, init) => {
			calls++;
			return new Promise((_, reject) => {
				if (init.signal.aborted) {
					return reject(init.signal.reason || new DOMException('Aborted', 'AbortError'));
				}
				init.signal.addEventListener(
					'abort',
					() => reject(init.signal.reason || new DOMException('Aborted', 'AbortError')),
					{ once: true }
				);
				ctl.abort();
			});
		};

		await assert.rejects(() => query('cf', 'example.se', 'NS', mockFetch, { signal: ctl.signal }));
		assert.equal(calls, 1, 'aborted query must not retry on secondary resolver');
	});

	it('fails over at scan level so a degraded primary does not double subrequests', async () => {
		const state = createResolverState('cf');
		const hits = { cf: 0, google: 0 };

		const mockFetch = async (url) => {
			if (url.startsWith('https://cloudflare-dns.com/')) {
				hits.cf++;
				return new Response('rate limited', { status: 429 });
			}
			if (url.startsWith('https://dns.google/')) {
				hits.google++;
				return jsonResponse({ Status: 3 });
			}
			throw new Error('unexpected resolver');
		};

		for (let i = 0; i < 10; i++) {
			const res = await query('cf', `v${i}.se`, 'NS', mockFetch, { state });
			assert.equal(res.Status, 3);
		}

		assert.equal(state.failedOver, true);
		assert.equal(hits.cf, 1, 'primary should only be attempted once before failing over');
		assert.equal(hits.google, 10, 'all queries should succeed on secondary');
	});

	it('enforces a hard subrequest cap even when primary fails across concurrent workers', async () => {
		const rows = Array.from({ length: 40 }, (_, i) => ({
			domain: `test-${i}.se`,
			ascii: `test-${i}.se`,
			technique: 'Other ending',
			status: 'pending',
			a: [],
			mx: []
		}));

		const limit = 15;
		let fetchCalls = 0;

		const degradedFetch = async (url) => {
			fetchCalls++;
			// Simulate Cloudflare failing completely while Google responds registered (NS + A + MX)
			if (url.startsWith('https://cloudflare-dns.com/')) {
				await new Promise((r) => setTimeout(r, 2));
				return new Response('service unavailable', { status: 503 });
			}
			if (url.includes('type=NS')) {
				return jsonResponse({ Status: 0, Answer: [{ type: 2, data: 'ns1.example.net.' }] });
			}
			if (url.includes('type=A')) {
				return jsonResponse({ Status: 0, Answer: [{ type: 1, data: '198.51.100.1' }] });
			}
			return jsonResponse({ Status: 0, Answer: [] });
		};

		const result = await scanVariants(rows, {
			from: 0,
			provider: 'cf',
			limit,
			concurrency: 6,
			fetchFn: degradedFetch
		});

		assert.ok(
			fetchCalls <= limit,
			`hard subrequest cap violated: ${fetchCalls} fetches exceeded limit ${limit}`
		);
		assert.equal(result.used, fetchCalls);
		assert.equal(result.failedOver, true);
		assert.ok(result.next > 0 && result.next < rows.length);
	});
});
