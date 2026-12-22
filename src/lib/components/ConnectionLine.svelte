<script>
	import { onMount } from 'svelte';

	let line;
	let text = $state('');

	onMount(() => {
		// Only ask when someone gets this far down.
		const observer = new IntersectionObserver(async ([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			try {
				const response = await fetch('/connection');
				if (!response.ok) return;
				const { city, http, tls, rtt } = await response.json();
				if (!city) return;
				const over = [http, tls].filter(Boolean).join(' and ');
				text = `Served to you from ${city}${over && ` over ${over}`}${rtt ? `, ${rtt} ms round trip` : ''}`;
			} catch {
				// Offline or blocked. The footer reads fine without it.
			}
		});
		observer.observe(line);
		return () => observer.disconnect();
	});
</script>

<p bind:this={line}>{text}</p>

<style>
	p {
		min-height: 1.6em;
	}
</style>
