<script>
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	import { drawTerrain } from '#lib/terrain.js';

	let canvas;
	let phase = 0;
	let frame;
	function shuffle() {
		cancelAnimationFrame(frame);
		const start = performance.now();
		const from = phase;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		function animate(now) {
			const t = reducedMotion ? 1 : Math.min(1, (now - start) / 650);
			phase = from + (1 - Math.cos(t * Math.PI)) * 1.17;
			drawTerrain(canvas, phase);
			if (t < 1) frame = requestAnimationFrame(animate);
		}
		frame = requestAnimationFrame(animate);
	}

	onMount(() => {
		const redraw = () => drawTerrain(canvas, phase);
		const resize = new ResizeObserver(redraw);
		resize.observe(canvas);
		const theme = new MutationObserver(redraw);
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			theme.disconnect();
		};
	});
</script>

<div class="landscape js-only">
	<canvas bind:this={canvas} aria-hidden="true" width="600" height="360"></canvas>
	<button type="button" aria-label="Shuffle terrain" title="Shuffle terrain" onclick={shuffle}>
		<Icon name="shuffle" size={16} />
	</button>
</div>

<style>
	.landscape {
		min-width: 0;
		position: relative;
	}
	canvas {
		width: 100%;
		aspect-ratio: 5/3;
	}
	button {
		color: var(--muted);
		background: var(--paper);
		position: absolute;
		right: 0;
		bottom: 5%;
		width: 42px;
		height: 42px;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	button:hover {
		background: var(--panel);
	}
	@media (max-width: 740px) {
		.landscape {
			width: min(100%, 400px);
			margin-inline: auto;
		}
	}
</style>
