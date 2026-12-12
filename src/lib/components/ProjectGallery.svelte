<script>
	import { page } from '$app/state';
	import Icon from './Icon.svelte';

	let { projects } = $props();
	let list = $derived(page.url.searchParams.get('view') === 'list');
	const lookslike = {
		slug: 'lookslike',
		title: 'Lookslike',
		path: '/lookslike',
		kind: 'DNS tool',
		summary:
			'Check which misspellings of a domain have DNS records and which ones are set up for email.'
	};
	let entries = $derived([...projects.slice(0, 2), lookslike, ...projects.slice(2)]);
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
			<article id={project === lookslike ? 'tools' : 'project-' + project.slug}>
				{#if !list}
					<div class="cover {project.slug}">
						{#if image}
							<img
								src={image}
								alt={project.homeCoverAlt ?? project.coverAlt ?? ''}
								width={project.homeCoverWidth ?? project.coverWidth}
								height={project.homeCoverHeight ?? project.coverHeight}
								loading={i < 2 ? 'eager' : 'lazy'}
								style:view-transition-name={`project-cover-${project.slug}`}
							/>
						{:else if project === lookslike}
							<div class="domain" aria-hidden="true">
								<span>nordqu<b>1</b>st.me</span>
								<span>n<b>0</b>rdquist.me</span>
								<span>nordquist.me</span>
								<span>nordquist.<b>rn</b>e</span>
								<span>nor<b>qd</b>uist.me</span>
							</div>
						{:else}
							<span class="placeholder">{project.title}</span>
						{/if}
					</div>
				{/if}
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
		gap: 44px clamp(22px, 2.4vw, 36px);
	}
	article {
		position: relative;
		display: flex;
		flex-direction: column;
		scroll-margin-top: 30px;
	}
	.cover {
		overflow: hidden;
		border-radius: 12px;
		aspect-ratio: 800/556;
		margin-bottom: 20px;
		background: var(--panel);
		container-type: inline-size;
	}
	.cover img,
	.domain,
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
	.domain,
	.placeholder {
		display: grid;
		place-content: center;
		background: #173ed9;
		color: white;
		font: 500 6.8cqw/1.45 var(--mono);
		letter-spacing: -0.05em;
	}
	.domain span:not(:nth-child(3)) {
		color: #c9d6ff;
	}
	.domain b {
		color: white;
		font-weight: inherit;
		border-bottom: 2px solid;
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
	article:has(h3 a:is(:hover, :focus-visible)) .cover > * {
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
