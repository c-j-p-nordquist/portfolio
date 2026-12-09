<script>
	import '../app.css';
	import Nav from '#lib/components/Nav.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';

	let { children } = $props();

	// A project write-up takes over the whole page, nav and footer included.
	let world = $derived(
		page.route.id === '/projects/[slug]' && page.params.slug
			? `world world-${page.params.slug}`
			: ''
	);

	onNavigate((navigation) => {
		if (
			!document.startViewTransition ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		)
			return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<a class="skip-link" href="#main-content">Skip to content</a>
<div class="min-h-screen flex flex-col {world}">
	<Nav isWorld={Boolean(world)} />
	<main id="main-content" class="flex-grow" tabindex="-1">{@render children()}</main>
	<Footer />
</div>
