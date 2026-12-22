<script>
	import { onMount } from 'svelte';
	import { drawGlobe, follow, prepare, wireframe } from '#lib/venn.js';

	// One large globe that turns as it scrolls through the viewport. Decorative.
	let canvas;

	onMount(() => {
		const lines = wireframe(36, 19, 96);
		const globe = follow(({ turn }) => {
			const ctx = prepare(canvas, 400, 400);
			if (!ctx) return;
			drawGlobe(ctx, lines, {
				x: 200,
				y: 200,
				r: 198,
				angle: -0.42,
				turn,
				color: '#ffffff',
				glow: true
			});
		});
		let visible = false;
		const scroll = () => {
			if (visible) globe.aim({ turn: canvas.getBoundingClientRect().top * -0.0016 });
		};
		const view = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (!globe.reduced) scroll();
		});
		view.observe(canvas);
		const resize = new ResizeObserver(globe.redraw);
		resize.observe(canvas);
		if (!globe.reduced) addEventListener('scroll', scroll, { passive: true });
		return () => {
			globe.stop();
			view.disconnect();
			resize.disconnect();
			removeEventListener('scroll', scroll);
		};
	});
</script>

<canvas bind:this={canvas} width="400" height="400" aria-hidden="true"></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		aspect-ratio: 1;
	}
</style>
