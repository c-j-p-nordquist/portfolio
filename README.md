# Philip Nordquist: projects and profile

Source for [philipnordquist.com](https://philipnordquist.com), a personal site whose main content is
finished side projects, each with a short write-up. A condensed resume lives at `/about`, and a
hosted lookalike-domain scanner lives at `/lookslike`.

## The one rule

Only finished projects get published. A project is ready when it can honestly fill the write-up
template below: what it is, why it exists, a picture, and a way to try it or read the code. If a
project is too big for that, publish a finished slice of it instead of waiting for the whole thing.

## Adding a project

Create `src/content/projects/<slug>/+page.md`:

```md
---
title: 'Project name'
order: 1 # optional; curated display order (ties break by date descending)
date: '2026-09-23' # the day it shipped
summary: 'One or two sentences. Shown in meta descriptions and as a fallback lead.'
kind: 'Short label' # optional, shown above the title
pitch: 'Slightly longer framing shown on the home band.' # optional
hasDemo: true # optional; surfaces an interactive preview cue on / and #demo jump link
stats: # optional; up to three callout figures on the write-up header
  - value: '12'
    label: 'workflow tools'
tags:
  - TypeScript
cover: '/images/projects/<slug>/cover.webp' # optional, 16:11 works best (1600x1112 WebP)
coverAlt: 'What the cover shows'
homeCover: '/images/projects/<slug>/reveal.webp' # optional alternate cover for the home band
homeCoverAlt: 'What the home band cover shows'
liveUrl: 'https://…' # optional
repoUrl: 'https://github.com/…' # optional
published: true # anything else keeps it hidden and 404s the page
---

Why you built it, then a few short sections: how it works, what's in it, what you learned.
Aim for 150 to 400 words and one or two images.
```

Put images in `static/images/projects/<slug>/` (prefer `.webp` for covers and inline screenshots).
Projects without a `cover` get a typographic placeholder card. The home page, `/projects/<slug>` and
`sitemap.xml` pick the file up with no other changes.

## Stack

- [SvelteKit 3](https://svelte.dev/docs/kit) with `adapter-cloudflare`, served by a Cloudflare Worker
- [mdsvex](https://mdsvex.pngwn.io/) for Markdown project pages, laid out by
  `src/routes/projects/project.svelte`
- [Shiki](https://shiki.style/) for code blocks
- Hand-written CSS in `src/app.css`: a restrained gallery frame (`#ffffff` / `#141414` / `#1f3bd6`
  in light mode, `#141414` / `#f2f2f2` / `#9db0ff` in dark mode, `Schibsted Grotesk`) hosting
  per-project **Worlds** (`.world-<slug>`), each overriding the frame palette and typography tokens
  for its home band and full write-up, with Tailwind still available for utilities

## Structure

```
_headers                  # Root Cloudflare static asset security & caching headers (not in static/)
src/
├── content/projects/     # One directory per finished project (+page.md)
├── lib/
│   ├── components/       # Nav, Footer, and per-project interactive demos
│   ├── lookalike/        # Variant generation and DNS lookups shared by page and endpoint
│   ├── data/             # workHistory.js: profile, roles, skills, education for /about
│   ├── server/           # Server-only project frontmatter & image-dimension loader
│   └── site.js           # URL, name, email, social links, company footer details
└── routes/
    ├── +page.svelte      # Intro, project index, per-world bands, tools, experience
    ├── projects/         # [slug] pages and the mdsvex layout
    ├── about/            # Resume-style profile
    ├── lookslike/        # Lookalike domain scanner: page for browsers, text/JSON for curl
    ├── philip/, posts/   # Redirects from old URLs
    └── sitemap.xml/
og-image/                 # HTML sources and build script for the social PNG and WebP project covers
resume/                   # Resume PDF import script
tests/                    # Zero-dependency Node test suite (npm test)
```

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
