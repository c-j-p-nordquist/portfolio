<script>
	import { CHARACTERS } from '#lib/data/inkCharacters.js';

	const { strokes, drawing } = CHARACTERS[0];
	const SAMPLES = 48;
	const REACH = 26; // How far from the stroke the pointer may stray, in grid units.

	let progress = $state(strokes.map(() => 0));
	let tracing = $state(false);
	let paths = $state([]);
	let svg;
	let points;
	let moved = false;
	let current = $derived(progress.findIndex((p) => p < 1));
	let finished = $derived(current === -1);

	function sample() {
		points ??= paths.map((path) => {
			const length = path.getTotalLength();
			return Array.from({ length: SAMPLES + 1 }, (_, i) =>
				path.getPointAtLength((length * i) / SAMPLES)
			);
		});
		return points[current];
	}

	function start(event) {
		moved = false;
		// Touch keeps scrolling the page, so there a tap writes the whole stroke instead.
		tracing = event.pointerType !== 'touch' && event.button === 0 && !finished;
		if (tracing) event.currentTarget.setPointerCapture(event.pointerId);
	}

	function trace(event) {
		if (!tracing || finished) return;
		const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(
			svg.getScreenCTM().inverse()
		);
		const stroke = sample();
		const from = Math.round(progress[current] * SAMPLES);
		for (let i = Math.min(from + 10, SAMPLES); i > from; i--) {
			if (Math.hypot(stroke[i].x - at.x, stroke[i].y - at.y) > REACH) continue;
			moved = true;
			progress[current] = i >= SAMPLES - 2 ? 1 : i / SAMPLES;
			break;
		}
	}

	function write() {
		tracing = false;
		if (moved) return void (moved = false);
		if (finished) progress = strokes.map(() => 0);
		else progress[current] = 1;
	}
</script>

<div class="scene">
	<button
		type="button"
		class:tracing
		class:finished
		onpointerdown={start}
		onpointermove={trace}
		onpointerup={() => (tracing = false)}
		onpointercancel={() => (tracing = false)}
		onclick={write}
	>
		<svg bind:this={svg} viewBox="0 0 200 200" aria-hidden="true">
			<g class="grid">
				<rect x="6" y="6" width="188" height="188" rx="8" />
				<path d="M6 100H194M100 6V194M6 6 194 194M194 6 6 194" />
			</g>
			<g class="strokes">
				{#each strokes as d, i}
					<path class="ghost" class:next={i === current} {d} bind:this={paths[i]} />
				{/each}
				{#each strokes as d, i}
					<path
						class="ink"
						{d}
						pathLength="1"
						style:stroke-dashoffset={1 - progress[i]}
						style:opacity={progress[i] ? 1 : 0}
					/>
				{/each}
			</g>
			{#if finished}
				{#each drawing as d}
					<path class="glow" {d} pathLength="1" />
					<path class="ridge" {d} pathLength="1" />
				{/each}
			{/if}
		</svg>
		<span class="prompt" aria-live="polite">
			{#if finished}
				<span lang="zh-Hant">山</span> shān, mountain. Write it again
			{:else}
				Trace or tap to write <span lang="zh-Hant">山</span>, stroke {current + 1} of {strokes.length}
			{/if}
		</span>
	</button>
</div>

<style>
	.scene {
		display: grid;
		place-items: center;
		height: 100%;
		background: radial-gradient(circle at 50% 45%, #38215f, #160f2a 72%);
	}
	button {
		display: grid;
		justify-items: center;
		gap: 2.4cqw;
		padding: 2cqw;
		border-radius: 12px;
		color: #d9cfee;
		cursor: crosshair;
		user-select: none;
		-webkit-user-select: none;
	}
	button:where(:enabled):hover {
		color: #fff;
	}
	.finished {
		cursor: pointer;
	}
	svg {
		width: 49cqw;
	}
	.prompt {
		font-size: 14px;
		line-height: 1.4;
	}
	path,
	rect {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.grid {
		stroke: #ffffff2b;
	}
	.grid path {
		stroke-dasharray: 4 5;
	}
	.strokes {
		transition:
			opacity 500ms,
			transform 500ms;
		transform-origin: center;
	}
	.finished .strokes {
		opacity: 0.12;
		transform: scale(0.94);
	}
	.ghost {
		stroke: #ffffff1f;
		stroke-width: 15;
	}
	.ghost.next {
		stroke: #e9c46a59;
	}
	.ink {
		stroke: #f6ecd2;
		stroke-width: 15;
		stroke-dasharray: 1 1;
		transition: stroke-dashoffset 380ms ease-out;
	}
	.tracing .ink {
		transition: none;
	}
	.ridge,
	.glow {
		stroke: #9fd08a;
		stroke-width: 3.5;
		stroke-dasharray: 1 1;
		animation: draw 1.1s 250ms ease-out backwards;
	}
	.glow {
		stroke-width: 12;
		opacity: 0.2;
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			opacity: 0;
		}
	}
</style>
