# Philip Nordquist: projects and profile

Source for [philipnordquist.com](https://philipnordquist.com). The homepage presents finished
side projects as a gallery or compact list (`/?view=list#projects`). The profile and résumé are at
`/about` and the lookalike domain scanner is at `/lookslike`.

## The one rule

Only finished projects get published. Explain what you made and why, show a picture, and give
people a way to try the project or read the code. If a project is too big for that, publish a
finished slice of it. For private work, explain the constraint and show how it works.

## Adding a project

Create `src/content/projects/<slug>/+page.md`:

```md
---
title: 'Project name'
order: 1 # optional; curated display order (ties break by date descending)
date: '2026-09-23' # the day it shipped
summary: 'One or two sentences for the article lead and meta description.'
kind: 'Short label' # optional, shown above the title
pitch: 'A short description for the gallery and list views.' # optional
hasDemo: true # optional; adds a link to #demo in both views and the article
tags:
  - TypeScript
tone: '#071530' # optional; the colour at the edge of the cover, fills the panel behind it
cover: '/images/projects/<slug>/cover.webp' # optional, 800:556 works best (1600x1112 WebP)
coverAlt: 'What the cover shows'
homeCover: '/images/projects/<slug>/reveal.webp' # optional alternate cover for the gallery
homeCoverAlt: 'What the gallery cover shows'
liveUrl: 'https://…' # optional
repoUrl: 'https://github.com/…' # optional
published: true # anything else keeps it hidden and 404s the page
---

Why you built it, then a few short sections: how it works, what's in it, what you learned.
Aim for 150 to 400 words and one or two images.
```

Put images in `static/images/projects/<slug>/` (prefer `.webp` for covers and inline screenshots).
Projects without a `cover` get a typographic placeholder card. Every fifth card in the gallery is a
wide panel painted in the project's `tone`, which also colours the top of its article. Use a six-digit
hex value; the text colour is picked to suit it. The home page, `/projects/<slug>` and
`sitemap.xml` pick the file up with no other changes.

## Stack

- [SvelteKit 3](https://svelte.dev/docs/kit) with `adapter-cloudflare`, served by a Cloudflare Worker
- [mdsvex](https://mdsvex.pngwn.io/) for Markdown project pages, laid out by
  `src/routes/projects/project.svelte`
- [Shiki](https://shiki.style/) for code blocks
- Shared theme and typography in `src/app.css`, scoped component CSS and Tailwind utilities
- Self-hosted Geist and Geist Mono via Fontsource
- Lit wireframe globes drawn on canvas in `src/lib/venn.js`: the interactive Venn diagram, the home
  page's closing band and the social image. They move with the pointer and scroll, draw nothing when
  idle and stay still under `prefers-reduced-motion`

## Structure

```
_headers                  # Root Cloudflare static asset security & caching headers (not in static/)
src/
├── content/projects/     # One directory per finished project (+page.md)
├── lib/
│   ├── components/cards/ # Gallery cards that work in place: Lookslike, Ink Magic, GitOps
│   ├── components/       # Nav, Footer, globes, career bar and per-project interactive demos
│   ├── lookalike/        # Variant generation and DNS lookups shared by page and endpoint
│   ├── data/             # Work history and results, diagram text, stroke data
│   ├── server/           # Project loader, plain-text résumé, data centre names
│   └── site.js           # URL, name, email, social links, company footer details
└── routes/
    ├── +page.svelte      # Intro, grid/list project gallery, biography
    ├── projects/         # [slug] pages and the mdsvex layout
    ├── about/            # Resume-style profile
    ├── connection/       # How a request reached the site, for the footer. Stores nothing
    ├── lookslike/        # Lookalike domain scanner: page for browsers, text/JSON for curl
    ├── philip/, posts/   # Redirects from old URLs
    └── sitemap.xml/
og-image/                 # HTML sources and build script for the social PNG and WebP project covers
resume/                   # Resume PDF import script
tests/                    # Zero-dependency Node test suite (npm test)
```

## From a terminal

`curl philipnordquist.com` returns the résumé as plain text, built from the same data as `/about`.
`src/hooks.server.js` picks it by user agent, because link-preview bots don't ask for HTML either.

## Copy

Work claims on the site should match the résumé. The diagram and the results on the home page each
link to the role or project that backs them up, and the tests check that those links exist.

## Getting started

```
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Resume, OG image and generated covers

The resume PDF is maintained in the sibling `cv` project and imported unchanged:

```
npm run resume:sync                        # ../cv/dist/base.pdf -> static/files/pn_resume_26.pdf
npm run resume:sync -- /path/to/base.pdf   # explicit source
```

Update `src/lib/data/workHistory.js` separately when the resume content changes.

The social preview image (`static/images/og-philip.png`, kept as `1200×630` PNG for universal social
crawler support) and HTML-drawn project covers (`static/images/projects/<slug>/cover.webp`, rendered
at `2x` `1600×1112` and encoded via `cwebp`) are regenerated with local headless Chrome:

```
npm run og-image:build
npm run og-image:build -- og-philip.html covers/beam.html   # selected templates only
```

Requires Google Chrome/Chromium and `cwebp` (`brew install webp` on macOS). Add a cover to the
`IMAGES` list in `og-image/build.mjs` to render it from `og-image/covers/`.

## Deployment

Runs as a Cloudflare Worker (`wrangler.jsonc`). Workers Builds runs `npm run build` and
`npx wrangler deploy` on every push to `main`. Static security and caching headers live in the root
`_headers` file (which `@sveltejs/adapter-cloudflare` merges into the build output — do not move it
into `static/`).

`philipnordquist.com` and `www.philipnordquist.com` are the Worker's custom domains, and `www`
currently redirects to the bare domain in `src/hooks.server.js`. Because prerendered pages bypass
`hooks.server.js`, configure a Cloudflare Redirect Rule (`www.philipnordquist.com/*` →
`https://philipnordquist.com/$1`, 301) in the zone dashboard **before** enabling `prerender = true`
on static routes.

The old address, `philip.nordquist.me`, has its DNS in Route 53 and can't point at a
Worker. It stays on the Cloudflare Pages project `portfolio`, which now only deploys
`pages-redirect/_worker.js`: a 301 to the same path on `philipnordquist.com`.

Cloudflare Web Analytics is wired into `src/app.html`.
Contract work is invoiced through CJP IT Consulting AB, which appears only in the footer.

## License

Copyright © 2026 Philip Nordquist. All Rights Reserved.

This project and its contents are proprietary and confidential. Unauthorized copying, transfer, or
reproduction of the contents of this project, via any medium, is strictly prohibited.
