<script>
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	import { spheres, radius, drawVenn, follow, wireframe } from '#lib/venn.js';
	import { regions } from '#lib/data/expertise.js';

	let { selected = $bindable(null) } = $props();

	function clip(i) {
		return `ellipse(${radius / 6}% ${radius / 4.7}% at ${spheres[i].x / 6}% ${spheres[i].y / 4.7}%)`;
	}
	let canvas;
	let lastButton;
	let preview = $state.raw(null);
	let current = $derived(preview ?? selected);
	let globes;
	// Where the visitor is pointing and how far they have scrolled, in radians.
	let pointer = { turn: 0, pitch: 0 };
	let scrolled = 0;
	function aim() {
		const region = current ? (regions.indexOf(current) + 1) * 0.12 : 0;
		globes?.aim({ turn: region + pointer.turn + scrolled, pitch: pointer.pitch });
	}
	function select(region, button) {
		lastButton = button;
		selected = selected === region ? null : region;
		preview = null;
	}

	function reset() {
		selected = null;
		lastButton?.focus({ preventScroll: true });
		preview = null;
	}

	// The dimmed spheres need a redraw even when the target angle hasn't changed.
	$effect(() => {
		current;
		aim();
	});
	onMount(() => {
		const grid = wireframe();
		globes = follow(({ turn, pitch }) => drawVenn(canvas, grid, current?.areas, turn, pitch), {
			ease: 0.045
		});
		if (!globes.reduced) globes.now.turn = -1.1;
		aim();

		const point = (event) => {
			if (event.pointerType !== 'mouse' || scrollY > innerHeight) return;
			pointer = {
				turn: (event.clientX / innerWidth - 0.5) * 0.7,
				pitch: (0.5 - event.clientY / innerHeight) * 0.35
			};
			aim();
		};
		const scroll = () => {
			if (scrollY > innerHeight) return;
			scrolled = scrollY * 0.0016;
			aim();
		};
		if (!globes.reduced) {
			addEventListener('pointermove', point, { passive: true });
			addEventListener('scroll', scroll, { passive: true });
		}
		const resize = new ResizeObserver(globes.redraw);
		resize.observe(canvas);
		const theme = new MutationObserver(globes.redraw);
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		return () => {
			globes.stop();
			removeEventListener('pointermove', point);
			removeEventListener('scroll', scroll);
			resize.disconnect();
			theme.disconnect();
		};
	});
</script>

<div class="expertise js-only">
	<div class="diagram" role="group" aria-label="Areas of expertise">
		<canvas bind:this={canvas} width="600" height="470" aria-hidden="true"></canvas>
		<svg viewBox="0 0 600 470" aria-hidden="true">
			<path d="M300 24V40 M70 184H104L143 208 M530 184H496L457 208" />
			{#each [[300, 40], [143, 208], [457, 208]] as [x, y]}
				<circle cx={x} cy={y} r="4" />
			{/each}
		</svg>
		<!-- Nested circular clips make the actual overlaps clickable. Smaller regions sit on top. -->
		{#each regions as region}
			{@const [a, b, c] = region.areas}
			{@const label = region.areas.map((i) => spheres[i].name).join(' + ')}
			<div class="layer" style:clip-path={b !== undefined ? clip(b) : null}>
				<div class="layer" style:clip-path={c !== undefined ? clip(c) : null}>
					<button
						id={'region-' + region.areas.join('')}
						class="area"
						type="button"
						style:clip-path={clip(a)}
						aria-label={label}
						aria-pressed={selected === region}
						aria-controls="expertise-copy"
						onpointerenter={(e) => {
							if (e.pointerType === 'mouse') preview = region;
						}}
						onpointerleave={() => (preview = null)}
						onfocus={(e) => {
							if (e.currentTarget.matches(':focus-visible')) {
								preview = region;
							}
						}}
						onblur={() => (preview = null)}
						onclick={(event) => select(region, event.currentTarget)}
					>
					</button>
				</div>
			</div>
			{#if region.x}
				<span
					class="dot"
					class:active={current === region}
					style:left={region.x / 6 + '%'}
					style:top={region.y / 4.7 + '%'}
				></span>
			{:else}
				<label
					for={'region-' + a}
					class="label"
					class:active={current?.areas.includes(a)}
					onpointerenter={(e) => {
						if (e.pointerType === 'mouse') preview = region;
					}}
					onpointerleave={() => (preview = null)}>{label}</label
				>
			{/if}
		{/each}
	</div>
	<div class="caption">
		{#if selected}
			<button class="reset" type="button" onclick={reset}
				><Icon name="back" size={16} />Back to introduction</button
			>
		{:else}
			<span>{preview?.title ?? 'Select a region to explore my expertise'}</span>
		{/if}
	</div>
</div>

<style>
	.expertise {
		min-width: 0;
		width: min(100%, 640px);
		justify-self: end;
	}
	.diagram {
		position: relative;
		container-type: inline-size;
	}
	canvas {
		width: 100%;
		aspect-ratio: 600/470;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		pointer-events: none;
	}
	path {
		stroke: var(--blue);
		stroke-width: 1;
		opacity: 0.65;
		fill: none;
	}
	circle {
		stroke: var(--paper);
		stroke-width: 1.5;
		fill: var(--blue);
	}
	.layer,
	.area {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.layer {
		pointer-events: none;
	}
	.area {
		pointer-events: auto;
	}
	.area:focus-visible {
		outline: none;
		background: color-mix(in srgb, var(--blue) 20%, transparent);
	}
	.diagram:has(:focus-visible) .active {
		outline: 2px solid var(--ink);
		outline-offset: 4px;
	}
	.dot {
		position: absolute;
		transform: translate(-50%, -50%);
		width: clamp(7px, 1.8cqw, 10px);
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--blue);
		box-shadow:
			0 0 0 3px var(--paper),
			0 0 0 4px var(--blue);
		pointer-events: none;
	}
	.dot.active {
		transform: translate(-50%, -50%) scale(1.3);
	}
	.label {
		position: absolute;
		cursor: pointer;
		font: 480 clamp(11px, 2.7cqw, 14px) var(--mono);
		color: var(--ink);
		padding: 6px;
		top: calc(39% - 32px);
		background: var(--paper);
	}
	.label.active {
		color: var(--blue);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.label:nth-of-type(1) {
		top: 0;

		left: 50%;
		transform: translate(-50%, -20%);
	}
	.label:nth-of-type(2) {
		left: 12%;
		transform: translateX(-50%);
	}
	.label:nth-of-type(3) {
		right: 12%;
		transform: translateX(50%);
	}
	.caption {
		display: grid;
		place-items: center;
		min-height: 44px;
		text-align: center;
		color: var(--muted);
		font: 12px var(--mono);
	}
	.reset {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		color: var(--blue);
	}
	.reset:hover {
		text-decoration: underline;
	}
	@media (max-width: 740px) {
		.expertise {
			max-width: 400px;
			margin: auto;
		}
	}
</style>
