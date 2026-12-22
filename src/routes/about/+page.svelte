<script>
	import CareerLine from '#lib/components/CareerLine.svelte';
	import ContactLinks from '#lib/components/ContactLinks.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { page } from '$app/state';
	import {
		profile,
		workHistory,
		education,
		technicalSkills,
		languages
	} from '#lib/data/workHistory.js';
	import { SITE_URL, OG_IMAGE, NAME, RESUME_URL } from '#lib/site.js';

	let canonicalUrl = $derived(SITE_URL + page.url.pathname);
</script>

<svelte:head>
	<title>About · {NAME}</title>
	<meta name="description" content={profile.description} />
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:site_name" content={NAME} />
	<meta property="og:locale" content="en_GB" />
	<meta property="og:title" content="About {NAME}" />
	<meta property="og:description" content={profile.description} />
	<meta property="og:type" content="profile" />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={OG_IMAGE} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="About {NAME}" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="About {NAME}" />
	<meta name="twitter:description" content={profile.description} />
	<meta name="twitter:image" content={OG_IMAGE} />
</svelte:head>

<div class="site-container">
	<section class="split bio">
		<div class="intro">
			<h1>About me<span class="accent" aria-hidden="true">.</span></h1>
			<p>I’m Philip, an infrastructure and security engineer based in Mantorp, Sweden.</p>
			<div class="hero-actions">
				<a class="button primary" href={RESUME_URL} target="_blank" rel="noopener noreferrer"
					>Résumé (PDF) <Icon name="external" size={16} /></a
				>
				<a class="text-link" href="#experience">Experience <Icon name="down" size={16} /></a>
			</div>
		</div>
		<div>
			{#each profile.summary as paragraph, index}
				<p class:lead={index === 0}>{paragraph}</p>
			{/each}
			<p>
				Outside work I build my own tools. The closest to my day job are
				<a class="inline-link" href="/projects/gitops-bootstrap">GitOps bootstrap</a>, which
				verifies container images and audits a new cluster, and
				<a class="inline-link" href="/lookslike">Lookslike</a>, which finds lookalike domains.
			</p>
			<ContactLinks />
		</div>
	</section>
	<CareerLine />
	<section class="split experience" id="experience">
		<h2>Experience</h2>
		<div>
			{#each workHistory as job}
				<article id={job.id}>
					<p class="period">{job.period} · {job.location}</p>
					<h3>{job.company} <span class="position">{job.position}</span></h3>
					<p>{job.description}</p>
					{#if job.highlights.length}
						<details
							open={job.highlights.some((item) => item.id && page.url.hash === '#' + item.id)}
						>
							<summary
								>More about this role<span class="sr-only">
									as {job.position} at {job.company}</span
								></summary
							>
							<ul>
								{#each job.highlights as item}
									<li id={item.id}>
										<h4>{item.title}</h4>
										<p>{item.description}</p>
									</li>
								{/each}
							</ul>
						</details>
					{/if}
				</article>
			{/each}
		</div>
	</section>
	<section class="split" id="skills">
		<h2>Technical skills</h2>
		<dl>
			{#each technicalSkills as group}
				<div>
					<dt>{group.category}</dt>
					<dd>{group.skills}</dd>
				</div>
			{/each}
		</dl>
	</section>
	<section class="split">
		<h2>Education</h2>
		<div>
			{#each education as edu}
				<article>
					<p class="period">{edu.period}</p>
					<h3>{edu.institution}</h3>
					<p>{edu.program}</p>
				</article>
			{/each}
		</div>
	</section>
	<section class="split">
		<h2>Languages</h2>
		<p>{languages}</p>
	</section>
</div>

<style>
	.split {
		display: grid;
		grid-template-columns: 1fr 1.8fr;
		gap: 36px;
		padding-block: clamp(36px, 5vw, 68px);
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 17px;
		line-height: 1.6;
	}
	.bio {
		padding-block: clamp(44px, 6vw, 86px);
		border: 0;
	}
	.experience {
		border: 0;
	}
	.intro {
		max-width: 34ch;
	}
	h1,
	h2,
	h3,
	dt,
	h4 {
		color: var(--ink);
	}
	h1 {
		margin-bottom: 24px;
	}
	h2 {
		position: sticky;
		top: 24px;
		align-self: start;
	}
	article[id],
	li[id] {
		scroll-margin-top: 24px;
	}
	article + article {
		border-top: 1px solid var(--line);
		margin-top: 32px;
		padding-top: 32px;
	}
	article p:not(.period),
	.bio p {
		max-width: 62ch;
		text-wrap: pretty;
	}
	.bio p {
		margin-bottom: 20px;
	}
	.period {
		font: 13px/1.6 var(--mono);
	}
	h3 {
		margin-block: 12px 6px;
		font-size: clamp(22px, 2vw, 27px);
	}
	.position {
		display: block;
		margin-block: 8px 12px;
		font-size: 17px;
		font-weight: 500;
		line-height: 1.4;
		letter-spacing: -0.012em;
	}
	summary {
		list-style: none;
		display: inline-flex;
		align-items: center;
		gap: 9px;
		font-weight: 500;
		margin-top: 6px;
		color: var(--blue);
		cursor: pointer;
		padding-block: 10px;
		font-size: 15px;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '+';
		font-size: 18px;
	}
	details[open] summary::after {
		content: '−';
	}
	summary:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	ul {
		padding-left: 20px;
		border-left: 2px solid var(--line);
		margin-top: 8px;
		font-size: 16px;
	}
	li + li {
		margin-top: 20px;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 28px 40px;
		font-size: 16px;
	}
	h4,
	dt {
		font-weight: 550;
		margin-bottom: 6px;
	}
	@media (max-width: 850px) {
		.split {
			grid-template-columns: 1fr;
			gap: 26px;
		}
		h2 {
			position: static;
		}
	}
	@media (max-width: 560px) {
		dl {
			grid-template-columns: 1fr;
			gap: 18px;
		}
	}
</style>
