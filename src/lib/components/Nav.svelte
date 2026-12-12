<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { NAME, RESUME_URL } from '#lib/site.js';
	import Icon from './Icon.svelte';

	let path = $derived(page.url.pathname);
	let isProjects = $derived(
		path === '/' || path.startsWith('/projects') || path.startsWith('/lookslike')
	);
	let dark = $state(false);
	let label = $derived(`Switch to ${dark ? 'light' : 'dark'} theme`);

	onMount(() => {
		const root = document.documentElement;
		// theme-init applies the saved or system theme before the first paint.
		const sync = () => (dark = root.dataset.theme === 'dark');
		sync();
		const observer = new MutationObserver(sync);
		observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
		return () => observer.disconnect();
	});

	function toggleTheme() {
		const theme = dark ? 'light' : 'dark';
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem('theme', theme);
		} catch {}
	}
</script>

<header id="top">
	<nav class="site-container" aria-label="Main navigation">
		<a class="brand" href="/" aria-label="{NAME} home">
			<svg width="57" height="32" viewBox="0 0 57 32" fill="currentColor" aria-hidden="true">
				<path
					fill-rule="evenodd"
					d="M0 29V3h12.5a9.5 9.5 0 1 1 0 19H7v7zm7-13h4.8a3.5 3.5 0 1 0 0-7H7zM24 29V3h6.3L41 17.7V3h6.8v26h-6.3L30.8 14.3V29z"
				/>
				<path fill="var(--blue)" d="M51 23h6v6h-6z" />
			</svg>
			{#if path !== '/'}<span>{NAME}</span>{/if}
		</a>
		<a href="/#projects" aria-current={isProjects ? 'location' : undefined}>Projects</a>
		<a href="/about" aria-current={path === '/about' ? 'page' : undefined}>About</a>
		<a href={RESUME_URL} target="_blank" rel="noopener noreferrer" aria-label="Résumé (PDF)"
			>Résumé <Icon name="external" size={15} /></a
		>
		<button
			class="theme-toggle js-only"
			type="button"
			onclick={toggleTheme}
			aria-label={label}
			title={label}
		>
			<Icon name={dark ? 'sun' : 'moon'} size={20} />
		</button>
	</nav>
</header>

<style>
	nav,
	a,
	button {
		display: flex;
		align-items: center;
	}
	nav {
		min-height: 86px;
		gap: clamp(18px, 2.65vw, 40px);
		border-bottom: 1px solid var(--line);
		font-size: 15px;
		font-weight: 500;
	}
	a {
		gap: 5px;
		min-height: 44px;
	}
	.brand {
		margin-right: auto;
	}
	.brand span {
		margin-left: 9px;
		font-size: 17px;
		font-weight: 580;
		letter-spacing: -0.03em;
	}
	.brand svg {
		width: 51px;
	}
	a[aria-current] {
		color: var(--blue);
	}
	.theme-toggle {
		justify-content: center;
		margin-inline: -8px -10px;
		width: 44px;
		height: 44px;
		position: relative;
	}
	.theme-toggle::before {
		content: '';
		position: absolute;
		left: -8px;
		height: 18px;
		border-left: 1px solid var(--line);
	}
	@media (max-width: 600px) {
		nav {
			min-height: 68px;
			font-size: 14px;
			gap: clamp(9px, 3.65vw, 20px);
		}
		.brand span {
			display: none;
		}
		.brand svg {
			width: 42px;
		}
		.theme-toggle::before {
			display: none;
		}
		a {
			gap: 2px;
		}
	}
</style>
