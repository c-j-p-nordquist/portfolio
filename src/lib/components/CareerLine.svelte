<script>
	import { workHistory } from '#lib/data/workHistory.js';

	// Each bar is as long as the time spent in the role, oldest first.
	const MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec';
	function toMonth(text) {
		if (text === 'Present') {
			const now = new Date();
			return now.getFullYear() * 12 + now.getMonth();
		}
		const [month, year] = text.split(' ');
		return year * 12 + MONTHS.indexOf(month) / 3;
	}

	const roles = workHistory
		.map((job) => {
			const [from, to] = job.period.split(' – ').map(toMonth);
			return { ...job, months: to - from, year: Math.floor(from / 12) };
		})
		.reverse();
</script>

<nav aria-label="Roles by date">
	<ol>
		{#each roles as role, i}
			<li
				style:flex-grow={role.months}
				style:--strength="{8 + i * 8}%"
				class:current={role.period.endsWith('Present')}
			>
				<a href="#{role.id}" aria-label="{role.company}, {role.position}, {role.period}">
					<span class="company"
						>{role.company.replace(' Communications', '').replace(' AB', '')}</span
					>
					<span class="year">{role.year}</span>
				</a>
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol {
		display: flex;
		gap: 3px;
		height: 104px;
	}
	li {
		flex: 0 1 0;
		min-width: 0;
		min-height: 0;
	}
	a {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: 100%;
		padding: 12px;
		border-radius: 6px;
		background: color-mix(in srgb, var(--blue) var(--strength), var(--paper));
		color: var(--ink);
		line-height: 1.3;
	}
	.current a {
		background: var(--blue);
		color: var(--paper);
	}
	a:hover {
		background: var(--ink);
		color: var(--paper);
	}
	.company {
		font-size: 16px;
		font-weight: 550;
		letter-spacing: -0.02em;
	}
	.year {
		font: 13px var(--mono);
	}
	@media (max-width: 1000px) {
		.company {
			font-size: 14px;
			letter-spacing: -0.03em;
		}
		a {
			padding: 10px 8px;
		}
	}
	/* On narrow screens the bars stack and their height carries the time. */
	@media (max-width: 800px) {
		ol {
			flex-direction: column;
			height: 440px;
		}
		a {
			flex-direction: row;
			padding: 6px 14px;
		}
		.company {
			font-size: 16px;
		}
	}
</style>
