// Picks a few convincing lookalikes of a domain and marks what differs. No lookups.
import { generate } from './variants.js';

const CYRILLIC = /[\u0400-\u04ff]/;
const PICKS = [
	['homoglyph', () => true],
	['idn', (domain) => CYRILLIC.test(domain)],
	['transposition', () => true],
	['keyword', () => true],
	['tld', () => true],
	['omission', () => true]
];

/** Splits a variant into the text around the part that differs from the original. */
export function difference(original, variant) {
	const [a, b] = [[...original], [...variant]];
	let start = 0;
	while (start < a.length && start < b.length && a[start] === b[start]) start++;
	let end = 0;
	while (
		end < a.length - start &&
		end < b.length - start &&
		a[a.length - 1 - end] === b[b.length - 1 - end]
	)
		end++;
	return {
		before: b.slice(0, start).join(''),
		changed: b.slice(start, b.length - end).join(''),
		after: b.slice(b.length - end).join('')
	};
}

export function showcase(parsed, count = 4) {
	const found = [];
	for (const [technique, matches] of PICKS) {
		if (found.length === count) break;
		const match = generate(parsed, new Set([technique])).find(({ domain }) => matches(domain));
		if (match) found.push(difference(parsed.domain, match.domain));
	}
	return found;
}
