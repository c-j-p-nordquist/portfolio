<script>
	import { page } from '$app/state';
	import { NAME } from '#lib/site.js';
</script>

<svelte:head>
	<title>{page.status} · {NAME}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="site-container error-page">
	<p class="eyebrow">Error {page.status}</p>
	<h1>{page.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
	<p class="lead">
		{page.status === 404
			? 'This link may be out of date. You can find my current projects on the homepage.'
			: page.error?.message}
	</p>
	<div class="hero-actions">
		<a class="button primary" href="/">Back to home <span aria-hidden="true">→</span></a>
		<button type="button" class="text-link" onclick={() => history.back()}>
			<span aria-hidden="true">←</span> Go back
		</button>
	</div>
</div>
