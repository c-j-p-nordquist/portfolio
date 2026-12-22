<script>
	import { NAME, EMAIL, COMPANY_NAME, ORG_NUMBER, SITE_URL } from '#lib/site.js';
	import ConnectionLine from './ConnectionLine.svelte';
	import Icon from './Icon.svelte';

	const HOST = new URL(SITE_URL).host;
</script>

<footer class="site-container">
	<div>
		<a href="mailto:{EMAIL}">{EMAIL} <Icon name="external" size={16} /></a>
		<a href="#top">Back to top <Icon name="up" size={16} /></a>
	</div>
	<div class="wire">
		<ConnectionLine />
		<p>Also available as <code>curl {HOST}</code></p>
	</div>
	<div class="credits">
		<span>© {new Date().getFullYear()} {NAME}</span>
		<span>{COMPANY_NAME} · Org.nr {ORG_NUMBER}</span>
	</div>
</footer>

<style>
	footer {
		border-top: 1px solid var(--line);
		padding-block: 24px 36px;
	}
	div,
	a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
	}
	a {
		font-size: 15px;
		font-weight: 500;
		min-height: 44px;
	}
	.wire {
		flex-wrap: wrap;
		gap: 0 24px;
		margin-top: 14px;
		font: 13px/1.6 var(--mono);
		letter-spacing: -0.02em;
		color: var(--muted);
	}
	code {
		font: inherit;
		color: var(--ink);
		user-select: all;
	}
	.credits {
		flex-wrap: wrap;
		margin-top: 14px;
		font-size: 13px;
		color: var(--muted);
	}
	@media (max-width: 370px) {
		a {
			font-size: 13px;
		}
	}
</style>
