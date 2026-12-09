// Terminal side of /lookslike. SvelteKit sends requests that prefer text/html to the
// page next to this file and everything else (curl, wget, fetch) here.
//
//   curl https://philipnordquist.com/lookslike/example.se
//   curl 'https://philipnordquist.com/lookslike?example.se'
//
// Each DNS question is one Cloudflare subrequest. The free Workers plan allows 50 per
// request and paid plans 10,000, so the scan stops at LOOKSLIKE_MAX_LOOKUPS (default 45)
// and prints the command that continues from there.
import { dev } from '$app/env';
import { LOOKSLIKE_MAX_LOOKUPS } from '$app/env/private';
import { json } from '@sveltejs/kit';
import { SITE_URL } from '#lib/site.js';
import {
	DEFAULT_TECHNIQUES,
	MAX_SERVER_LABEL_LENGTH,
	generate,
	parseDomain
} from '#lib/lookalike/variants.js';
import { isFinding, level, scanVariants } from '#lib/lookalike/dns.js';

const CONCURRENCY = 6; // Workers only keep six outgoing connections waiting at once.
// Most registered lookalikes are other endings and lookalike characters, so those go
// first: on the free plan one request only gets through about 40 variants.
const PRIORITY = ['Other ending', 'Lookalike characters', 'Accented and Cyrillic'];
const TAGS = {
	mail: 'EMAIL',
	web: 'LIVE',
	parked: 'REG',
	broken: 'BROKEN',
	unknown: '?',
	available: '-'
};

const usage = (origin) => `lookslike: which typo and lookalike versions of a domain are registered?

  curl ${origin}/lookslike/example.se
  curl '${origin}/lookslike?example.se'

Options (query string):
  format=json   JSON instead of text (or send Accept: application/json)
  all           include unregistered variants
  dns=google    ask Google DNS instead of Cloudflare DNS
  from=N        continue a scan that stopped at its lookup limit
  list          only print the variants, one per line, without looking them up

Output columns: status, domain, technique, IP address, mail server.
  EMAIL   has MX records, so it is configured to receive mail (and replies)
  LIVE    points to a server
  REG     registered, but points nowhere yet
  BROKEN  registered, DNS failing
  ?       unclear

A registered lookalike is not proof of bad intent, and the list is a lower bound.

One request does a limited number of DNS lookups, most likely variants first, then
prints the command that continues. To check everything in one go, resolve locally:

  curl -s '${origin}/lookslike/example.se?list' | while read d; do
    [ -n "$(dig +short NS "$d")" ] && echo "$d"; done

Open ${origin}/lookslike in a browser for the interactive version.
`;

const plain = (body, status = 200) =>
	new Response(body, {
		status,
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'cache-control': 'no-store',
			'x-content-type-options': 'nosniff'
		}
	});

function requestedDomain(url, params) {
	if (params.domain) return params.domain;
	const named = url.searchParams.get('domain');
	if (named) return named;
	// Bare form: /lookslike?example.se
	for (const [key, value] of url.searchParams) if (value === '' && key.includes('.')) return key;
	return '';
}

function lookupLimit() {
	const configured = Number(LOOKSLIKE_MAX_LOOKUPS);
	if (configured > 0) return configured;
	return dev ? Infinity : 45;
}

const summarise = (rows) => ({
	checked: rows.filter((v) => v.status !== 'pending').length,
	registered: rows.filter((v) => v.status === 'registered' || v.status === 'broken').length,
	live: rows.filter((v) => v.a.length).length,
	email: rows.filter((v) => v.mx.length).length
});

