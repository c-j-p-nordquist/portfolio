// DNS-over-HTTPS lookups for lookalike variants. Works in the browser, Node and Workers;
// callers may pass their own fetch (the endpoint uses that to count subrequests).

const RESOLVERS = {
	cf: (n, t) => `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(n)}&type=${t}`,
	google: (n, t) => `https://dns.google/resolve?name=${encodeURIComponent(n)}&type=${t}`
};

export const PER_VARIANT = 3; // NS, then A and MX when the name is registered.

const otherProvider = (p) => (p === 'cf' ? 'google' : 'cf');

export function createResolverState(provider = 'cf') {
	return {
		primary: provider === 'google' ? 'google' : 'cf',
		failedOver: false
	};
}

function createQuerySignal(timeoutMs, externalSignal) {
	const ctl = new AbortController();
	const timer = setTimeout(
		() => ctl.abort(new DOMException('DNS lookup timed out', 'TimeoutError')),
		timeoutMs
	);

	if (!externalSignal) {
		return { signal: ctl.signal, cleanup: () => clearTimeout(timer) };
	}
	if (typeof AbortSignal.any === 'function') {
		return {
			signal: AbortSignal.any([externalSignal, ctl.signal]),
			cleanup: () => clearTimeout(timer)
		};
	}
	if (externalSignal.aborted) {
		clearTimeout(timer);
		ctl.abort(externalSignal.reason);
		return { signal: ctl.signal, cleanup: () => {} };
	}
	const onAbort = () => ctl.abort(externalSignal.reason);
	externalSignal.addEventListener('abort', onAbort, { once: true });
	return {
		signal: ctl.signal,
		cleanup: () => {
			clearTimeout(timer);
			externalSignal.removeEventListener('abort', onAbort);
		}
	};
}

async function queryOnce(provider, name, type, fetchFn, externalSignal) {
	if (externalSignal?.aborted) {
		throw externalSignal.reason || new DOMException('Aborted', 'AbortError');
	}
	const { signal, cleanup } = createQuerySignal(7000, externalSignal);
	try {
		const res = await fetchFn(RESOLVERS[provider](name, type), {
			headers: { accept: 'application/dns-json' },
			signal
		});
		if (!res.ok) throw new Error('HTTP ' + res.status);
		return await res.json();
	} finally {
		cleanup();
	}
}

/**
 * One DNS question; falls back to the other resolver if the chosen one fails.
 * When `options.state` is provided, a successful failover flips the scan onto the
 * secondary resolver so a degraded primary does not double subrequests on every query.
 */
export async function query(provider, name, type, fetchFn = fetch, options = {}) {
	const { signal, state } = options;
	const active = state
		? state.failedOver
			? otherProvider(state.primary)
			: state.primary
		: provider;
	try {
		return await queryOnce(active, name, type, fetchFn, signal);
	} catch (err) {
		if (signal?.aborted || err?.code === 'LOOKUP_LIMIT') throw err;
		if (state) {
			if (state.failedOver) throw err;
			const fallback = otherProvider(state.primary);
			const res = await queryOnce(fallback, name, type, fetchFn, signal);
			state.failedOver = true;
			return res;
		}
		return await queryOnce(otherProvider(provider), name, type, fetchFn, signal);
	}
}

function classify(ns) {
	if (ns.Status === 3) return 'available';
	if (ns.Status === 0 && (ns.Answer || []).some((r) => r.type === 2)) return 'registered';
	if (ns.Status === 2) return 'broken';
	return 'unknown';
}

/** Fills in status, A and MX records on a variant. One query if unregistered, three if not. */
export async function check(provider, v, fetchFn = fetch, options = {}) {
	const { signal } = options;
	try {
		v.status = classify(await query(provider, v.ascii, 'NS', fetchFn, options));
		if (v.status === 'registered' && !signal?.aborted) {
			const [aRes, mxRes] = await Promise.allSettled([
				query(provider, v.ascii, 'A', fetchFn, options),
				query(provider, v.ascii, 'MX', fetchFn, options)
			]);
			if (aRes.status === 'fulfilled') {
				v.a = (aRes.value.Answer || []).filter((r) => r.type === 1).map((r) => r.data);
			}
			if (mxRes.status === 'fulfilled') {
				v.mx = (mxRes.value.Answer || [])
					.filter((r) => r.type === 15)
					.map((r) => String(r.data).split(/\s+/).pop().replace(/\.$/, ''))
					.filter(Boolean);
			}
		}
	} catch {
		if (!signal?.aborted && v.status === 'pending') v.status = 'unknown';
	}
}

/**
 * Checks rows[from..] concurrently until done, stopped/aborted, or the hard lookup limit
 * is reached. Enforces `used < limit` inside every fetch so fallback retries can never
 * exceed the Cloudflare Workers subrequest budget.
 */
export async function scanVariants(
	rows,
	{
		from = 0,
		provider = 'cf',
		limit = Infinity,
		concurrency = 6,
		onResult = () => {},
		stopped = () => false,
		signal,
		fetchFn = fetch
	} = {}
) {
	let next = from;
	let used = 0;
	let reserved = 0;
	const state = createResolverState(provider);

	const worker = async () => {
		while (
			!stopped() &&
			!signal?.aborted &&
			next < rows.length &&
			used + reserved + PER_VARIANT <= limit
		) {
			const v = rows[next++];
			let held = PER_VARIANT;
			reserved += held;
			const counted = (input, init) => {
				if (used >= limit) {
					const err = new Error('Lookup limit reached');
					err.code = 'LOOKUP_LIMIT';
					return Promise.reject(err);
				}
				used++;
				if (held > 0) {
					held--;
					reserved--;
				}
				return fetchFn(input, init);
			};
			await check(provider, v, counted, { signal, state });
			reserved -= held;
			if (!stopped() && !signal?.aborted) onResult(v);
		}
	};
	await Promise.all(Array.from({ length: concurrency }, worker));

	return { next, used, failedOver: state.failedOver };
}

export function level(v) {
	if (v.status !== 'registered') return v.status;
	return v.mx.length ? 'mail' : v.a.length ? 'web' : 'parked';
}

export const LEVEL_TEXT = {
	mail: 'Email ready',
	web: 'Live',
	parked: 'Registered',
	broken: 'Registered, DNS failing',
	unknown: 'Unclear',
	available: 'Unregistered',
	pending: 'Waiting'
};

export const LEVEL_ORDER = ['mail', 'web', 'parked', 'broken', 'unknown', 'pending', 'available'];

/** Whether a finished variant belongs in the default (taken or unclear) result list. */
export const isFinding = (v) => ['registered', 'broken', 'unknown'].includes(v.status);

export function toCsv(rows) {
	const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
	return ['domain,punycode,technique,status,ip,mail_server']
		.concat(
			rows.map((v) =>
				[v.domain, v.ascii, v.technique, LEVEL_TEXT[level(v)], v.a.join(' '), v.mx.join(' ')]
					.map(q)
					.join(',')
			)
		)
		.join('\n');
}
