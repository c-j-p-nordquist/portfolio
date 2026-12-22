<script>
	import Icon from '#lib/components/Icon.svelte';
	import { toneClass } from '#lib/tone.js';
	import { page } from '$app/state';
	import { SITE_URL, OG_IMAGE, NAME } from '#lib/site.js';

	let {
		title,
		date,
		summary,
		tags = [],
		kind,
		tone,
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
		prevProject = null,
		nextProject = null,
		children
	} = $props();

	let canonicalUrl = $derived(SITE_URL + page.url.pathname);
	let ogImage = $derived(cover ? SITE_URL + cover : OG_IMAGE);
	let ogImageWidth = $derived(cover ? coverWidth : 1200);
	let ogImageHeight = $derived(cover ? coverHeight : 630);

	let liveLabel = $derived(kind?.toLowerCase().includes('game') ? 'Play in browser' : 'Open app');

	let viewer = $state();
	function enlarge(event) {
		if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		event.preventDefault();
		viewer.showModal();
		viewer.scrollLeft = (viewer.scrollWidth - viewer.clientWidth) / 2;
		viewer.scrollTop = 0;
	}

	const formatMonth = (value) =>
		new Date(value).toLocaleDateString('en-GB', {
			year: 'numeric',
			month: 'long',
			timeZone: 'UTC'
		});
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

