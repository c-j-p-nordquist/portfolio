<script>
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
		<div>
			<h1>About me<span class="accent" aria-hidden="true">.</span></h1>
			<a class="button primary" href={RESUME_URL} target="_blank" rel="noopener noreferrer"
				>Résumé (PDF) <Icon name="external" size={16} /></a
			>
		</div>
		<div>
			<p class="lead">{profile.summary}</p>
			<p class="lead">
				I still like the small problems that turn up at home. Getting a link from one device to
				another became <a class="inline-link" href="/projects/beam">Beam</a>. Chinese handwriting
				practice on the iPad became <a class="inline-link" href="/projects/ink-magic">Ink Magic</a>.
			</p>
			<ContactLinks />
		</div>
	</section>
	<section class="split" id="experience">
		<h2>Experience</h2>
		<div>
			{#each workHistory as job}
				<article>
					<p class="period">{job.period} · {job.location}</p>
					<h3>{job.company}</h3>
					<p class="position">{job.position}</p>
					<p>{job.description}</p>
					{#if job.highlights.length}
						<details>
							<summary
								>More about this role<span class="sr-only">
									as {job.position} at {job.company}</span
								></summary
							>
							<ul>
								{#each job.highlights as item}<li>{item}</li>{/each}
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
	.bio p {
		margin-bottom: 20px;
	}
	h1,
	h2,
	h3,
	dt,
	.position {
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
	article + article {
		border-top: 1px solid var(--line);
		margin-top: 32px;
		padding-top: 32px;
	}
	article p:not(.period),
	.bio p {
		max-width: 62ch;
	}
	.period {
		font: 13px/1.6 var(--mono);
	}
	h3 {
		margin-block: 12px 6px;
		font-size: clamp(22px, 2vw, 27px);
	}
	.position {
		margin-bottom: 12px;
		font-weight: 500;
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
		padding-inline-start: 20px;
		list-style: disc;
		max-width: 64ch;
		font-size: 16px;
	}
	li + li {
		margin-top: 10px;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 28px 40px;
		font-size: 16px;
	}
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
