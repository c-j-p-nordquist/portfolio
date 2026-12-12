<script>
	import { EMAIL, GITHUB_URL, LINKEDIN_URL } from '#lib/site.js';
	import Icon from './Icon.svelte';
</script>

<div class="contacts">
	<a href="mailto:{EMAIL}"><Icon name="mail" size={19} />Email</a>
	<a href={GITHUB_URL}><Icon name="github" size={19} />GitHub</a>
	<a href={LINKEDIN_URL}><Icon name="linkedin" size={19} />LinkedIn</a>
</div>

<style>
	.contacts {
		display: flex;
		flex-wrap: wrap;
		gap: 0 clamp(20px, 2.1vw, 32px);
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		font-size: 15px;
		font-weight: 500;
	}
</style>
