(function () {
	const media = window.matchMedia('(prefers-color-scheme: dark)');
	let stored = null;
	try {
		stored = localStorage.getItem('theme');
	} catch {}
	const resolved =
		stored === 'dark' || stored === 'light' ? stored : media.matches ? 'dark' : 'light';
	document.documentElement.dataset.theme = resolved;

	media.addEventListener('change', (e) => {
		let userPref = null;
		try {
			userPref = localStorage.getItem('theme');
		} catch {}
		if (userPref !== 'dark' && userPref !== 'light') {
			const next = e.matches ? 'dark' : 'light';
			document.documentElement.dataset.theme = next;
		}
	});
})();
