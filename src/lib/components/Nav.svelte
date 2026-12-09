<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { NAME } from '#lib/site.js';

	let { isWorld = false } = $props();

	let path = $derived(page.url.pathname);
	let isProjects = $derived(path === '/' || path.startsWith('/projects'));
	let isLookslike = $derived(path.startsWith('/lookslike'));
	let theme = $state('light');

	function syncFavicon(next) {
		const favicon = document.getElementById('favicon');
		if (favicon) {
			favicon.href =
				next === 'dark' ? '/images/logos/favicon-dark.svg' : '/images/logos/favicon-light.svg';
		}
	}

	onMount(() => {
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

		const onMediaChange = (e) => {
			let stored = null;
			try {
				stored = localStorage.getItem('theme');
			} catch {}
			if (stored !== 'dark' && stored !== 'light') {
				const next = e.matches ? 'dark' : 'light';
				theme = next;
				document.documentElement.dataset.theme = next;
				syncFavicon(next);
			}
		};

		media.addEventListener('change', onMediaChange);
		return () => media.removeEventListener('change', onMediaChange);
	});

	function toggleTheme() {
		const next = theme === 'dark' ? 'light' : 'dark';
		theme = next;
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem('theme', next);
		} catch {}
		syncFavicon(next);
	}
</script>

<header class="site-header">
	<nav class="site-nav" aria-label="Main navigation">
		<div class="site-container nav-inner">
			<a class="brand" href="/">{NAME}</a>
			<div class="nav-links">
				<a href="/#projects" aria-current={isProjects ? 'page' : undefined}>Projects</a><a
					href="/lookslike"
					aria-current={isLookslike ? 'page' : undefined}>Lookslike</a
				><a href="/about" aria-current={path === '/about' ? 'page' : undefined}>About</a
				>{#if !isWorld}<button
						type="button"
						class="theme-toggle"
						onclick={toggleTheme}
						aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
						title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
					>
						{#if theme === 'dark'}
							<svg
								class="theme-icon"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
							</svg>
						{:else}
							<svg
								class="theme-icon"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<circle cx="12" cy="12" r="4" />
								<path d="M12 2v2" />
								<path d="M12 20v2" />
								<path d="m4.93 4.93 1.41 1.41" />
								<path d="m17.66 17.66 1.41 1.41" />
								<path d="M2 12h2" />
								<path d="M20 12h2" />
								<path d="m6.34 17.66-1.41 1.41" />
								<path d="m19.07 4.93-1.41 1.41" />
							</svg>
						{/if}
						<span class="theme-label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
					</button>{/if}
			</div>
		</div>
	</nav>
</header>
