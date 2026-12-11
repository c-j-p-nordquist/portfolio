<script>
	import { NAME, EMAIL, COMPANY_NAME, ORG_NUMBER } from '#lib/site.js';
	import Icon from './Icon.svelte';
</script>

<footer class="site-container">
	<div>
		<a href="mailto:{EMAIL}">{EMAIL} <Icon name="external" size={16} /></a>
		<a href="#top">Back to top <Icon name="up" size={16} /></a>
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
