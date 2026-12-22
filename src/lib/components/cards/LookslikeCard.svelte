<script>
	import { goto } from '$app/navigation';
	import Icon from '#lib/components/Icon.svelte';
	import { MAX_SERVER_LABEL_LENGTH, parseDomain } from '#lib/lookalike/variants.js';
	import { showcase } from '#lib/lookalike/showcase.js';

	const EXAMPLE = parseDomain('nordquist.me');
	let input = $state('');
	let typed = $derived(parseDomain(input, { maxLabelLength: MAX_SERVER_LABEL_LENGTH }));
	let shown = $derived(typed.error ? EXAMPLE : typed);
	let variants = $derived(showcase(shown));
	let longest = $derived(
		Math.max(...variants.map((v) => [...v.before, ...v.changed, ...v.after].length))
	);

	function scan(event) {
		event.preventDefault();
		goto(`/lookslike/${encodeURIComponent(shown.domain)}`);
	}
</script>

{#snippet lookalike({ before, changed, after })}
	<li>{before}<b>{changed}</b>{after}</li>
{/snippet}

<div class="card" style:--longest={longest}>
	<ul aria-label="Lookalikes of {shown.domain}">
		{#each variants.slice(0, 2) as variant}{@render lookalike(variant)}{/each}
		<li class="original">{shown.domain}</li>
		{#each variants.slice(2) as variant}{@render lookalike(variant)}{/each}
	</ul>
	<form action="/lookslike" onsubmit={scan}>
		<input
			name="domain"
			type="text"
			bind:value={input}
			placeholder="Try your own domain"
			aria-label="Domain to find lookalikes of"
			autocomplete="off"
			autocapitalize="none"
			spellcheck="false"
			enterkeyhint="go"
		/>
		<button type="submit" aria-label="Open {shown.domain} in the scanner"
			><Icon name="arrow" size={18} /></button
		>
	</form>
</div>

<style>
	.card {
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 5cqw;
		background: #173ed9;
		color: #fff;
	}
	ul {
		flex-grow: 1;
		display: grid;
		align-content: center;
		justify-content: center;
		/* Shrinks to fit long names; Geist Mono is about 0.55em per character here. */
		font: 500 min(6.2cqw, 88cqw / var(--longest) / 0.55) / 1.42 var(--mono);
		letter-spacing: -0.05em;
		white-space: nowrap;
	}
	li {
		color: #c9d6ff;
	}
	.original,
	b {
		color: #fff;
	}
	b {
		font-weight: inherit;
		border-bottom: 2px solid;
	}
	form {
		display: flex;
		width: min(100%, 340px);
		margin-inline: auto;
		border-radius: 8px;
		background: #ffffff24;
	}
	form:focus-within {
		background: #ffffff33;
		outline: 2px solid #fff;
	}
	input {
		flex: 1;
		min-width: 0;
		height: 44px;
		padding-inline: 14px;
		background: none;
		color: inherit;
		font: 16px var(--mono);
		letter-spacing: -0.03em;
	}
	input:focus {
		outline: none;
	}
	input::placeholder {
		color: #dbe3ff;
		opacity: 1;
	}
	button {
		display: grid;
		place-items: center;
		width: 44px;
		border-radius: 8px;
	}
	button:where(:enabled):hover {
		color: #173ed9;
		background: #fff;
	}
</style>
