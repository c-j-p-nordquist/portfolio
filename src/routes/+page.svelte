<script>
	import { page } from '$app/state';
	import ContactLinks from '#lib/components/ContactLinks.svelte';
	import LocalTime from '#lib/components/LocalTime.svelte';
	import Terrain from '#lib/components/Terrain.svelte';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { SITE_URL, OG_IMAGE, NAME, EMAIL, GITHUB_URL, LINKEDIN_URL } from '#lib/site.js';

	let { data } = $props();
	let canonicalUrl = $derived(SITE_URL + page.url.pathname);
	const pageTitle = `${NAME} — Infrastructure & Security Engineer`;
	const metaDescription =
		'Philip Nordquist, infrastructure and security engineer at STIM in Sweden. Previously a Staff Engineer at ExpressVPN. My work, side projects and games.';

	const personJsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: NAME,
		url: SITE_URL,
		email: EMAIL,
		jobTitle: 'DevSecOps Engineer',
		worksFor: { '@type': 'Organization', name: 'STIM' },
		address: { '@type': 'PostalAddress', addressLocality: 'Mantorp', addressCountry: 'SE' },
		sameAs: [GITHUB_URL, LINKEDIN_URL]
	});

	// Built as a full markup string so prettier-plugin-svelte doesn't parse the
	// JSON payload as JavaScript; `<\/script>` keeps the tag from ending early.
	const personJsonLdScript = `<script type="application/ld+json">${personJsonLd}<\/script>`;
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={metaDescription} />
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:site_name" content={NAME} />
	<meta property="og:locale" content="en_GB" />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={metaDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={OG_IMAGE} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={pageTitle} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={pageTitle} />
	<meta name="twitter:description" content={metaDescription} />
	<meta name="twitter:image" content={OG_IMAGE} />
	{@html personJsonLdScript}
</svelte:head>

<div class="site-container">
	<section class="intro" aria-labelledby="name">
		<div>
			<LocalTime />
			<h1 id="name">{NAME}<span class="accent" aria-hidden="true">.</span></h1>
			<p class="lead">
				I’m an <strong>infrastructure and security engineer</strong> at STIM. Previously, I was a
				<a class="inline-link" href="/about#expressvpn-operations">Staff Engineer at ExpressVPN</a>.
				I like taking an open-ended problem and building a system that’s reliable, secure and easy
				to run.
			</p>
			<p class="lead">Outside work, I build tools and the occasional game.</p>
			<ContactLinks />
		</div>
		<Terrain />
	</section>

	<ProjectGallery projects={data.projects} />

	<section class="background" aria-labelledby="background">
		<h2 id="background">About me</h2>
		<div>
			<p class="lead">
				I started out in technical support. Years later, at ExpressVPN, I found myself writing
				software for the service desk. It meant the team could fix common streaming issues as soon
				as customers reported them, without waiting for an engineer.
			</p>
			<a href="/about" class="text-link">More about my work <Icon name="arrow" /></a>
		</div>
	</section>
</div>

<style>
	.intro {
		display: grid;
		grid-template-columns: 1.08fr 1fr;
		align-items: center;
		gap: 2%;
		padding: clamp(44px, 4vw, 60px) 0;
	}
	h1 {
		font-size: clamp(42px, 5.78vw, 79px);
		letter-spacing: -0.056em;
		margin-block: 18px 22px;
	}
	.lead {
		max-width: 26.5em;
		margin-bottom: 19px;
	}
	strong {
		font-weight: 550;
		color: var(--ink);
	}
	.background {
		display: grid;
		grid-template-columns: 1fr 2fr;
		border-top: 1px solid var(--line);
		padding-block: clamp(40px, 6vw, 80px);
		gap: 20px;
	}
	.background .lead {
		max-width: 58ch;
	}
	@media (max-width: 960px) {
		.intro {
			grid-template-columns: 1.13fr 1fr;
		}
		h1 {
			font-size: 5.5vw;
		}
	}
	@media (max-width: 740px) {
		.intro,
		.background {
			grid-template-columns: 1fr;
		}
		.intro {
			padding: 44px 0 26px;
			gap: 14px;
		}
		h1 {
			font-size: clamp(35px, 10.75vw, 60px);
			margin-block: 16px;
		}
		.lead {
			margin-bottom: 12px;
		}
	}
</style>
