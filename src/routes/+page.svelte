<script>
	import { page } from '$app/state';
	import ContactLinks from '#lib/components/ContactLinks.svelte';
	import LocalTime from '#lib/components/LocalTime.svelte';
	import Expertise from '#lib/components/Expertise.svelte';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Globe from '#lib/components/Globe.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { results } from '#lib/data/workHistory.js';
	import {
		SITE_URL,
		OG_IMAGE,
		NAME,
		EMAIL,
		GITHUB_URL,
		LINKEDIN_URL,
		RESUME_URL
	} from '#lib/site.js';

	let { data } = $props();
	const [firstName, lastName] = NAME.split(' ');
	let selected = $state.raw(null);
	let copy;
	$effect(() => {
		if (selected && copy.getBoundingClientRect().top < 0) {
			copy.scrollIntoView({ block: 'nearest' });
		}
	});
	let canonicalUrl = $derived(SITE_URL + page.url.pathname);
	const pageTitle = `${NAME} — Infrastructure & Security Engineer`;
	const metaDescription =
		'Philip Nordquist, infrastructure and security engineer at STIM in Sweden. Kubernetes, application security and incident response. Previously a Staff Operations Engineer at ExpressVPN.';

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
			<h1 id="name">{firstName}<br />{lastName}<span class="accent" aria-hidden="true">.</span></h1>
			<div class="copy" id="expertise-copy" bind:this={copy}>
				<div class:hidden-copy={selected !== null}>
					<p class="lead">
						I’m an <strong>infrastructure and security engineer</strong> at STIM. I automate how we build
						and run Kubernetes, advise teams on security and investigate incidents.
					</p>
					<p class="lead">
						Before that I was a <a class="inline-link" href="/about#expressvpn-operations"
							>Staff Operations Engineer at ExpressVPN</a
						>, where I shared the lead on VPN server releases and led operational planning for its
						password manager.
					</p>
				</div>
				<div class="detail" aria-live="polite" aria-atomic="true">
					{#if selected}
						<h2>{selected.title}</h2>
						<p class="lead">{selected.description}</p>
						<ul aria-label="Skills">
							{#each selected.skills as skill}<li>{skill}</li>{/each}
						</ul>
						<a class="evidence" href={selected.link.href}
							>{selected.link.label} <Icon name="arrow" size={15} /></a
						>
					{/if}
				</div>
			</div>
			<ContactLinks />
		</div>
		<Expertise bind:selected />
	</section>

	<section class="results" aria-label="Selected results at work">
		{#each results as { figure, text, href }}
			<a {href}>
				<h2>{figure}</h2>
				<p>{text}</p>
			</a>
		{/each}
	</section>

	<ProjectGallery projects={data.projects} />
</div>

<section class="background" aria-labelledby="background">
	<div class="site-container">
		<div class="statement">
			<h2 id="background">Experience</h2>
			<p>
				Over ten years in infrastructure, networking and security, from hosting support to a staff
				role at ExpressVPN. I stay hands-on from the first technical decisions to day-to-day
				operations.
			</p>
			<div class="hero-actions">
				<a href="/about" class="button">Work history <Icon name="arrow" /></a>
				<a href={RESUME_URL} class="text-link" target="_blank" rel="noopener noreferrer"
					>Résumé (PDF) <Icon name="external" size={16} /></a
				>
			</div>
		</div>
		<div class="globe"><Globe /></div>
	</div>
</section>

<style>
	.intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.04fr);
		align-items: center;
		gap: 3%;
		padding: clamp(36px, 4vw, 64px) 0 clamp(44px, 5vw, 76px);
	}
	h1 {
		font-size: clamp(42px, 8.3vw, 122px);
		letter-spacing: -0.064em;
		line-height: 0.92;
		/* Optical alignment: the P's side bearing grows with the type. */
		margin: 22px 0 30px -0.05em;
	}
	.lead {
		max-width: 26.5em;
		margin-bottom: 19px;
	}
	.copy {
		display: grid;
		scroll-margin-block: 16px;
	}
	.copy > div {
		grid-area: 1 / 1;
	}
	.detail:empty {
		pointer-events: none;
	}
	.detail .lead {
		font-size: 1rem;
		line-height: 1.5;
		margin-bottom: 12px;
	}
	.hidden-copy {
		visibility: hidden;
	}
	.copy h2 {
		font-size: clamp(21px, 1.8vw, 26px);
		margin-bottom: 9px;
		color: var(--blue);
	}
	.copy ul {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		margin-bottom: 16px;
		font: 12px/1.5 var(--mono);
		color: var(--muted);
	}
	.copy li {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.copy li::before {
		content: '';
		width: 4px;
		height: 4px;
		background: var(--blue);
		border-radius: 50%;
	}
	.copy .evidence {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 32px;
		margin-bottom: 8px;
		font-size: 15px;
		font-weight: 500;
	}
	.results {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(22px, 2.4vw, 36px);
		padding-block: 0 clamp(48px, 5.4vw, 80px);
	}
	.results a {
		padding-top: 18px;
		border-top: 2px solid var(--ink);
	}
	.results a:hover {
		border-color: var(--blue);
	}
	.results h2 {
		font-size: clamp(24px, 2.4vw, 34px);
		letter-spacing: -0.045em;
	}
	.results p {
		margin-top: 10px;
		max-width: 42ch;
		color: var(--muted);
		line-height: 1.55;
		text-wrap: pretty;
	}
	strong {
		font-weight: 550;
		color: var(--ink);
	}
	.background {
		--paper: #1a3fdc;
		--ink: #fff;
		--line: #ffffff70;
		--blue: #fff;
		background: var(--paper);
		color: var(--ink);
		overflow: clip;
	}
	.background .site-container {
		position: relative;
		padding-block: clamp(64px, 9vw, 136px);
	}
	.statement {
		position: relative;
		max-width: min(700px, 62%);
	}
	.statement h2 {
		font-size: 17px;
		letter-spacing: -0.015em;
	}
	.statement p {
		margin-block: 18px 6px;
		font-size: clamp(24px, 2.75vw, 38px);
		font-weight: 480;
		line-height: 1.24;
		letter-spacing: -0.035em;
		text-wrap: pretty;
	}
	.background .button:hover {
		color: #1a3fdc;
	}
	.globe {
		position: absolute;
		width: clamp(480px, 50vw, 680px);
		left: 66%;
		top: 50%;
		transform: translateY(-38%);
	}
	/* The band already separates the page from the footer. */
	:global(main:has(.background) + footer) {
		border-top-color: transparent;
	}
	@media (max-width: 740px) {
		.intro,
		.results {
			grid-template-columns: minmax(0, 1fr);
		}
		.intro {
			padding: 44px 0 26px;
			gap: 14px;
		}
		h1 {
			font-size: clamp(56px, 18.6vw, 118px);
			margin-block: 18px 22px;
		}
		.lead {
			margin-bottom: 12px;
		}
		/* Below the text rather than beside it. */
		.statement {
			max-width: none;
		}
		.background .site-container {
			padding-bottom: 250px;
		}
		.globe {
			width: 460px;
			left: 28%;
			top: auto;
			bottom: -250px;
			transform: none;
		}
	}
</style>
