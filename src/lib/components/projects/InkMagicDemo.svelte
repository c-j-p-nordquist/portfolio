<script>
	import { onDestroy } from 'svelte';
	import { CHARACTERS } from '#lib/data/inkCharacters.js';

	let selectedIdx = $state(0);
	let strokeStep = $state(0);
	let soundEnabled = $state(true);
	let audioCtx = null;

	let active = $derived(CHARACTERS[selectedIdx]);
	let isRevealed = $derived(strokeStep >= active.strokes.length);

	function getAudioContext() {
		if (typeof window === 'undefined') return null;
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) return null;
		if (!audioCtx || audioCtx.state === 'closed') {
			audioCtx = new Ctx();
		}
		if (audioCtx.state === 'suspended') {
			audioCtx.resume().catch(() => {});
		}
		return audioCtx;
	}

	onDestroy(() => {
		if (audioCtx && audioCtx.state !== 'closed') {
			audioCtx.close().catch(() => {});
		}
		audioCtx = null;
	});

	function playNote(freq, isChord = false) {
		if (!soundEnabled) return;
		try {
			const ctx = getAudioContext();
			if (!ctx) return;
			const freqs = isChord ? [freq, freq * 1.25, freq * 1.5] : [freq];

			freqs.forEach((f, idx) => {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.type = 'sine';
				const startAt = ctx.currentTime + idx * 0.06;
				osc.frequency.setValueAtTime(f, startAt);
				gain.gain.setValueAtTime(0.001, startAt);
				gain.gain.exponentialRampToValueAtTime(0.11, startAt + 0.03);
				gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.55);
				osc.connect(gain);
				gain.connect(ctx.destination);
				osc.start(startAt);
				osc.stop(startAt + 0.58);
			});
		} catch {
			// Ignore audio context restrictions
		}
	}

	function selectCharacter(idx) {
		selectedIdx = idx;
		strokeStep = 0;
	}

	function advanceStroke() {
		if (strokeStep < active.strokes.length) {
			const note = active.notes[strokeStep] ?? 329.63;
			strokeStep += 1;
			playNote(note, strokeStep === active.strokes.length);
		} else {
			strokeStep = 0;
		}
	}
</script>

<div
	id="demo"
	class="ink-specimen"
	role="region"
	aria-label="Interactive stroke-to-meaning demo for Ink Magic"
