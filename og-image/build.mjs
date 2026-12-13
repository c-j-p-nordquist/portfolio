// Regenerates the Open Graph image and HTML-drawn project covers in static/images/
// using locally installed Chrome's headless screenshot mode and cwebp for WebP
// covers. No extra npm dependencies.
//
// Usage: node og-image/build.mjs

import { execFileSync } from 'node:child_process';
import { existsSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const IMAGES = [
	// Keep the social preview card as PNG for universal crawler compatibility.
	{ source: 'og-philip.html', output: 'og-philip.png', size: '1200,630' },
	// Project covers are rendered at 2x (1600x1112) and encoded as WebP.
	{
		source: 'covers/brokerage-mcp.html',
		output: 'projects/brokerage-mcp/cover.webp',
		size: '800,556',
		scale: 2,
		webpQuality: 90
	},
	{
		source: 'covers/gitops-bootstrap.html',
		output: 'projects/gitops-bootstrap/cover.webp',
		size: '800,556',
		scale: 2,
		webpQuality: 90
	},
	{
		source: 'covers/trading-copilot.html',
		output: 'projects/trading-copilot/cover.webp',
		size: '800,556',
		scale: 2,
		webpQuality: 90
	},
	{
		source: 'covers/beam.html',
		output: 'projects/beam/cover.webp',
		size: '800,556',
		scale: 2,
		webpQuality: 86
	}
];

const CHROME_CANDIDATES = [
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/Applications/Chromium.app/Contents/MacOS/Chromium',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium-browser',
	'/usr/bin/chromium'
];

const CWEBP_CANDIDATES = [
	'/opt/homebrew/bin/cwebp',
	'/usr/local/bin/cwebp',
	'/usr/bin/cwebp',
	'cwebp'
];

const chrome = CHROME_CANDIDATES.find((p) => existsSync(p));

if (!chrome) {
	console.error('Could not find a Chrome/Chromium binary in the usual locations.');
	console.error('Install Google Chrome, or edit CHROME_CANDIDATES in og-image/build.mjs.');
	process.exit(1);
}

function findCwebp() {
	for (const candidate of CWEBP_CANDIDATES) {
		if (candidate.includes('/') && existsSync(candidate)) return candidate;
		if (!candidate.includes('/')) {
			try {
				execFileSync(candidate, ['-version'], { stdio: 'ignore' });
				return candidate;
			} catch {
				// Not on PATH.
			}
		}
	}
	return null;
}

// Pass one or more template names to rebuild just those images.
const requested = process.argv.slice(2);
const images = requested.length
	? IMAGES.filter((image) => requested.includes(image.source))
	: IMAGES;
if (!images.length) throw new Error('No matching image templates');
const needsWebp = images.some((img) => img.output.endsWith('.webp'));
const cwebp = needsWebp ? findCwebp() : null;

if (needsWebp && !cwebp) {
	console.error('Could not find cwebp (install libwebp, e.g. `brew install webp`).');
	process.exit(1);
}

for (const { source, output, size, scale = 1, webpQuality = 88 } of images) {
	const sourcePath = path.join(__dirname, source);
	const outputPath = path.join(__dirname, '..', 'static', 'images', output);
	const isWebp = output.endsWith('.webp');
	const screenshotPath = isWebp
		? path.join(tmpdir(), `og-build-${path.basename(source, '.html')}-${process.pid}.png`)
		: outputPath;

	try {
		execFileSync(
			chrome,
			[
				'--headless=new',
				'--disable-gpu',
				// The offline social template imports the same wireframe module as the home page.
				...(source === 'og-philip.html' ? ['--allow-file-access-from-files'] : []),
				`--window-size=${size}`,
				`--force-device-scale-factor=${scale}`,
				'--hide-scrollbars',
				'--virtual-time-budget=4000',
				`--screenshot=${screenshotPath}`,
				`file://${sourcePath}`
			],
			{ stdio: 'inherit' }
		);

		if (isWebp) {
			execFileSync(
				cwebp,
				[
					'-quiet',
					'-q',
					String(webpQuality),
					'-m',
					'6',
					'-sharp_yuv',
					screenshotPath,
					'-o',
					outputPath
				],
				{ stdio: 'inherit' }
			);
		}
	} finally {
		if (isWebp && existsSync(screenshotPath)) {
			unlinkSync(screenshotPath);
		}
	}

	console.log(`OG image built: ${path.relative(process.cwd(), outputPath)}`);
}
