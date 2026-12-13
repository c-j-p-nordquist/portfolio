<script>
	import { onMount, tick } from 'svelte';
	import Icon from './Icon.svelte';
	import { spheres, radius, drawVenn, wireframe } from '#lib/venn.js';

	const regions = [
		{ areas: [0], title: 'Provisioning Kubernetes clusters', href: '/about#cluster-provisioning' },
		{ areas: [1], title: 'Checking lookalike domains', href: '/lookslike' },
		{ areas: [2], title: 'Investigating VPN connectivity issues', href: '/about#vpn-connectivity' },
		{
			areas: [0, 1],
			x: 227,
			y: 230,
			title: 'Verifying a GitOps installation',
			href: '/projects/gitops-bootstrap'
		},
		{
			areas: [0, 2],
			x: 373,
			y: 230,
			title: 'Releasing software across 150+ data centres',
			href: '/about#release-decisions'
		},
		{
			areas: [1, 2],
			x: 300,
			y: 354,
			title: 'Sharing files with end-to-end encryption',
			href: '/projects/beam'
		},
		{
			areas: [0, 1, 2],
			x: 300,
			y: 269,
			title: 'Redesigning the ExpressVPN office networks',
			href: '/about#expressvpn-infrastructure'
		}
	];
	function clip(i) {
		return `ellipse(${radius / 6}% ${radius / 4.7}% at ${spheres[i].x / 6}% ${spheres[i].y / 4.7}%)`;
	}
	let canvas;
	let example;
	let selected = $state.raw(null);
	let preview = $state.raw(null);
	let current = $derived(selected ?? preview);
	let grid;
	let turn = -0.42;
	let firstDraw = true;
	function redraw() {
		drawVenn(canvas, grid, current?.areas, turn);
	}
	async function select(region, event) {
		selected = selected === region ? null : region;
		preview = null;
		if (event.detail === 0 && selected) {
			await tick();
			example?.focus();
		}
	}
	$effect(() => {
		const target = current ? (regions.indexOf(current) + 1) * 0.12 : 0;
		const duration = firstDraw ? 2800 : 550;
		firstDraw = false;
		let frame;
		const start = performance.now();
		const from = turn;
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		function animate(now) {
			const t = reduced ? 1 : Math.min(1, (now - start) / duration);
			turn = from + (target - from) * t * (2 - t);
			redraw();
			if (t < 1 && from !== target) frame = requestAnimationFrame(animate);
		}
		frame = requestAnimationFrame(animate);
		return () => cancelAnimationFrame(frame);
	});
	onMount(() => {
		grid = wireframe();
		const resize = new ResizeObserver(redraw);
		resize.observe(canvas);
		const theme = new MutationObserver(redraw);
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		return () => {
			resize.disconnect();
			theme.disconnect();
		};
	});
</script>

<div class="expertise js-only">
	<div class="diagram" role="group" aria-label="Explore my work by discipline">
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
						onpointerenter={(e) => {
							if (e.pointerType === 'mouse') preview = region;
						}}
						onpointerleave={() => (preview = null)}
						onfocus={(e) => {
							if (e.currentTarget.matches(':focus-visible')) {
								selected = null;
								preview = region;
							}
						}}
						onblur={() => (preview = null)}
						onclick={(event) => select(region, event)}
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
	<div class="example" aria-live="polite">
		{#if selected}
			<a bind:this={example} href={selected.href}
				>{selected.title} <Icon name="arrow" size={16} /></a
			>
		{:else if preview}
			<span class="preview">{preview.title}</span>
		{:else}
			<span>Select a region to explore my work</span>
		{/if}
	</div>
</div>

<style>
	.expertise {
		min-width: 0;
		width: min(100%, 510px);
		justify-self: center;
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
	.example {
		display: grid;
		place-items: center;
		min-height: 44px;
		text-align: center;
		color: var(--muted);
		font: 12px var(--mono);
	}
	.preview {
		font: 500 14px var(--body-font);
		color: var(--ink);
	}
	a {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		color: var(--blue);
		min-height: 44px;
		font: 500 14px var(--body-font);
	}
	a:hover {
		text-decoration: underline;
	}
	@media (max-width: 740px) {
		.expertise {
			max-width: 400px;
			margin: auto;
		}
	}
</style>