<article>
	<div class={['opening', toneClass(tone)]} style:--tone={tone}>
		<div class="site-container">
			<nav class="project-nav" aria-label="Project navigation">
				<a href="/#projects"><Icon name="back" size={16} />All projects</a>
				{#if prevProject && nextProject}
					<span class="eyebrow">{index} / {total}</span>
					<a
						href={prevProject.path}
						aria-label="Previous project, {prevProject.title}"
						title={prevProject.title}><Icon name="back" /></a
					>
					<a
						href={nextProject.path}
						aria-label="Next project, {nextProject.title}"
						title={nextProject.title}><Icon name="arrow" /></a
					>
				{/if}
			</nav>

			<header class:illustrated={cover}>
				<div>
					<p class="eyebrow">
						{kind ?? tags[0] ?? 'Project'} <span aria-hidden="true">/</span>
						<time datetime={date}>{formatMonth(date)}</time>
					</p>
					<h1>{title}</h1>
					<p class="lead">{summary}</p>
					{#if liveUrl || hasDemo || repoUrl}
						<div class="hero-actions">
							{#if liveUrl}
								<a class="button primary" href={liveUrl} target="_blank" rel="noopener noreferrer"
									>{liveLabel} <Icon name="external" size={16} /></a
								>
							{/if}
							{#if hasDemo}
								<a class={liveUrl ? 'text-link' : 'button primary'} href="#demo"
									>Try the demo <Icon name="down" size={16} /></a
								>
							{/if}
							{#if repoUrl}
								<a
									class={liveUrl || hasDemo ? 'text-link' : 'button primary'}
									href={repoUrl}
									target="_blank"
									rel="noopener noreferrer"
								>
									<Icon name="github" size={17} />Source on GitHub
								</a>
							{/if}
						</div>
					{/if}
					{#if tags.length}
						<p class="stack">{tags.join('  ·  ')}</p>
					{/if}
				</div>
				{#if cover}
					<a class="cover" href={cover} aria-label="Enlarge {title} image" onclick={enlarge}>
						<img
							src={cover}
							alt={coverAlt ?? ''}
							width={coverWidth}
							height={coverHeight}
							fetchpriority="high"
							style:view-transition-name={`project-cover-${slug}`}
						/>
						<span class="js-only"><Icon name="zoom" size={18} /></span>
					</a>
					<dialog bind:this={viewer} aria-label="{title} image" closedby="any">
						<button type="button" aria-label="Close image" onclick={() => viewer.close()}
							><Icon name="close" /></button
						>
						<img src={cover} alt={coverAlt ?? ''} width={coverWidth} height={coverHeight} />
					</dialog>
				{/if}
			</header>
		</div>
	</div>

	<div class="site-container">
		<div class="story">
			{@render children()}
		</div>
	</div>
</article>

<div class="site-container">
	{#if prevProject && nextProject}
		<nav class="pager" aria-label="More projects">
			<a href={prevProject.path}>
				<span class="eyebrow"><Icon name="back" size={15} /> Previous</span>
				{prevProject.title}
			</a>
			<a href={nextProject.path}>
				<span class="eyebrow">Next <Icon name="arrow" size={15} /></span>
				{nextProject.title}
			</a>
		</nav>
	{/if}
</div>

<style>
	.opening:not(.toned) {
		border-bottom: 1px solid var(--line);
	}
	/* The edge of the band replaces the rule under the site navigation. */
	:global(header:has(+ main .opening.toned) > nav) {
		border-bottom-color: transparent;
	}
	.project-nav,
	.project-nav a,
	.pager,
	.pager span {
		display: flex;
		align-items: center;
	}
	.project-nav {
		padding-block: 20px;
		color: var(--muted);
	}
	.project-nav a {
		justify-content: center;
		gap: 8px;
		min-width: 44px;
		min-height: 44px;
		font-size: 14px;
	}
	.project-nav a:first-child {
		margin-right: auto;
	}
	.project-nav .eyebrow {
		margin-right: 12px;
	}
	header {
		padding-block: 18px clamp(40px, 5.5vw, 84px);
	}
	.illustrated {
		display: grid;
		grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
		align-items: center;
		gap: 5%;
	}
	.eyebrow time {
		white-space: nowrap;
	}
	h1 {
		margin-block: 16px 21px;
		overflow-wrap: anywhere;
	}
	.lead {
		max-width: 46ch;
	}
	.stack {
		font: 13px/1.7 var(--mono);
		color: var(--muted);
		margin-top: 28px;
	}
	.cover {
		position: relative;
		cursor: zoom-in;
	}
	.cover img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 12px;
	}
	.cover span,
	dialog button {
		position: absolute;
		top: 14px;
		right: 14px;
		height: 38px;
		width: 38px;
		background: var(--paper);
		border: 1px solid var(--line);
		box-shadow: 0 3px 12px #1112;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	dialog {
		padding: 0;
		border: none;
		background: transparent;
		border-radius: 12px;
		margin: auto;
		max-width: 96vw;
		overflow: auto;
		max-height: 94dvh;
	}
	dialog button {
		position: fixed;
		z-index: 1;
		color: var(--ink);
	}

	dialog img {
		width: auto;
		max-height: 94dvh;
		object-fit: contain;
	}
	@media (max-width: 760px) {
		dialog img {
			max-width: none;
			width: min(780px, 125dvh);
		}
	}
	dialog::backdrop {
		background: #070a12dc;
	}
	:global(html:has(dialog[open])) {
		overflow: hidden;
	}
	.story {
		max-width: 680px;
		margin-inline: auto;
		padding-block: clamp(36px, 5vw, 68px) clamp(56px, 7vw, 100px);
		font-size: clamp(17px, 1.45vw, 19px);
		line-height: 1.75;
		overflow-wrap: break-word;
	}
	.story > :global(* + *) {
		margin-top: 1.1em;
	}
	.story > :global(h2) {
		margin-top: 1.75em;
		font-size: clamp(26px, 2.25vw, 32px);
		scroll-margin-top: 32px;
	}
	.story > :global(h2 + p) {
		margin-top: 0.8em;
	}
	.story :global(a) {
		text-decoration: underline;
		text-underline-offset: 4px;
		color: var(--blue);
	}
	.story :global(a:hover) {
		text-decoration-thickness: 2px;
	}
	.story :global(figure) {
		margin-block: 2em;
	}
	.story :global(figure img) {
		border: 1px solid var(--line);
		border-radius: 10px;
		margin-inline: auto;
		max-height: 74vh;
		width: auto;
	}
	.story :global(figcaption) {
		margin-top: 12px;
		font-size: 14px;
		color: var(--muted);
		text-align: center;
	}
	.story > :global(ul) {
		list-style: disc;
		padding-left: 1.3em;
	}
	.story > :global(pre) {
		background: var(--panel);
		font-size: 14px;
		line-height: 1.7;
		padding: 20px;
		border-radius: 10px;
		overflow: auto;
	}
	.story :global(code) {
		font-family: var(--mono);
	}
	.story :global(p > code) {
		background: var(--panel);
		padding: 0.1em 0.3em;
		border-radius: 4px;
		font-size: 0.86em;
		overflow-wrap: anywhere;
	}
	.story :global(.shiki span) {
		color: var(--shiki-light);
	}
	:global([data-theme='dark']) .story :global(.shiki span) {
		color: var(--shiki-dark);
	}
	.pager {
		justify-content: space-between;
		align-items: stretch;
		gap: 20px;
		border-top: 1px solid var(--line);
	}
	.pager a {
		padding-block: clamp(30px, 4vw, 50px);
		font-size: clamp(17px, 2vw, 26px);
		letter-spacing: -0.03em;
		font-weight: 550;
	}
	.pager a:last-child {
		text-align: right;
	}
	.pager span {
		gap: 8px;
		margin-bottom: 8px;
	}
	.pager a:last-child span {
		justify-content: flex-end;
	}
	@media (max-width: 880px) {
		.illustrated {
			grid-template-columns: 1fr;
			gap: 32px;
		}
		.project-nav {
			padding-block: 12px;
		}
		.story {
			max-width: 100%;
		}
		.stack {
			margin-top: 18px;
		}
	}
</style>
