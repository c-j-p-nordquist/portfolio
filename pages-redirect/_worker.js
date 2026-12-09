// The only thing the Cloudflare Pages project "portfolio" deploys now (build command
// `exit 0`, output directory `pages-redirect`). philip.nordquist.me has its DNS in
// Route 53, so it can't point at the Worker; this keeps its links working by sending
// every request to the same path and query on philipnordquist.com.
const TARGET = 'https://philipnordquist.com';

export default {
	fetch(request) {
		const { pathname, search } = new URL(request.url);
		const location = `${TARGET}${pathname}${search}`;
		const body = request.method === 'HEAD' ? null : `Moved permanently to ${location}\n`;
		// A short body too, since curl doesn't follow redirects without -L.
		return new Response(body, {
			status: 301,
			headers: {
				location,
				'content-type': 'text/plain; charset=utf-8',
				'cache-control': 'public, max-age=86400',
				'x-content-type-options': 'nosniff'
			}
		});
	}
};
