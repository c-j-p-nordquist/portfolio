// How this request reached the site, for the line in the footer. Nothing is stored, and
// the visitor's address and location are deliberately left out.
import { json } from '@sveltejs/kit';
import { cityOf } from '#lib/server/colos.js';

export function GET({ request }) {
	const { colo, httpProtocol, tlsVersion, clientTcpRtt, clientQuicRtt } = request.cf ?? {};
	return json(
		{
			city: colo ? cityOf(colo) : null,
			http: httpProtocol || null,
			tls: tlsVersion?.replace('TLSv', 'TLS ') || null,
			rtt: clientQuicRtt || clientTcpRtt || null
		},
		{ headers: { 'cache-control': 'no-store' } }
	);
}
