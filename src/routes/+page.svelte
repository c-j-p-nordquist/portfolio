<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { workHistory } from '#lib/data/workHistory.js';
	import { SITE_URL, OG_IMAGE, NAME, EMAIL, GITHUB_URL } from '#lib/site.js';

	let { data } = $props();

	let canonicalUrl = $derived(SITE_URL + page.url.pathname);
	const featuredRoles = workHistory.slice(0, 4);

	const formatMonth = (date) =>
		new Date(date).toLocaleDateString('en-GB', { year: 'numeric', month: 'long' });

	// Small utilities hosted on this site. Each also answers plain text to curl.
	// `sample` is real output, trimmed to its first and last line.
	const tools = [
		{
			name: 'Lookslike',
			path: '/lookslike',
			summary:
				'Checks which typo and lookalike versions of a domain are already registered, and which of those are configured to receive mail (and replies). Run it in the browser or from a terminal with curl.',
			action: 'Try it on your domain',
			// Decoration only: the kind of lookalikes the tool hunts for.
			real: 'nordquist.me',
			variants: [
				'nordqu1st.me',
				'n0rdquist.me',
				'nordquist.me',
				'nordquíst.me',
				'nordquist.rne',
				'norqduist.me',
				'nordquist.co',
				'nοrdquist.me'
			],
			command: 'curl philipnordquist.com/lookslike/nordquist.me',
			sample: [
				'lookslike nordquist.me: 250 variants, Cloudflare DNS',
				'…',
				'checked 22, registered 12, live 11, email 9 (0.6s)'
			]
		}
	];

	// Curated bands split around Lookslike (#tools) and the secondary divider.
	// Falls back cleanly to positional slices if frontmatter `order` is absent.
	let hasExplicitOrder = $derived(data.projects.some((p) => typeof p.order === 'number'));
	let leadBeforeTool = $derived(
		hasExplicitOrder
			? data.projects.filter((p) => (p.order ?? 999) <= 2)
			: data.projects.slice(0, 2)
	);
	let leadAfterTool = $derived(
		hasExplicitOrder
			? data.projects.filter((p) => (p.order ?? 999) > 2 && (p.order ?? 999) <= 3)
			: data.projects.slice(2, 3)
	);
	let secondaryProjects = $derived(
		hasExplicitOrder ? data.projects.filter((p) => (p.order ?? 999) > 3) : data.projects.slice(3)
	);

	let jumpItems = $derived([
		...leadBeforeTool.map((p) => ({
			id: `project-${p.slug}`,
			href: `#project-${p.slug}`,
			label: p.title,
			slug: p.slug
		})),
		{
			id: 'tools',
			href: '#tools',
			label: 'Lookslike',
			slug: 'lookslike'
		},
		...leadAfterTool.map((p) => ({
			id: `project-${p.slug}`,
			href: `#project-${p.slug}`,
			label: p.title,
			slug: p.slug
		})),
		...secondaryProjects.map((p) => ({
			id: `project-${p.slug}`,
			href: `#project-${p.slug}`,
			label: p.title,
			slug: p.slug
		}))
	]);

	let heroEl = $state(null);
	let stickyListEl = $state(null);
	let showStickyNav = $state(false);
	let activeBandId = $state('');

	onMount(() => {
		if (typeof IntersectionObserver === 'undefined') return;

		const heroObserver = new IntersectionObserver(
			([entry]) => {
				showStickyNav = !entry.isIntersecting && entry.boundingClientRect.top < 0;
			},
			{ threshold: 0 }
		);
		if (heroEl) heroObserver.observe(heroEl);

		const ratios = new Map();
		const bandIds = jumpItems.map((item) => item.id);
		const bandObserver = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
				}
				let bestId = '';
				let bestRatio = 0;
				for (const id of bandIds) {
					const ratio = ratios.get(id) ?? 0;
					if (ratio > bestRatio) {
						bestRatio = ratio;
						bestId = id;
					}
				}
				if (bestId) activeBandId = bestId;
			},
			{
				rootMargin: '-64px 0px -25% 0px',
				threshold: [0, 0.15, 0.35, 0.6, 0.85]
			}
		);

		for (const id of bandIds) {
			const el = document.getElementById(id);
			if (el) bandObserver.observe(el);
		}

		return () => {
			heroObserver.disconnect();
			bandObserver.disconnect();
		};
	});

	$effect(() => {
		if (!showStickyNav || !activeBandId || !stickyListEl) return;
		const activeLink = stickyListEl.querySelector(`a[data-jump-id="${activeBandId}"]`);
		if (!activeLink) return;
		const listRect = stickyListEl.getBoundingClientRect();
		const linkRect = activeLink.getBoundingClientRect();
		if (linkRect.left < listRect.left + 12 || linkRect.right > listRect.right - 12) {
			const targetLeft =
				activeLink.offsetLeft - stickyListEl.clientWidth / 2 + activeLink.offsetWidth / 2;
			const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			stickyListEl.scrollTo({
				left: Math.max(0, targetLeft),
				behavior: reducedMotion ? 'auto' : 'smooth'
			});
		}
	});

	const pageTitle = `${NAME} — Platform & Security Engineer`;
	const metaDescription =
		'Philip Nordquist, platform and security engineer in Sweden. Kubernetes platforms, security utilities, human-in-the-loop AI tools, and selected builds.';

	const personJsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: NAME,
		url: SITE_URL,
		email: EMAIL,
		jobTitle: 'Platform & security engineer',
		address: { '@type': 'PostalAddress', addressLocality: 'Mantorp', addressCountry: 'SE' },
		sameAs: [GITHUB_URL, 'https://linkedin.com/in/philip-nordquist-269949a0']
	});

	// Built as a full markup string so prettier-plugin-svelte doesn't parse the
	// JSON payload as JavaScript; `<\/script>` keeps the tag from ending early.
	const personJsonLdScript = `<script type="application/ld+json">${personJsonLd}<\/script>`;

	function liveActionLabel(project) {
		return project.kind?.toLowerCase().includes('game') ? 'Play in browser' : 'Open app';
	}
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

