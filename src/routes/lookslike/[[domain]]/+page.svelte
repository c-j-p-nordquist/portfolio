<script>
	import Icon from '#lib/components/Icon.svelte';
	import { onDestroy } from 'svelte';
	import { page } from '$app/state';
	import { SITE_URL, OG_IMAGE, NAME } from '#lib/site.js';
	import { TECHNIQUES, generate, parseDomain } from '#lib/lookalike/variants.js';
	import {
		check,
		createResolverState,
		query,
		level,
		isFinding,
		toCsv,
		LEVEL_TEXT,
		LEVEL_ORDER
	} from '#lib/lookalike/dns.js';

	const title = 'Lookslike · Domain scanner';
	const description =
		'Lookslike checks the DNS records of domains that resemble yours, including mail and address records. Use it in your browser or from a terminal.';
	const host = SITE_URL.replace(/^https?:\/\//, '');

	// /lookslike/example.se, /lookslike?domain=example.se and /lookslike?example.se all prefill.
	function preset(url, params) {
		if (params.domain) return params.domain;
		const named = url.searchParams.get('domain');
		if (named) return named;
		for (const [key, value] of url.searchParams) if (value === '' && key.includes('.')) return key;
		return '';
	}

	let input = $state(preset(page.url, page.params));
	let provider = $state('cf');
	let enabled = $state(Object.fromEntries(TECHNIQUES.map((t) => [t.id, t.on])));
	let showAll = $state(false);
	let error = $state('');
	let rows = $state([]);
	let running = $state(false);
	let scanned = $state(false);
	let target = $state('');
	let copyLabel = $state('Copy as CSV');
	let liveStatus = $state('');
	let stop = false;
	let activeController = null;
	onDestroy(stopScan);

	let hasQueryDomain = $derived(Boolean(page.params.domain || preset(page.url, page.params)));
	let enabledIds = $derived(new Set(TECHNIQUES.filter((t) => enabled[t.id]).map((t) => t.id)));
	let parsed = $derived(parseDomain(input));
	let estimate = $derived(parsed.error ? 0 : generate(parsed, enabledIds).length);
	let curlTarget = $derived(parsed.error ? 'example.se' : parsed.ascii);

	let finished = $derived(rows.filter((v) => v.status !== 'pending'));
	let counts = $derived({
		registered: rows.filter((v) => v.status === 'registered' || v.status === 'broken').length,
		web: rows.filter((v) => v.a.length).length,
		mail: rows.filter((v) => v.mx.length).length
	});
	let exportable = $derived(rows.filter((v) => (showAll ? v.status !== 'pending' : isFinding(v))));
	let visible = $derived(
		[...exportable].sort(
			(x, y) =>
				LEVEL_ORDER.indexOf(level(x)) - LEVEL_ORDER.indexOf(level(y)) ||
				x.ascii.localeCompare(y.ascii)
		)
	);

	const short = (list) =>
		list.slice(0, 2).join(', ') + (list.length > 2 ? `\u00A0+${list.length - 2}` : '');

	async function startScan() {
		if (running) return;
		error = '';
		if (parsed.error) return void (error = parsed.error);
		if (!enabledIds.size) return void (error = 'Pick at least one technique.');

		const chosen = provider;
		const domain = parsed;
		const resolverState = createResolverState(chosen);
		activeController = new AbortController();
		const { signal } = activeController;
		running = true;
		stop = false;
		try {
			await query(chosen, domain.ascii, 'NS', fetch, { signal, state: resolverState });
		} catch {
			if (!stop) {
				error =
					'Could not reach a DNS resolver. A browser extension, VPN or company network may be blocking DNS-over-HTTPS.';
			}
			running = false;
			activeController = null;
			return;
		}

		rows = generate(domain, enabledIds);
		target = domain.domain;
		scanned = true;
		liveStatus = `Checking ${rows.length} variants of ${target}.`;
		let next = 0;
		const worker = async () => {
			while (!stop && next < rows.length) {
				await check(chosen, rows[next++], fetch, { signal, state: resolverState });
			}
		};
		await Promise.all(Array.from({ length: 8 }, worker));
		if (stop) rows = rows.filter((v) => v.status !== 'pending');
		running = false;
		activeController = null;
		liveStatus = stop
			? `Scan stopped after checking ${finished.length} variants of ${target}.`
			: `Scan complete for ${target}: ${counts.registered} registered, ${counts.web} live, ${counts.mail} set up for email.`;
	}

	function scan(event) {
		event.preventDefault();
		startScan();
	}

	function stopScan() {
		stop = true;
		activeController?.abort();
	}

	function tryExample() {
		input = 'nordquist.me';
		startScan();
	}

	async function copyCsv() {
		try {
			await navigator.clipboard.writeText(toCsv(exportable));
			copyLabel = 'Copied';
		} catch {
			copyLabel = 'Copy blocked';
		}
		setTimeout(() => (copyLabel = 'Copy as CSV'), 1500);
	}

	function downloadCsv() {
		const url = URL.createObjectURL(new Blob([toCsv(exportable)], { type: 'text/csv' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `lookalikes-${target}.csv`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
</script>

<svelte:head>
	<title>{title} · {NAME}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{SITE_URL}/lookslike" />
	{#if hasQueryDomain}
		<meta name="robots" content="noindex, follow" />
	{/if}
	<meta property="og:site_name" content={NAME} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="{SITE_URL}/lookslike" />
	<meta property="og:image" content={OG_IMAGE} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="{NAME} — {title}" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={OG_IMAGE} />
</svelte:head>

<div class="site-container lookslike">
	<a href="/#tools" class="text-link"><Icon name="back" size={16} />All projects</a>
	<header class="ll-hero">
		<h1>Lookslike<span class="accent" aria-hidden="true">.</span></h1>
		<p class="lead">
			Check common misspellings and lookalikes of your domain for DNS records. See which ones point
			to a server and which have mail records.
		</p>
	</header>

	<form class="ll-form" onsubmit={scan} novalidate>
		<div class="ll-row">
			<label class="ll-field">
				<span class="eyebrow">Domain or email address</span>
				<input
					disabled={running}
					type="text"
					bind:value={input}
					placeholder="example.se"
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
					aria-invalid={error ? 'true' : undefined}
					aria-describedby={error ? 'll-error' : undefined}
				/>
			</label>
			<select disabled={running} bind:value={provider} aria-label="DNS resolver">
				<option value="cf">Cloudflare DNS</option>
				<option value="google">Google DNS</option>
			</select>
			{#if running}
				<button type="button" class="button secondary" onclick={stopScan}>Stop</button>
			{:else}
				<button type="submit" class="button primary">Scan <Icon name="arrow" size={16} /></button>
			{/if}
		</div>
		<div class="ll-example">
			{#if !input.trim() && !running}
				<button type="button" onclick={tryExample}>Try nordquist.me</button>
			{/if}
			<p>
				Your browser sends domain names to a public DNS resolver. If one fails, it tries the other.
			</p>
		</div>
		<p id="ll-error" class="ll-error" role="alert">{error}</p>

		<fieldset disabled={running}>
			<legend class="eyebrow">
				Techniques to check{#if estimate}<span aria-hidden="true">/</span>{estimate} variants{/if}
			</legend>
			<div class="ll-chips">
				{#each TECHNIQUES as t}
					<label class="ll-chip">
						<input type="checkbox" bind:checked={enabled[t.id]} />
						<span>{t.label}</span>
					</label>
				{/each}
			</div>
		</fieldset>
	</form>

	<p class="sr-only" aria-live="polite">{liveStatus}</p>

	{#if scanned}
		<section class="ll-results" aria-label="Scan results">
			<h2>Results for {target}</h2>
			<dl class="ll-counts">
				<div>
					<dt class="eyebrow">Variants checked</dt>
					<dd>
						{finished.length}{#if running}<small>/{rows.length}</small>{/if}
					</dd>
				</div>
				<div>
					<dt class="eyebrow">Registered</dt>
					<dd>{counts.registered}</dd>
				</div>
				<div>
					<dt class="eyebrow">Point to a server</dt>
					<dd class="web">{counts.web}</dd>
				</div>
				<div>
					<dt class="eyebrow">Set up for email</dt>
					<dd class="mail">{counts.mail}</dd>
				</div>
			</dl>
			<div class="ll-bar" aria-hidden="true">
				<i style:width="{rows.length ? (100 * finished.length) / rows.length : 0}%"></i>
			</div>

			<div class="ll-toolbar">
				<label
					><input type="checkbox" bind:checked={showAll} /> Show unregistered variants too</label
				>
				<div>
					<button type="button" onclick={copyCsv}>{copyLabel}</button>
					<button type="button" onclick={downloadCsv}>Download CSV</button>
				</div>
			</div>

			<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users can scroll wide results.) -->
			<div class="ll-table" role="region" aria-label="Result details" tabindex="0">
				{#if visible.length}
					<table>
						<caption class="sr-only">Lookalike domain scan results for {target}</caption>
						<thead>
							<tr>
								<th scope="col">Domain</th><th scope="col">Status</th><th scope="col">Technique</th
								><th scope="col">IP address</th><th scope="col">Mail server</th>
							</tr>
						</thead>
						<tbody>
							{#each visible as v (v.ascii)}
								{@const lv = level(v)}
								<tr class="lvl-{lv}">
									<td class="dom">
										{v.domain}{#if v.ascii !== v.domain}<small>{v.ascii}</small>{/if}
									</td>
									<td><span class="ll-pill {lv}">{LEVEL_TEXT[lv]}</span></td>
									<td class="tech">{v.technique}</td>
									<td class="rec">{short(v.a)}</td>
									<td class="rec">{short(v.mx)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{:else}
					<p class="ll-empty">
						{running
							? `Checking ${rows.length} variants of ${target}…`
							: `No registrations found among the ${rows.length} variants checked.`}
					</p>
				{/if}
			</div>

			<div class="ll-legend">
				<p>
					<span class="ll-pill mail">Email ready</span> has a mail server record
				</p>
				<p><span class="ll-pill web">Live</span> points to a server</p>
				<p>
					<span class="ll-pill parked">Registered</span> has name servers but no IPv4 or mail record was
					found
				</p>
			</div>
		</section>
	{/if}

	<section class="ll-notes">
		<div>
			<h2>From a terminal</h2>
			<p>
				Use curl to get plain text, or add <code>?format=json</code> for JSON. Terminal requests pass
				the domain through this site’s server.
			</p>
			<pre><code>curl {host}/lookslike/{curlTarget}</code></pre>
			<p>
				Each request runs up to 45 DNS lookups and prints a command to continue. Use <code
					>?list</code
				> to get just the names, or omit the domain to see all options.
			</p>
		</div>
		<div>
			<h2>Reading the results</h2>
			<ul>
				<li>
					Lookslike checks for name servers. It can miss registrations with no name servers, and
					some registries reject mixed scripts.
				</li>
				<li>
					A matching name may belong to a different business or a reseller. A mail record alone
					tells you very little about who controls a domain or why.
				</li>
			</ul>
		</div>
	</section>
</div>

<style>
	.lookslike {
		--mail: #b3261a;
		--mail-bg: #f6e1dc;
		--web: #8a5200;
		--web-bg: #f3e6cc;
		--free: #1f6f47;
		--free-bg: #dfeee3;
		padding: 20px 0 72px;
		max-width: 1000px;
		overflow-wrap: anywhere;
	}
	:global(:root[data-theme='dark']) .lookslike {
		--mail: #ff9684;
		--mail-bg: #3b1f1a;
		--web: #efb65c;
		--web-bg: #33290f;
		--free: #7fd3a4;
		--free-bg: #17301f;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .lookslike {
			--mail: #ff9684;
			--mail-bg: #3b1f1a;
			--web: #efb65c;
			--web-bg: #33290f;
			--free: #7fd3a4;
			--free-bg: #17301f;
		}
	}
	code,
	pre,
	input[type='text'],
	.dom,
	.rec,
	dd {
		font-family: 'Geist Mono Variable', ui-monospace, monospace;
	}

	.ll-hero {
		margin-block: 36px;
	}
	.ll-hero h1 {
		margin-bottom: 18px;
	}
	.lead {
		max-width: 60ch;
	}

	.ll-form {
		background: var(--panel);
		padding: clamp(18px, 3vw, 34px);
		border: 1px solid var(--line);
		border-radius: 14px;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.ll-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 12px;
	}
	.ll-field {
		flex: 1 1 280px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	input[type='text'],
	select {
		height: 46px;
		padding: 0 14px;
		border: 1px solid var(--line);
		border-radius: 7px;
		background: var(--paper);
		color: var(--ink);
		font-size: 15px;
	}
	input[type='text'] {
		width: 100%;
		font-size: 16px;
	}
	input[type='text']:hover,
	select:hover {
		border-color: var(--muted);
	}
	.ll-row .button {
		height: 46px;
		cursor: pointer;
	}
	.ll-example {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		align-items: center;
		font-size: 14px;
		color: var(--muted);
		margin-top: -8px;
	}
	.ll-example button {
		color: var(--blue);
		text-decoration: underline;
		text-underline-offset: 3px;
		min-height: 32px;
	}
	fieldset {
		min-width: 0;
	}
	.ll-error {
		color: var(--mail);
		font-size: 14px;
	}
	.ll-error:empty {
		display: none;
	}
	legend {
		margin-bottom: 12px;
	}
	.ll-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.ll-chip {
		position: relative;
	}
	.ll-chip input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.ll-chip span {
		display: inline-block;
		padding: 6px 12px;
		border: 1px solid var(--line);
		border-radius: 999px;
		font-size: 13px;
		color: var(--muted);
	}
	.ll-chip input:checked + span {
		background: var(--paper);
		border-color: var(--blue);
		color: var(--blue);
	}
	.ll-chip input:focus-visible + span {
		outline: 2px solid var(--blue);
		outline-offset: 3px;
	}

	.ll-results {
		margin-top: 36px;
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	.ll-counts {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 24px;
	}
	.ll-counts dd {
		font-size: 34px;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}
	.ll-counts dd small {
		font-size: 16px;
		color: var(--muted);
	}
	.ll-counts .web {
		color: var(--web);
	}
	.ll-counts .mail {
		color: var(--mail);
	}
	.ll-bar {
		height: 2px;
		background: var(--line);
	}
	.ll-bar i {
		display: block;
		height: 100%;
		background: var(--blue);
		transition: width 0.2s;
	}
	.ll-toolbar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		font-size: 14px;
		color: var(--muted);
	}
	.ll-toolbar label {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.ll-toolbar input {
		accent-color: var(--blue);
	}
	.ll-toolbar div {
		display: flex;
		gap: 8px;
	}
	.ll-toolbar button {
		display: inline-block;
		padding: 6px 12px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: transparent;
		font-size: 13px;
		color: var(--muted);
		cursor: pointer;
	}
	.ll-toolbar button:hover {
		border-color: var(--blue);
		color: var(--blue);
	}
	.ll-toolbar button:focus-visible {
		outline: 2px solid var(--blue);
		outline-offset: 3px;
	}

	.ll-table {
		overflow-x: auto;
		border-block: 1px solid var(--line);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 14px;
	}
	th,
	td {
		padding: 11px 16px 11px 0;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--line);
	}
	th {
		font:
			500 11px/1.6 'Geist Mono Variable',
			ui-monospace,
			monospace;
		text-transform: uppercase;
		letter-spacing: 1.1px;
		color: var(--muted);
		white-space: nowrap;
	}
	th:first-child,
	td:first-child {
		padding-left: 14px;
	}
	tbody tr:last-child td {
		border-bottom: 0;
	}
	.dom {
		min-width: 200px;
		word-break: break-all;
	}
	.dom small {
		display: block;
		color: var(--muted);
	}
	.rec {
		font-size: 13px;
		color: var(--muted);
		overflow-wrap: anywhere;
		word-break: normal;
	}
	.tech {
		color: var(--muted);
		white-space: nowrap;
	}
	.lvl-mail td:first-child {
		box-shadow: inset 3px 0 0 var(--mail);
	}
	.lvl-web td:first-child {
		box-shadow: inset 3px 0 0 var(--web);
	}
	.ll-pill {
		display: inline-block;
		padding: 2px 9px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 500;
		white-space: nowrap;
		color: var(--muted);
		background: var(--panel);
	}
	.ll-pill.mail {
		color: var(--mail);
		background: var(--mail-bg);
	}
	.ll-pill.web {
		color: var(--web);
		background: var(--web-bg);
	}
	.ll-pill.available {
		color: var(--free);
		background: var(--free-bg);
	}
	.ll-empty {
		padding: 28px 14px;
		color: var(--muted);
	}
	.ll-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 24px;
		font-size: 13px;
		color: var(--muted);
	}
	.ll-legend .ll-pill {
		margin-right: 6px;
	}

	.ll-notes {
		margin-top: 72px;
		padding-top: 48px;
		border-top: 1px solid var(--line);
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 64px;
		font-size: 15px;
		line-height: 1.65;
		color: var(--muted);
	}
	.ll-notes h2 {
		margin: 6px 0 18px;
		font-size: 26px;
		color: var(--ink);
	}
	.ll-notes pre {
		margin: 18px 0;
		padding: 14px 16px;
		border: 1px solid var(--line);
		border-radius: 7px;
		background: var(--paper);
		color: var(--ink);
		font-size: 13px;
		overflow-x: auto;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.ll-notes :not(pre) > code {
		font-size: 0.9em;
		color: var(--ink);
	}
	.ll-notes ul {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-left: 18px;
		list-style: square;
	}

	@media (max-width: 860px) {
		.ll-notes {
			grid-template-columns: minmax(0, 1fr);
			gap: 44px;
		}
	}
	@media (max-width: 720px) {
		.lookslike {
			padding: 12px 0 48px;
		}
		.ll-counts {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.ll-counts dd {
			font-size: 28px;
		}
	}
	@media (max-width: 620px) {
		.ll-row {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.ll-field {
			grid-column: 1/-1;
		}
		select {
			padding-inline: 6px;
			min-width: 0;
		}
		.ll-row .button {
			padding-inline: 12px;
		}
		.ll-hero {
			margin-block: 24px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ll-bar i {
			transition: none;
		}
	}
</style>
