import { SITE_URL } from '#lib/site.js';
import { getProjects } from '#lib/server/projects.js';
import { isTerminal, resumeText } from '#lib/server/resume.js';

const CANONICAL_HOST = new URL(SITE_URL).host;

const SECURITY_HEADERS = {
	'strict-transport-security': 'max-age=31536000; includeSubDomains',
	'x-content-type-options': 'nosniff',
	'referrer-policy': 'strict-origin-when-cross-origin',
	'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
	'cross-origin-opener-policy': 'same-origin'
};

function applyHeaders(response, extra = {}) {
	const apply = (headers) => {
		for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
			headers.set(name, value);
		}
		for (const [name, value] of Object.entries(extra)) {
			if (!headers.has(name)) headers.set(name, value);
		}
	};

	try {
		apply(response.headers);
		return response;
	} catch {
		const headers = new Headers(response.headers);
		apply(headers);
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers
		});
	}
}

// www.philipnordquist.com is attached to the Worker too, so send it to the bare domain.
// A plain Response, because SvelteKit's redirect() refuses other hosts.
export async function handle({ event, resolve }) {
	if (event.url.host === `www.${CANONICAL_HOST}`) {
		const location = `${SITE_URL}${event.url.pathname}${event.url.search}`;
		return applyHeaders(new Response(null, { status: 301, headers: { location } }));
	}

	const isHome = event.url.pathname === '/' && event.request.method === 'GET';
	if (isHome && isTerminal(event.request.headers)) {
		return applyHeaders(
			new Response(resumeText(getProjects()), {
				headers: {
					'content-type': 'text/plain; charset=utf-8',
					'cache-control': 'no-store',
					vary: 'user-agent, accept'
				}
			})
		);
	}

	const response = await resolve(event);
	const isCacheableHtml =
		(event.request.method === 'GET' || event.request.method === 'HEAD') &&
		response.status === 200 &&
		(response.headers.get('content-type') || '').includes('text/html') &&
		!event.url.pathname.startsWith('/lookslike');

	const result = applyHeaders(
		response,
		isCacheableHtml
			? { 'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' }
			: {}
	);
	// Terminals get a different answer at this address.
	if (isHome) result.headers.append('vary', 'user-agent');
	return result;
}

export function handleError({ kind, error, event }) {
	const status =
		kind === 'unknown'
			? 500
			: typeof error === 'object' && error !== null && 'status' in error
				? error.status
				: 500;
	if (kind !== 'unknown' && status < 500) return;

	const path = event.url.pathname.startsWith('/lookslike') ? '/lookslike' : event.url.pathname;
	const detail =
		error instanceof Error
			? error.message
			: typeof error === 'object' && error !== null && 'message' in error
				? String(error.message)
				: String(error);

	console.error(
		JSON.stringify({
			level: 'error',
			event: 'sveltekit_handle_error',
			kind,
			status,
			method: event.request.method,
			path,
			message: detail
		})
	);
}