<nav
	class="sticky-jump-bar"
	class:visible={showStickyNav}
	aria-label="Jump to project band"
	aria-hidden={!showStickyNav}
>
	<div class="site-container sticky-jump-inner">
		<div class="sticky-jump-list" bind:this={stickyListEl}>
			{#each jumpItems as item}
				<a
					class="sticky-jump-link"
					href={item.href}
					data-jump-id={item.id}
					aria-current={activeBandId === item.id ? 'location' : undefined}
					tabindex={showStickyNav ? undefined : -1}
				>
					<span class="world-dot swatch-{item.slug}" aria-hidden="true"></span>
					<span>{item.label}</span>
				</a>
			{/each}
		</div>
		<a
			class="sticky-top-link"
			href="#main-content"
			aria-label="Back to top"
			tabindex={showStickyNav ? undefined : -1}
		>
			<span aria-hidden="true">↑</span> Top
		</a>
	</div>
</nav>

<section class="site-container home-intro" bind:this={heroEl}>
	<h1 class="sr-only">{NAME}</h1>
	<p class="home-lead">
		Platform and security engineer in Sweden. I build and harden Kubernetes platforms at STIM;
		previously Staff Operations Engineer at ExpressVPN (3,000+ servers, anti-censorship). Outside
		work I ship security utilities, human-in-the-loop AI tools, and the occasional game.
	</p>
	<p class="home-actions">
		<a href="/about">About &amp; resume <span aria-hidden="true">→</span></a>
		<span aria-hidden="true">·</span>
		<a href="/lookslike">Lookslike DNS scanner</a>
		<span aria-hidden="true">·</span>
		<a href="mailto:{EMAIL}">Get in touch</a>
	</p>
	<nav class="project-index" aria-label="Jump to project">
		<span class="project-index-label" aria-hidden="true">Jump to</span>
		<div class="project-index-pills">
			{#each jumpItems as item}
				<a class="index-pill" href={item.href}>
					<span class="world-dot swatch-{item.slug}" aria-hidden="true"></span>
					<span>{item.label}</span>
				</a>
			{/each}
		</div>
	</nav>
</section>

{#snippet projectBand(project, isFirst)}
	{@const coverSrc = project.homeCover ?? project.cover}
	{@const coverAlt = project.homeCoverAlt ?? project.coverAlt ?? ''}
	{@const coverWidth = project.homeCover
		? (project.homeCoverWidth ?? project.coverWidth ?? 1600)
		: (project.coverWidth ?? 1600)}
	{@const coverHeight = project.homeCover
		? (project.homeCoverHeight ?? project.coverHeight ?? 1112)
		: (project.coverHeight ?? 1112)}
	<section
		id="project-{project.slug}"
		class="world world-{project.slug} band"
		aria-labelledby="project-heading-{project.slug}"
	>
		<div class="site-container band-inner">
			<div class="band-media">
				{#if project.slug === 'ink-magic'}
					<div class="practice-grid" aria-hidden="true"><span>山</span></div>
				{/if}
				{#if coverSrc}
					<img
						style:view-transition-name={`project-cover-${project.slug}`}
						src={coverSrc}
						alt={coverAlt}
						width={coverWidth}
						height={coverHeight}
						loading={isFirst ? 'eager' : 'lazy'}
						fetchpriority={isFirst ? 'high' : undefined}
						decoding={isFirst ? undefined : 'async'}
					/>
				{/if}
			</div>
			<div class="band-text">
				<p class="band-kind">
					{project.kind ?? project.tags?.[0] ?? 'Project'},
					<time datetime={project.date}>{formatMonth(project.date)}</time>
				</p>
				<h2
					id="project-heading-{project.slug}"
					style:view-transition-name={`project-title-${project.slug}`}
				>
					<a href={project.path}>{project.title}</a>
				</h2>
				<p class="band-pitch">{project.pitch ?? project.summary}</p>
				<p class="band-links">
					{#if project.liveUrl}
						<a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
							{liveActionLabel(project)} <span aria-hidden="true">↗</span>
						</a>
					{/if}
					<a href={project.path}>
						{project.hasDemo ? 'Read & try the demo' : 'Read the write-up'}
					</a>
					{#if project.repoUrl}
						<a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
							Source <span aria-hidden="true">↗</span>
						</a>
					{/if}
				</p>
			</div>
		</div>
	</section>
{/snippet}

<div id="projects">
	{#each leadBeforeTool as project, i}
		{@render projectBand(project, i === 0)}
	{/each}

	<div id="tools">
		{#each tools as tool}
			<section class="world band band-tool" aria-labelledby="tool-{tool.name}">
				<div class="site-container band-inner">
					{#if tool.variants}
						<p class="tool-variants" aria-hidden="true">
							{#each tool.variants as variant}
								<span class:real={variant === tool.real}>{variant}</span>
							{/each}
						</p>
					{/if}
					<div class="band-text">
						<h2 id="tool-{tool.name}"><a href={tool.path}>{tool.name}</a></h2>
						<p class="band-pitch">{tool.summary}</p>
						<p class="band-links"><a href={tool.path}>{tool.action}</a></p>
					</div>
					<pre class="tool-terminal"><code
							><i>$ </i><b>{tool.command}</b>{'\n' + tool.sample.join('\n')}</code
						></pre>
				</div>
			</section>
		{/each}
	</div>

	{#each leadAfterTool as project}
		{@render projectBand(project, false)}
	{/each}

	{#if secondaryProjects.length}
		<div class="projects-divider">
			<div class="site-container projects-divider-inner">
				<span class="eyebrow">Games, apps &amp; experiments</span>
			</div>
		</div>

		{#each secondaryProjects as project}
			{@render projectBand(project, false)}
		{/each}
	{/if}
</div>

<section class="site-container day-job" aria-labelledby="day-job-heading">
	<div class="day-job-text">
		<h2 id="day-job-heading">And the day job</h2>
		<p>
			At STIM, I built the Kubernetes platform that runs our production applications and now split
			my time between the platform and security monitoring. Before that I was at ExpressVPN, leading
			weekly releases across 3,000+ VPN servers and working to keep the service reachable in
			censored regions.
		</p>
		<a href="/about">About and resume</a>
	</div>
	<ul class="role-list">
		{#each featuredRoles as role}
			<li>
				<span><strong>{role.company}</strong>, {role.position}</span>
				<span>{role.period}</span>
			</li>
		{/each}
	</ul>
</section>
