<script>
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	import { drawTerrain, terrainNodes } from '#lib/terrain.js';

	let canvas;
	let phase = $state(0);
	let offline = $state(null);
	let recovery;
	const names = ['West', 'Summit', 'East'];
	const nodes = $derived(terrainNodes(phase));
	const route = $derived.by(() => {
		const active = nodes.filter((_, i) => i !== offline);
		let path = `M${active[0]}`;
		for (let i = 1; i < active.length; i++) {
			const [x, y] = active[i - 1];
			const [u, v] = active[i];
			// Bend longer hops towards the foreground so the detour clears the missing relay.
			const detour = offline === i;
			const mid = (x + u) / 2;
			const bend = Math.max(-65, Math.min(65, (v - y) * 0.42));
			const lift = Math.min(76, (u - x) * 0.56);
			const control = detour
				? [mid, Math.max(y, v) + 52]
				: [mid + bend, Math.max(0, Math.min(y, v) - lift)];
			path += ` Q${control} ${u},${v}`;
		}
		return path;
	});

	function bypass(index) {
		clearTimeout(recovery);
		offline = offline === index ? null : index;
		if (offline !== null) recovery = setTimeout(() => (offline = null), 4500);
	}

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
			clearTimeout(recovery);
			resize.disconnect();
			theme.disconnect();
		};
	});
</script>

<div class="landscape js-only">
	<canvas bind:this={canvas} aria-hidden="true" width="600" height="360"></canvas>
	<svg viewBox="0 0 600 360" aria-hidden="true">
		<path d={route} stroke="var(--paper)" stroke-width="6" />
		<path d={route} stroke="var(--blue)" stroke-width="1.8" />
		{#key offline}
			<path
				class="signal"
				d={route}
				pathLength="100"
				stroke="var(--blue)"
				stroke-width="6"
				stroke-linecap="round"
				stroke-dasharray="0.1 24.9"
			/>
		{/key}
		{#each [nodes[0], nodes.at(-1)] as [x, y]}
			<circle cx={x} cy={y} r="5" fill="var(--blue)" stroke="var(--paper)" stroke-width="3" />
		{/each}
	</svg>
	{#each names as name, i}
		<button
			type="button"
			class="relay"
			class:offline={offline === i + 1}
			style:left={nodes[i + 1][0] / 6 + '%'}
			style:top={nodes[i + 1][1] / 3.6 + '%'}
			aria-label={'Bypass ' + name + ' relay'}
			aria-pressed={offline === i + 1}
			title={offline === i + 1 ? 'Restore relay' : 'Take relay offline'}
			onclick={() => bypass(i + 1)}
		></button>
	{/each}
	<span class="status" class:sr-only={offline === null} role="status"
		>{offline === null ? 'All relays online' : `${names[offline - 1]} offline · Rerouted`}</span
	>
	<button
		class="shuffle"
		type="button"
		aria-label="Shuffle terrain"
		title="Shuffle terrain"
		onclick={shuffle}
	>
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
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		fill: none;
		pointer-events: none;
	}
	.signal {
		animation: transmit 4.5s linear;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.landscape:hover .signal {
			animation-iteration-count: infinite;
		}
	}
	@keyframes transmit {
		to {
			stroke-dashoffset: -100;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.signal {
			animation: none;
		}
	}
	.relay {
		position: absolute;
		transform: translate(-50%, -50%);
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	.relay::before {
		content: '';
		width: clamp(10px, 1vw, 14px);
		aspect-ratio: 1;
		background: var(--blue);
		border: 3px solid var(--paper);
		border-radius: 50%;
		box-shadow:
			0 0 0 1.5px var(--blue),
			0 0 0 4px var(--paper);
	}
	.relay:is(:hover, :focus-visible)::before {
		transform: scale(1.35);
	}
	.offline::before {
		background: var(--paper);
		outline: 1px dashed var(--blue);
		box-shadow: 0 0 0 4px var(--paper);
	}
	.status {
		position: absolute;
		bottom: 0;
		left: 2%;
		color: var(--blue);
		font: 12px var(--mono);
	}
	.shuffle {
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
	.shuffle:hover {
		background: var(--panel);
	}
	@media (max-width: 740px) {
		.landscape {
			width: min(100%, 400px);
			margin-inline: auto;
		}
	}
</style>
