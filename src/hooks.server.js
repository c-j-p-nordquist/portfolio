import { SITE_URL } from '#lib/site.js';

const CANONICAL_HOST = new URL(SITE_URL).host;

// www.philipnordquist.com is attached to the Worker too, so send it to the bare domain.
// A plain Response, because SvelteKit's redirect() refuses other hosts.
export async function handle({ event, resolve }) {
	if (event.url.host === `www.${CANONICAL_HOST}`) {
		const location = `${SITE_URL}${event.url.pathname}${event.url.search}`;
		return new Response(null, { status: 301, headers: { location } });
	}
	return resolve(event);
}
