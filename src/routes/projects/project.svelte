<script>
	import { page } from '$app/state';
	import { SITE_URL, OG_IMAGE, NAME, EMAIL } from '#lib/site.js';

	let {
		title,
		date,
		summary,
		tags = [],
		kind,
		stats = [],
		cover,
		coverAlt,
		coverWidth = 1600,
		coverHeight = 1112,
		hasDemo = false,
		repoUrl,
		liveUrl,
		slug = '',
		index = 1,
		total = 0,
		allProjects = [],
		prevProject = null,
		nextProject = null,
		firstProject = null,
		lastProject = null,
		children
	} = $props();

	let canonicalUrl = $derived(SITE_URL + page.url.pathname);
	let ogImage = $derived(cover ? SITE_URL + cover : OG_IMAGE);
	let ogImageWidth = $derived(cover ? coverWidth : 1200);
	let ogImageHeight = $derived(cover ? coverHeight : 630);

	// Loop cleanly across the curated order in both directions.
	let prevTarget = $derived(prevProject ?? lastProject);
	let onward = $derived(nextProject ?? firstProject);
	let liveLabel = $derived(kind?.toLowerCase().includes('game') ? 'Play in browser' : 'Open app');

	let switcherListEl = $state(null);

	$effect(() => {
		if (!slug || !switcherListEl) return;
		const activeLink = switcherListEl.querySelector(`a[data-switcher-slug="${slug}"]`);
		if (!activeLink) return;
		const listRect = switcherListEl.getBoundingClientRect();
		const linkRect = activeLink.getBoundingClientRect();
		if (linkRect.left < listRect.left + 8 || linkRect.right > listRect.right - 8) {
			const targetLeft =
				activeLink.offsetLeft - switcherListEl.clientWidth / 2 + activeLink.offsetWidth / 2;
			switcherListEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
		}
	});

	const formatMonth = (value) =>
		new Date(value).toLocaleDateString('en-GB', { year: 'numeric', month: 'long' });
</script>

<svelte:head>
	<title>{title} · {NAME}</title>
	<meta name="description" content={summary} />
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:site_name" content={NAME} />
	<meta property="og:locale" content="en_GB" />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={summary} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content={String(ogImageWidth)} />
	<meta property="og:image:height" content={String(ogImageHeight)} />
	<meta property="og:image:alt" content={coverAlt ?? title} />
	{#if date}
		<meta property="article:published_time" content={date} />
	{/if}
	{#each tags as tag}
		<meta property="article:tag" content={tag} />
	{/each}
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={summary} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<nav class="project-switcher" aria-label="Switch project">
	<div class="site-container project-switcher-inner">
		<a class="switcher-all" href="/#projects">
			<span aria-hidden="true">←</span> All
		</a>
		{#if allProjects.length}
			<ul class="switcher-list" bind:this={switcherListEl}>
				{#each allProjects as item}
					<li>
						<a
							href={item.path}
							aria-current={item.slug === slug ? 'page' : undefined}
							data-switcher-slug={item.slug}
						>
							<span class="world-dot swatch-{item.slug}" aria-hidden="true"></span>
							<span>{item.title}</span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
		{#if prevTarget || onward}
			<div class="switcher-arrows">
				{#if prevTarget}
					<a
						href={prevTarget.path}
						title={`Previous: ${prevTarget.title}`}
						aria-label={`Previous project: ${prevTarget.title}`}
					>
						<span aria-hidden="true">←</span> Prev
					</a>
				{/if}
				{#if onward}
					<a
						href={onward.path}
						title={`Next: ${onward.title}`}
						aria-label={`Next project: ${onward.title}`}
					>
						Next <span aria-hidden="true">→</span>
					</a>
				{/if}
			</div>
		{/if}
	</div>
</nav>

<article class="site-container project-page">
	<header class="project-header">
		<p class="band-kind">
			{kind ?? tags[0] ?? 'Project'}, <time datetime={date}>{formatMonth(date)}</time>
		</p>
		{#if tags.length}
			<ul class="project-tags" aria-label="Technologies">
				{#each tags as tag}
					<li>{tag}</li>
				{/each}
			</ul>
		{/if}
		<h1 style:view-transition-name={slug ? `project-title-${slug}` : undefined}>{title}</h1>
		<p class="project-lead">{summary}</p>
		{#if liveUrl || hasDemo || repoUrl}
			<div class="project-actions">
				{#if liveUrl}
					<a class="button primary" href={liveUrl} target="_blank" rel="noopener noreferrer">
						{liveLabel} <span aria-hidden="true">↗</span>
					</a>
				{/if}
				{#if hasDemo}
					<a class={liveUrl ? 'button secondary' : 'button primary'} href="#demo">
						Try interactive preview <span aria-hidden="true">↓</span>
					</a>
				{/if}
				{#if repoUrl}
					<a
						class={liveUrl || hasDemo ? 'button secondary' : 'button primary'}
						href={repoUrl}
						target="_blank"
						rel="noopener noreferrer"
					>
						Source on GitHub <span aria-hidden="true">↗</span>
					</a>
				{/if}
			</div>
		{/if}
	</header>

	{#if cover}
		<figure class="project-hero-figure">
			<img
				class="project-hero-image"
				style:view-transition-name={slug ? `project-cover-${slug}` : undefined}
				src={cover}
				alt={coverAlt ?? ''}
				width={coverWidth}
				height={coverHeight}
				fetchpriority="high"
			/>
		</figure>
	{/if}

	{#if stats.length}
		<dl class="project-stats">
			{#each stats as stat}
				<div>
					<dt>{stat.label}</dt>
					<dd>{stat.value}</dd>
				</div>
			{/each}
		</dl>
	{/if}

	<div class="project-body">
		{@render children()}
	</div>
</article>

<aside class="project-author-strip" aria-label="About the author">
	<div class="site-container project-author-inner">
		<p>
			Built by {NAME}, platform &amp; security engineer in Sweden.
			<a href="/#projects">All projects</a>
			<span aria-hidden="true">·</span>
			<a href="/about">About &amp; resume</a>
			<span aria-hidden="true">·</span>
			<a href="mailto:{EMAIL}">Email me</a>
		</p>
	</div>
</aside>

{#if prevTarget || onward}
	<nav class="project-pager" aria-label="Project navigation">
		<div class="site-container project-pager-inner">
			<div class="pager-slot pager-prev">
				{#if prevTarget}
					<a href={prevTarget.path}>
						<span class="pager-dir">
							<span aria-hidden="true">←</span>
							{prevProject ? 'Previous' : 'Last'}
						</span>
						<span class="pager-title">{prevTarget.title}</span>
					</a>
				{/if}
			</div>
			<a class="pager-all" href="/#projects">
				All projects{total > 0 ? ` (${total})` : ''}
			</a>
			<div class="pager-slot pager-next">
				{#if onward}
					<a href={onward.path}>
						<span class="pager-dir">
							{nextProject ? 'Next' : 'First'} <span aria-hidden="true">→</span>
						</span>
						<span class="pager-title">{onward.title}</span>
					</a>
				{/if}
			</div>
		</div>
	</nav>
{/if}

{#if onward}
	<a class="world world-{onward.slug} next-band" href={onward.path}>
		<span class="site-container next-band-inner">
			<span>{nextProject ? 'Next project' : 'Back to the first'}</span>
			<strong>{onward.title}</strong>
		</span>
	</a>
{/if}
