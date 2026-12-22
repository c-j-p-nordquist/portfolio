// The site as plain text, for `curl philipnordquist.com`. Same data as /about.
import {
	profile,
	workHistory,
	technicalSkills,
	education,
	languages
} from '#lib/data/workHistory.js';
import { EMAIL, GITHUB_URL, LINKEDIN_URL, NAME, RESUME_URL, SITE_URL } from '#lib/site.js';

const WIDTH = 78;
const TERMINALS = /^(curl|wget|httpie|xh)\//i;

/** True for command-line clients. Link-preview bots also skip text/html, so ask by name. */
export function isTerminal(headers) {
	return (
		TERMINALS.test(headers.get('user-agent') ?? '') &&
		!(headers.get('accept') ?? '').includes('text/html')
	);
}

function wrap(text, indent = 2, first = ' '.repeat(indent)) {
	const pad = ' '.repeat(indent);
	const lines = [];
	let line = first;
	let empty = true;
	for (const word of text.split(/\s+/)) {
		if (!empty && line.length + 1 + word.length > WIDTH) {
			lines.push(line);
			line = pad;
			empty = true;
		}
		line += (empty ? '' : ' ') + word;
		empty = false;
	}
	return [...lines, line].join('\n');
}

const section = (title, body) => `${title.toUpperCase()}\n\n${body}`;
const row = (label, text) => wrap(text, 16, `  ${label}`.padEnd(16));

export function resumeText(projects) {
	return (
		[
			`${NAME}\nInfrastructure and security engineer. Mantorp, Sweden`,
			profile.summary.map((paragraph) => wrap(paragraph)).join('\n\n'),
			section(
				'Experience',
				workHistory
					.map(
						(job) =>
							`  ${job.position}, ${job.company}\n  ${job.period}, ${job.location}\n${wrap(job.description, 4)}`
					)
					.join('\n\n')
			),
			section('Skills', technicalSkills.map((s) => row(s.category, s.skills)).join('\n')),
			section(
				'Projects',
				projects
					.map((p) => `  ${p.title}\n${wrap(p.pitch ?? p.summary, 4)}\n    ${SITE_URL}${p.path}`)
					.join('\n\n') +
					`\n\n  Lookslike\n${wrap('Finds registered lookalikes of a domain. It runs from here too:', 4)}\n    curl ${SITE_URL}/lookslike/example.se`
			),
			section(
				'Education',
				education.map((e) => `  ${e.institution}, ${e.period}\n${wrap(e.program, 4)}`).join('\n\n')
			),
			section('Languages', wrap(languages)),
			section(
				'Contact',
				[
					['Email', EMAIL],
					['GitHub', GITHUB_URL],
					['LinkedIn', LINKEDIN_URL],
					['Résumé', SITE_URL + RESUME_URL]
				]
					.map(([label, value]) => row(label, value))
					.join('\n')
			)
		].join('\n\n\n') + '\n'
	);
}
