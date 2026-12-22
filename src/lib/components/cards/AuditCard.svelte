<script>
	// The checks from `akd verify` on a freshly installed cluster. They run again when the
	// card is hovered.
	let { active = false, label } = $props();

	const CHECKS = [
		[true, 'Running images match the lock'],
		[true, 'Restricted Pod Security is enforced'],
		[true, 'No external platform services'],
		[false, 'Traffic is denied by default'],
		[false, 'Argo CD’s admin account is disabled'],
		[false, 'Default project grants no permissions']
	];
	let done = $state(CHECKS.length + 1);

	$effect(() => {
		if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		done = 0;
		const timer = setInterval(() => {
			if (++done > CHECKS.length) clearInterval(timer);
		}, 190);
		return () => {
			clearInterval(timer);
			done = CHECKS.length + 1;
		};
	});
</script>

<div class="scene" role="img" aria-label={label}>
	<div class="window">
		<div class="bar"><i></i><i></i><i></i>akd verify<span>READ-ONLY</span></div>
		<div class="log">
			<p>$ <b>akd verify --context default</b></p>
			<p>Installed: argo-cd</p>
			<div class="checks">
				{#each CHECKS as [pass, text], i}
					<p class={i < done ? (pass ? 'pass' : 'fail') : 'waiting'}>
						<span>{i < done ? (pass ? 'PASS' : 'FAIL') : '····'}</span>{text}
					</p>
				{/each}
			</div>
			<p class="total" class:waiting={done <= CHECKS.length}>
				<b>3 of 6 checks passed</b><span>exit 4</span>
			</p>
		</div>
	</div>
</div>

<style>
	.scene {
		display: grid;
		place-items: center;
		height: 100%;
		background-color: #071530;
		background-image:
			radial-gradient(ellipse at 75% 15%, #165cc766, transparent 75%),
			linear-gradient(#193256 1px, transparent 1px),
			linear-gradient(90deg, #193256 1px, transparent 1px);
		background-size:
			cover,
			4cqw 4cqw,
			4cqw 4cqw;
		font: 2.13cqw/1.7 var(--mono);
		letter-spacing: 0;
		color: #b2c2d8;
	}
	.window {
		width: 83.5%;
		background: #091528;
		border: 1px solid #3b5277;
		border-radius: 1.3cqw;
		overflow: hidden;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 0.9cqw;
		padding: 1.7cqw 2.5cqw;
		background: #10223d;
		border-bottom: 1px solid #3b5277;
		font-size: 1.75cqw;
	}
	i {
		width: 1.25cqw;
		aspect-ratio: 1;
		border-radius: 50%;
		background: #587196;
	}
	i:last-of-type {
		margin-right: 1cqw;
	}
	.bar span {
		margin-left: auto;
		padding: 0 0.9cqw;
		border: 1px solid #2f6f5a;
		border-radius: 3px;
		color: #6fe3b1;
		font-size: 1.5cqw;
	}
	.log {
		padding: 2.5cqw 3.5cqw;
	}
	b {
		font-weight: 500;
		color: #f1f5ff;
	}
	.checks {
		margin-block: 1.6cqw;
	}
	.checks span {
		display: inline-block;
		width: 8.2cqw;
	}
	.pass {
		color: #f1f5ff;
	}
	.pass span {
		color: #6fe3b1;
	}
	.fail {
		color: #f3d5cc;
	}
	.fail span {
		color: #ff8f73;
	}
	.waiting {
		opacity: 0.45;
	}
	.total {
		display: flex;
		justify-content: space-between;
		padding-top: 1.4cqw;
		border-top: 1px dashed #2c4160;
	}
	.total.waiting > * {
		visibility: hidden;
	}
</style>
