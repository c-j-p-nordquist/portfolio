<script>
	import { page } from '$app/state';
	import { toneClass } from '#lib/tone.js';
	import Icon from './Icon.svelte';
	import AuditCard from './cards/AuditCard.svelte';
	import InkCard from './cards/InkCard.svelte';
	import LookslikeCard from './cards/LookslikeCard.svelte';

	let { projects } = $props();
	let list = $derived(page.url.searchParams.get('view') === 'list');
	const lookslike = {
		slug: 'lookslike',
		title: 'Lookslike',
		path: '/lookslike',
		kind: 'DNS tool',
		summary:
			'Finds registered misspellings and lookalikes of a domain and shows which are set up to receive email. Runs in the browser or from curl.'
	};
	let entries = $derived([...projects.slice(0, 1), lookslike, ...projects.slice(1)]);

	let hovered = $state('');

	// One wide panel, then two rows of pairs. A lone last card goes wide to fill its row.
	function isWide(i) {
		const place = i % 5;
		return place === 0 || (i === entries.length - 1 && place % 2 === 1);
	}
</script>

<section id="projects" aria-labelledby="projects-heading">
	<header>
		<h2 id="projects-heading">Selected projects</h2>
		<nav aria-label="Project layout" data-sveltekit-reset="false">
			{#each ['grid', 'list'] as mode}
				<a
					href={mode === 'list' ? '/?view=list#projects' : '/#projects'}
					aria-label={mode === 'list' ? 'List view' : 'Grid view'}
					aria-current={list === (mode === 'list') ? 'true' : undefined}
				>
					<Icon name={mode} size={17} />{mode === 'list' ? 'List' : 'Grid'}
				</a>
			{/each}
		</nav>
	</header>

	<div class="collection" class:list>
		{#each entries as project, i (project.slug)}
			{@const image = project.homeCover ?? project.cover}
			{@const liveLabel = project.kind?.toLowerCase().includes('game') ? 'Play game' : 'Open app'}
			{@const wide = !list && isWide(i)}
			<article
				id={project === lookslike ? 'tools' : 'project-' + project.slug}
				class={wide ? ['wide', toneClass(project.tone)] : undefined}
				style:--tone={wide ? project.tone : undefined}
				onpointerenter={(event) => event.pointerType === 'mouse' && (hovered = project.slug)}
				onpointerleave={() => (hovered = '')}
			>
				{#if !list}
					<div class="cover {project.slug}">
						{#if project === lookslike}
							<LookslikeCard />
						{:else if project.slug === 'gitops-bootstrap'}
							<AuditCard active={hovered === project.slug} label={project.coverAlt} />
						{:else if project.slug === 'ink-magic'}
							<InkCard />
						{:else if image}
							<img
								src={image}
								alt={project.homeCoverAlt ?? project.coverAlt ?? ''}
								width={project.homeCoverWidth ?? project.coverWidth}
								height={project.homeCoverHeight ?? project.coverHeight}
								loading={i < 2 ? 'eager' : 'lazy'}
								style:view-transition-name={`project-cover-${project.slug}`}
							/>
						{:else}
							<span class="placeholder">{project.title}</span>
						{/if}
					</div>
				{/if}
				<div class="text">
					<h3>
						<a href={project.path}>{project.title}</a>
						<Icon name="arrow" size={21} />
					</h3>
					<p>{project.pitch ?? project.summary}</p>
					<div class="links">
						{#if project.liveUrl}
							<a
								href={project.liveUrl}
								aria-label="{liveLabel}, {project.title}"
								target="_blank"
								rel="noopener noreferrer"
							>
								{liveLabel}
								<Icon name="external" size={14} />
							</a>
						{/if}
						{#if project.hasDemo}
							<a href="{project.path}#demo" aria-label="Try demo for {project.title}"
								>Try demo <Icon name="arrow" size={15} /></a
							>
						{/if}
						{#if project.repoUrl}
							<a
								href={project.repoUrl}
								aria-label="Source for {project.title}"
								target="_blank"
								rel="noopener noreferrer">Source <Icon name="external" size={14} /></a
							>
						{/if}
						{#if project === lookslike}
							<span>Open scanner <Icon name="arrow" size={15} /></span>
						{:else if !project.repoUrl && !project.liveUrl && !project.hasDemo}
							<span>Read the story <Icon name="arrow" size={15} /></span>
						{/if}
					</div>
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	section {
		border-top: 1px solid var(--line);
		padding-bottom: 70px;
	}
	header,
	nav,
	nav a,
	h3,
	.links,
	.links a,
	.links span {
		display: flex;
		align-items: center;
	}
	header {
		justify-content: space-between;
		padding-block: 32px 26px;
	}
	h2 {
		font-size: clamp(24px, 2.25vw, 31px);
	}
	nav {
		border: 1px solid var(--line);
		padding: 3px;
		border-radius: 9px;
		gap: 2px;
	}
	nav a {
		padding: 7px 12px;
		gap: 7px;
		color: var(--muted);
		font-size: 14px;
		font-weight: 500;
		border-radius: 6px;
	}
	nav a[aria-current] {
		background: var(--panel);
		color: var(--ink);
	}
	nav a:hover {
		color: var(--blue);
	}
	.collection {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(44px, 4.6vw, 64px) clamp(22px, 2.4vw, 36px);
	}
	article {
		position: relative;
		display: flex;
		flex-direction: column;
		scroll-margin-top: 30px;
	}
	.text {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
	}
	.list .text {
		display: contents;
	}
	/* The cover fades into a panel of its own edge colour. */
	.wide {
		grid-column: 1 / -1;
		flex-direction: row-reverse;
		align-items: stretch;
		border-radius: 16px;
		overflow: hidden;
		background: var(--paper);
	}
	.wide:not(.toned) {
		background: var(--panel);
	}
	.wide .cover {
		flex: 0 0 61%;
		margin: 0;
		border-radius: 0;
		background: none;
		mask-image: linear-gradient(to right, transparent, #000 14%);
	}
	.wide .text {
		justify-content: flex-end;
		padding: clamp(24px, 3.2vw, 46px);
		padding-right: 0;
	}
	.wide h3 {
		justify-content: flex-start;
		font-size: clamp(30px, 3.5vw, 48px);
		letter-spacing: -0.05em;
	}
	.wide p {
		margin-block: 16px 18px;
		font-size: 17px;
	}
	.wide .links {
		margin-top: 0;
	}
	.wide h3 a::after {
		border-radius: 16px;
		outline-offset: -4px;
	}
	/* Sits above the card's link so controls in it can be used, and lets other clicks through. */
	.cover {
		position: relative;
		z-index: 1;
		pointer-events: none;
		overflow: hidden;
		border-radius: 12px;
		aspect-ratio: 800/556;
		margin-bottom: 20px;
		background: var(--panel);
		container-type: inline-size;
	}
	.cover :global(:is(button, input)) {
		pointer-events: auto;
	}
	.cover img,
	.placeholder {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 420ms cubic-bezier(0.2, 0.7, 0.25, 1);
	}
	.solarscale {
		background: #040713;
	}
	.solarscale img {
		object-fit: contain;
	}
	.placeholder {
		display: grid;
		place-content: center;
		background: #173ed9;
		color: white;
		font: 500 6.8cqw/1.45 var(--mono);
		letter-spacing: -0.05em;
	}
	h3 {
		justify-content: space-between;
		gap: 14px;
		font-size: clamp(22px, 1.9vw, 27px);
	}
	h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 12px;
	}
	h3 :global(svg) {
		flex-shrink: 0;
		transition: transform 180ms;
	}
	article:has(h3 a:is(:hover, :focus-visible)) h3 {
		color: var(--blue);
	}
	article:has(h3 a:is(:hover, :focus-visible)) h3 :global(svg) {
		transform: translateX(3px);
	}
	article:has(h3 a:is(:hover, :focus-visible)) .cover > :global(img) {
		transform: scale(1.025);
	}
	p {
		margin: 10px 0;
		color: var(--muted);
		line-height: 1.55;
		text-wrap: pretty;
		max-width: 54ch;
	}
	.links {
		gap: 0 22px;
		margin-top: auto;
		flex-wrap: wrap;
	}
	.links a,
	.links span {
		min-height: 36px;
		gap: 5px;
		font-size: 14px;
		font-weight: 500;
	}
	.links a {
		position: relative;
	}
	.links a:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.list {
		grid-template-columns: 1fr;
		gap: 0;
	}
	.list article {
		border-top: 1px solid var(--line);
		padding-block: 24px;
		display: grid;
		grid-template-columns: 1fr 1.75fr 0.85fr;
		gap: 28px;
		align-items: center;
	}
	.list h3 {
		font-size: 21px;
	}
	.list h3 :global(svg) {
		display: none;
	}
	.list p,
	.list .links {
		margin: 0;
	}
	.list .links {
		justify-content: flex-end;
		gap: 0 14px;
	}
	@media (max-width: 960px) {
		.list article {
			grid-template-columns: 2fr 1fr;
			gap: 4px 18px;
		}
		.list p {
			grid-row: 2;
		}
		.list .links {
			grid-row: 1/3;
			grid-column: 2;
		}
	}
	@media (max-width: 680px) {
		header {
			padding-block: 24px 20px;
		}
		.collection:not(.list) {
			grid-template-columns: minmax(0, 1fr);
			gap: 30px;
		}
		.cover {
			margin-bottom: 16px;
		}
		.wide {
			flex-direction: column;
		}
		.wide .cover {
			flex: none;
			mask-image: linear-gradient(to top, transparent, #000 14%);
		}
		.wide .text {
			padding: 4px 20px 16px;
		}
		.wide h3 {
			justify-content: space-between;
		}
		.wide p {
			margin-block: 10px;
			font-size: 16px;
		}
		section {
			padding-bottom: 40px;
		}
		.list article {
			display: flex;
			align-items: stretch;
			gap: 8px;
		}
		.list .links {
			justify-content: flex-start;
		}
		.list h3 :global(svg) {
			display: block;
		}
		nav a {
			font-size: 0;
			gap: 0;
			padding: 9px;
		}
	}
</style>
