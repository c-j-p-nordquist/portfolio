// Based on cv/dist/base.pdf, supplied on 2026-09-17.
export const profile = {
	description:
		'Philip Nordquist, platform and security engineer in Mantorp, Sweden. My work at STIM, ExpressVPN and earlier roles in infrastructure and support.',
	summary:
		'I’m Philip Nordquist, a platform and security engineer in Mantorp, Sweden. I started out helping people get their websites and email working. Since then I’ve worked on office networks, VPNs and the Kubernetes platform that runs STIM’s applications.'
};

export const workHistory = [
	{
		company: 'STIM',
		position: 'DevSecOps Engineer',
		location: 'Stockholm',
		period: 'Nov 2023 – Present',
		description:
			'I built the Kubernetes platform for our production applications. Today I split my time between running it, limiting what workloads can access and investigating security incidents.',
		highlights: [
			'I automated cluster provisioning on VMware with Terraform and Ansible. A new cluster takes about 15 minutes to set up, down from several days. We can rebuild the nodes from code and restore application data separately.',
			'I introduced Argo CD across our clusters so they share the same platform configuration. I’m now working on how application releases move between environments.',
			'I use role-based access and admission policies to limit what each workload can do. On call, I investigate alerts using the monitoring and response workflows I built in Microsoft Sentinel.',
			'I automated server patching with Azure Arc and expanded the use of 1Password from IT credentials to application secrets.'
		]
	},
	{
		company: 'ExpressVPN',
		position: 'Staff Operations Engineer',
		location: 'Hong Kong and remote',
		period: 'Apr 2021 – Jul 2023',
		description:
			'I led weekly releases across more than 3,000 VPN servers and worked on keeping the service reachable in regions where networks blocked VPN traffic.',
		highlights: [
			'I rolled out releases to a small group of servers first and monitored the results with Prometheus and Grafana before continuing across the fleet.',
			'I investigated how networks recognised VPN traffic and worked on protocol changes to keep connections open.',
			'For the launch of ExpressVPN Keys, I designed the support process and a plan to switch regions with a recovery target of under 15 minutes.',
			'I wrote connectivity guides and ran training so the service desk could resolve more cases directly.'
		]
	},
	{
		company: 'ExpressVPN',
		position: 'Senior Cloud & Infrastructure Engineer',
		location: 'Hong Kong',
		period: 'Apr 2019 – Apr 2021',
		description:
			'I designed the corporate network and managed identity and remote access across our offices.',
		highlights: [
			'I led the network rollout, using Palo Alto firewalls to restrict access between parts of the network.',
			'I automated account setup for over 200 applications with Okta. Provisioning a new user went from three hours to 15 minutes.',
			'When the offices moved to remote work during the pandemic, I rolled out access for more than 1,000 people.'
		]
	},
	{
		company: 'Universum Communications AB',
		position: 'IT Infrastructure & Operations Manager',
		location: 'Stockholm',
		period: 'Sep 2017 – Apr 2019',
		description:
			'I ran IT operations for the Stockholm headquarters and offices across Europe, Asia and North America.',
		highlights: [
			'During an acquisition I led the technical review and moved the company from G Suite to Office 365.',
			'I helped the offices prepare for GDPR by introducing technical controls and rules for handling data.'
		]
	},
	{
		company: 'ExternIT',
		position: 'IT Engineer',
		location: 'Stockholm',
		period: 'Sep 2015 – Sep 2017',
		description:
			'I moved from support at Binero to managing Windows and Linux servers and Cisco and HP networks for clients at ExternIT, part of the same group.',
		highlights: []
	},
	{
		company: 'Binero AB',
		position: 'Support Engineer',
		location: 'Stockholm',
		period: 'Oct 2014 – Sep 2015',
		description:
			'I helped customers troubleshoot Linux web hosting, DNS and email, including cases escalated from first-line support.',
		highlights: []
	}
];

export const technicalSkills = [
	{
		category: 'Platforms',
		skills: 'Kubernetes, VMware vSphere, AWS, GCP, Azure, Cloudflare Workers'
	},
	{
		category: 'Security',
		skills: 'Incident response, Microsoft Sentinel, identity and access management, PKI'
	},
	{
		category: 'Networks',
		skills: 'DNS, routing, BGP, firewall policy, VPNs, traffic analysis'
	},
	{ category: 'Monitoring', skills: 'Prometheus, Grafana, OpenTelemetry, Datadog' },
	{
		category: 'Automation',
		skills: 'Terraform, Ansible, Argo CD, Helm, GitHub Actions'
	},
	{
		category: 'Programming',
		skills: 'Python, Go, TypeScript, Bash, MCP integrations'
	}
];

export const languages = 'Swedish (native) and English (fluent)';

export const education = [
	{
		institution: 'Högskolan i Skövde',
		program: 'Coursework in Computer Game Development',
		period: '2011 – 2014'
	},
	{
		institution: 'Linköpings Universitet',
		program: 'Coursework in Communication, Media & Society',
		period: '2008 – 2011'
	}
];
