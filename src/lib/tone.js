// A project's `tone` is the colour at the edge of its cover. Panels painted in it need
// light or dark text depending on how bright it is.
export function toneClass(tone) {
	if (!tone) return '';
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(tone.slice(i, i + 2), 16));
	return (r * 299 + g * 587 + b * 114) / 1000 < 128 ? 'toned toned-dark' : 'toned toned-light';
}