>
	<div class="ink-header">
		<div>
			<p class="eyebrow">Writing practice</p>
			<p class="ink-sub">
				Click or tap the <span lang="zh-Hant">米字格</span> grid to write each stroke. After the last
				one, the ink turns into a drawing.
			</p>
		</div>
		<div class="ink-tabs" role="group" aria-label="Select character">
			{#each CHARACTERS as item, idx}
				<button
					type="button"
					class="char-tab"
					class:active={selectedIdx === idx}
					aria-pressed={selectedIdx === idx}
					onclick={() => selectCharacter(idx)}
				>
					<span class="tab-hanzi" lang="zh-Hant">{item.char}</span>
					<span class="tab-meaning">{item.meaning}</span>
				</button>
			{/each}
			<button
				type="button"
				class="char-tab audio-toggle"
				aria-pressed={soundEnabled}
				onclick={() => (soundEnabled = !soundEnabled)}
			>
				{soundEnabled ? 'Sound on' : 'Sound off'}
			</button>
		</div>
	</div>

	<div class="ink-body">
		<button type="button" class="mizige-stage" onclick={advanceStroke}>
			<svg viewBox="0 0 200 200" class="mizige-svg" aria-hidden="true">
				<!-- Classic 米字格 practice guide lines -->
				<rect x="6" y="6" width="188" height="188" rx="6" class="grid-border" />
				<line x1="6" y1="100" x2="194" y2="100" class="grid-guide" />
				<line x1="100" y1="6" x2="100" y2="194" class="grid-guide" />
				<line x1="6" y1="6" x2="194" y2="194" class="grid-guide diagonal" />
				<line x1="194" y1="6" x2="6" y2="194" class="grid-guide diagonal" />

				<!-- Ghost guide strokes -->
				{#each active.strokes as d, sIdx}
					<path
						{d}
						class="ghost-stroke"
						class:next-hint={sIdx === strokeStep && !isRevealed}
						class:faded={isRevealed}
					/>
				{/each}

				<!-- Drawn ink strokes -->
				{#each active.strokes.slice(0, strokeStep) as d}
					<path {d} class="drawn-stroke" class:morphed={isRevealed} />
				{/each}

				<!-- Pictographic line drawing reveal -->
				{#if isRevealed}
					<g class="reveal-drawing" style="--char-accent: {active.accent}">
						{#each active.drawing as d}
							<path {d} class="meaning-path" />
						{/each}
					</g>
				{/if}
			</svg>
			<span class="stage-prompt eyebrow" aria-live="polite">
				{#if isRevealed}
					<span aria-hidden="true">★</span> Revealed {active.meaning} · Tap to trace again
				{:else}
					Tap to write stroke {strokeStep + 1} of {active.strokes.length}
					<span class="sr-only">for {active.char}</span>
				{/if}
			</span>
		</button>

		<div class="ink-details">
			<div class="char-meta">
				<span class="big-char" lang="zh-Hant">{active.char}</span>
				<div>
					<h3>{active.meaning}</h3>
					<p class="eyebrow">
						Mandarin {active.pinyin} <span aria-hidden="true">/</span> Cantonese {active.jyutping}
					</p>
				</div>
			</div>

			<div class="vocab-list">
				<p class="eyebrow">Example words</p>
				<div class="vocab-cards">
					{#each active.words as w}
						<div class="vocab-card" class:unlocked={isRevealed}>
							<span class="vocab-hanzi" lang="zh-Hant">{w.hanzi}</span>
							<div class="vocab-meta">
								<div class="vocab-gloss">{w.gloss}</div>
								<div class="vocab-reading">{w.reading}</div>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<p class="example-sentence">
				<span lang="zh-Hant">{active.sentenceZh}</span> ({active.sentenceEn})
			</p>

			<div class="ink-actions">
				<button type="button" class="stroke-btn" onclick={advanceStroke}>
					{#if isRevealed}
						Practice <span lang="zh-Hant">{active.char}</span> again
						<span aria-hidden="true">↺</span>
					{:else}
						Write stroke {strokeStep + 1} of {active.strokes.length}
						<span aria-hidden="true">→</span>
					{/if}
				</button>
			</div>
		</div>
	</div>
</div>

<style>
	.ink-specimen {
		margin-block: 2.2em;
		scroll-margin-top: 24px;
		border: 1px solid var(--line);
		border-radius: 6px;
		background: var(--panel);
		overflow: hidden;
	}
	@media (min-width: 1120px) {
		.ink-specimen {
			margin-inline: -120px;
		}
	}
	.ink-header {
		padding: 18px 20px;
		border-bottom: 1px solid var(--line);
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 14px;
	}
	.ink-sub {
		font-size: 14px;
		line-height: 1.5;
		color: var(--muted);
		margin-top: 4px !important;
	}
	.ink-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.char-tab {
		font-family: var(--body-font);
		font-size: 13px;
		line-height: 1;
		padding: 8px 12px;
		border-radius: 4px;
		border: 1px solid var(--line);
		background: var(--paper);
		color: var(--ink);
		display: inline-flex;
		align-items: center;
		gap: 7px;
		cursor: pointer;
	}
	.char-tab:hover {
		border-color: var(--ink);
	}
	.char-tab.active {
		border-color: var(--blue);
		background: color-mix(in srgb, var(--blue) 12%, var(--paper));
	}
	.char-tab.audio-toggle {
		color: var(--muted);
	}
	.tab-hanzi {
		font-size: 16px;
		font-weight: 700;
	}
	.ink-body {
		padding: 22px 20px;
		display: grid;
		grid-template-columns: 220px minmax(0, 1fr);
		gap: 26px;
		align-items: center;
	}
	.mizige-stage {
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: 6px;
		padding: 12px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		cursor: pointer;
		transition: border-color 0.2s;
	}
	.mizige-stage:hover {
		border-color: var(--blue);
	}
	.mizige-svg {
		width: 100%;
		max-width: 190px;
		height: auto;
	}
	.grid-border {
		fill: none;
		stroke: var(--line);
		stroke-width: 1.5;
	}
	.grid-guide {
		stroke: var(--line);
		stroke-width: 1;
		stroke-dasharray: 4 4;
	}
	.grid-guide.diagonal {
		opacity: 0.55;
	}
	.ghost-stroke {
		fill: none;
		stroke: color-mix(in srgb, var(--muted) 25%, transparent);
		stroke-width: 13;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition:
			opacity 0.3s,
			stroke 0.3s;
	}
	.ghost-stroke.next-hint {
		stroke: color-mix(in srgb, var(--blue) 35%, transparent);
	}
	.ghost-stroke.faded {
		opacity: 0.1;
	}
	.drawn-stroke {
		fill: none;
		stroke: var(--ink);
		stroke-width: 13;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition:
			opacity 0.35s,
			transform 0.35s;
		transform-origin: center;
	}
	.drawn-stroke.morphed {
		opacity: 0.14;
		transform: scale(0.92);
	}
	.meaning-path {
		fill: color-mix(in srgb, var(--char-accent) 14%, transparent);
		stroke: var(--char-accent);
		stroke-width: 5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.stage-prompt {
		font-size: 11px;
		text-align: center;
	}
	.ink-details {
		display: flex;
		flex-direction: column;
		gap: 14px;
		min-width: 0;
	}
	.char-meta {
		display: flex;
		align-items: center;
		gap: 14px;
	}
	.big-char {
		font-size: 40px;
		line-height: 1;
		font-weight: 700;
		color: var(--blue);
		flex-shrink: 0;
	}
	.char-meta h3 {
		font-family: var(--body-font);
		font-size: 20px;
		font-weight: 700;
		margin: 0 0 2px;
	}
	.vocab-cards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
		margin-top: 6px;
	}
	.vocab-card {
		padding: 10px 14px;
		border-radius: 4px;
		border: 1px solid var(--line);
		background: var(--paper);
		display: flex;
		align-items: center;
		gap: 12px;
		opacity: 1;
		transition: border-color 0.25s;
	}
	.vocab-card.unlocked {
		opacity: 1;
		border-color: var(--blue);
	}
	.vocab-hanzi {
		font-size: 22px;
		font-weight: 700;
		white-space: nowrap;
		flex-shrink: 0;
	}
	.vocab-meta {
		min-width: 0;
	}
	.vocab-gloss {
		font-size: 13.5px;
		font-weight: 600;
	}
	.vocab-reading {
		font:
			11px/1.35 'Geist Mono Variable',
			ui-monospace,
			monospace;
		color: var(--muted);
	}
	.example-sentence {
		font-size: 14.5px !important;
		color: var(--muted);
		margin: 0 !important;
	}
	.stroke-btn {
		font-family: var(--body-font);
		font-size: 14px;
		font-weight: 700;
		line-height: 1;
		padding: 11px 16px;
		border-radius: 4px;
		background: var(--blue);
		color: var(--paper);
		border: 0;
		cursor: pointer;
	}
	.stroke-btn:hover {
		filter: brightness(0.92);
	}
	@media (max-width: 860px) {
		.vocab-cards {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 640px) {
		.ink-body {
			grid-template-columns: 1fr;
		}
	}
</style>
