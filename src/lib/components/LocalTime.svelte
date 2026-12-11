<script>
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	let time = $state('');
	onMount(() => {
		const formatter = new Intl.DateTimeFormat('en-GB', {
			hour: '2-digit',
			minute: '2-digit',
			timeZone: 'Europe/Stockholm',
			timeZoneName: 'short'
		});
		const tick = () => (time = formatter.format(new Date()));
		tick();
		const id = setInterval(tick, 10_000);
		return () => clearInterval(id);
	});
</script>

<p>
	<Icon name="pin" size={16} />Mantorp, Sweden
	{#if time}<span>{time}</span>{/if}
</p>

<style>
	p {
		display: flex;
		align-items: center;
		gap: 7px;
		color: var(--muted);
		font: 450 13px/1.5 var(--mono);
	}
	p :global(svg) {
		color: var(--blue);
	}
	span::before {
		content: '·';
		margin: 0 12px 0 4px;
	}
</style>