export async function GET({ url, params, request }) {
	const wantsJson =
		url.searchParams.get('format') === 'json' ||
		(request.headers.get('accept') || '').includes('application/json');

	const input = requestedDomain(url, params);
	if (!input) return plain(usage(SITE_URL));

	const parsed = parseDomain(input, { maxLabelLength: MAX_SERVER_LABEL_LENGTH });
	if (parsed.error) {
		if (wantsJson) {
			return json(
				{ error: parsed.error },
				{ status: 400, headers: { 'cache-control': 'no-store' } }
			);
		}
		return plain(`${parsed.error}\n\n${usage(SITE_URL)}`, 400);
	}

	const showAll = url.searchParams.has('all');
	const provider = url.searchParams.get('dns') === 'google' ? 'google' : 'cf';
	const rank = (v) => PRIORITY.indexOf(v.technique) + 1 || PRIORITY.length + 1;
	const rows = generate(parsed, new Set(DEFAULT_TECHNIQUES)).sort((x, y) => rank(x) - rank(y));
	if (url.searchParams.has('list')) return plain(rows.map((v) => v.ascii).join('\n') + '\n');
	const from = Math.min(
		Math.max(parseInt(url.searchParams.get('from') || '0', 10) || 0, 0),
		rows.length
	);
	const limit = lookupLimit();
	const wanted = (v) => showAll || isFinding(v);

	const continueUrl = (next) => {
		const u = new URL(`${SITE_URL}/lookslike/${parsed.ascii}`);
		if (url.searchParams.get('format') === 'json') u.searchParams.set('format', 'json');
		if (showAll) u.searchParams.set('all', '');
		if (provider === 'google') u.searchParams.set('dns', 'google');
		u.searchParams.set('from', String(next));
		return u.toString().replace(/=(&|$)/g, '$1');
	};

	if (wantsJson) {
		try {
			const { next } = await scanVariants(rows, {
				from,
				provider,
				limit,
				concurrency: CONCURRENCY,
				stopped: () => request.signal.aborted,
				signal: request.signal
			});
			const done = rows.slice(from, next);
			return json(
				{
					domain: parsed.domain,
					variants: rows.length,
					from,
					...summarise(done),
					next: next < rows.length ? continueUrl(next) : null,
					results: done.filter(wanted).map((v) => ({
						domain: v.domain,
						punycode: v.ascii,
						technique: v.technique,
						status: level(v),
						a: v.a,
						mx: v.mx
					}))
				},
				{ headers: { 'cache-control': 'no-store' } }
			);
		} catch (e) {
			console.error(
				JSON.stringify({
					level: 'error',
					event: 'lookslike_scan_error',
					format: 'json',
					message: e instanceof Error ? e.message : String(e)
				})
			);
			return json(
				{ error: 'Scan failed due to an upstream lookup error.' },
				{ status: 502, headers: { 'cache-control': 'no-store' } }
			);
		}
	}

	// Text: one line per finding, written as soon as it is known.
	const width = Math.max(...rows.map((v) => v.ascii.length), 6) + 2;
	const line = (v) => {
		const first = (list) =>
			list.length ? list[0] + (list.length > 1 ? ` +${list.length - 1}` : '') : '-';
		return (
			[
				TAGS[level(v)].padEnd(7),
				v.ascii.padEnd(width),
				v.technique.padEnd(24),
				first(v.a).padEnd(18),
				first(v.mx)
			]
				.join('')
				.trimEnd() + '\n'
		);
	};

	const encoder = new TextEncoder();
	const abortController = new AbortController();
	const streamSignal =
		request.signal && typeof AbortSignal.any === 'function'
			? AbortSignal.any([request.signal, abortController.signal])
			: abortController.signal;
	let cancelled = false;
	const started = Date.now();

	const stream = new ReadableStream({
		start(controller) {
			const write = (s) => {
				if (cancelled) return;
				try {
					controller.enqueue(encoder.encode(s));
				} catch {
					cancelled = true;
					abortController.abort();
				}
			};
			write(
				`lookslike ${parsed.domain}: ${rows.length} variants` +
					(from ? `, continuing from ${from}` : '') +
					`, ${provider === 'cf' ? 'Cloudflare' : 'Google'} DNS\n\n`
			);
			scanVariants(rows, {
				from,
				provider,
				limit,
				concurrency: CONCURRENCY,
				onResult: (v) => wanted(v) && write(line(v)),
				stopped: () => cancelled || streamSignal.aborted,
				signal: streamSignal
			})
				.then(({ next }) => {
					const s = summarise(rows.slice(from, next));
					const seconds = ((Date.now() - started) / 1000).toFixed(1);
					write(
						`\nchecked ${s.checked}, registered ${s.registered}, live ${s.live}, email ${s.email} (${seconds}s)\n`
					);
					if (next < rows.length) {
						write(
							`stopped at the lookup limit with ${rows.length - next} variants left. Continue:\n` +
								`  curl '${continueUrl(next)}'\n`
						);
					}
				})
				.catch((e) => {
					if (cancelled || streamSignal.aborted) return;
					console.error(
						JSON.stringify({
							level: 'error',
							event: 'lookslike_scan_error',
							format: 'text',
							message: e instanceof Error ? e.message : String(e)
						})
					);
					write('\nscan failed: an unexpected lookup error occurred.\n');
				})
				.finally(() => {
					if (!cancelled) {
						try {
							controller.close();
						} catch {}
					}
				});
		},
		cancel() {
			cancelled = true;
			abortController.abort();
		}
	});

	return new Response(stream, {
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'cache-control': 'no-store',
			'x-content-type-options': 'nosniff'
		}
	});
}
