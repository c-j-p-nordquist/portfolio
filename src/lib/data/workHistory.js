export const profile = {
	description:
		'Philip Nordquist, infrastructure and security engineer. Kubernetes, application security and incident response at STIM, and production operations at ExpressVPN before that.',
	summary: [
		'I’ve worked across infrastructure, networking and security for over ten years. I’m involved from the first technical decisions and stay hands-on through implementation and day-to-day operations.',
		'At STIM, I help set security priorities with technology leadership, advise teams on application and network security, and automate how we build and run Kubernetes.',
		'Before that I spent four years at ExpressVPN. I started with office networks, identity and remote access, then moved to a staff role covering VPN server releases and the operation of ExpressVPN Keys, our password manager.'
	]
};

// Shown under the introduction on the home page. Each links to the full entry on /about.
export const results = [
	{
		figure: 'Days to 15 minutes',
		text: 'Setting up a Kubernetes cluster at STIM, automated with Terraform and Ansible on hardware we already owned.',
		href: '/about#cluster-provisioning'
	},
	{
		figure: '3,000+ servers',
		text: 'In 150+ data centres, updated weekly at ExpressVPN. I shared the lead on releases and used canary results to proceed, pause or roll back.',
		href: '/about#release-decisions'
	},
	{
		figure: '15-minute recovery',
		text: 'For ExpressVPN Keys, in a second AWS region. I designed and automated it, and we tested it in regular drills.',
		href: '/about#keys-recovery'
	}
];

export const workHistory = [
	{
		id: 'stim',
		company: 'STIM',
		position: 'DevSecOps Engineer',
		location: 'Stockholm',
		period: 'Nov 2023 – Present',
		description:
			'I help set security priorities with technology leadership, advise teams on application and network security, run penetration tests and guide remediation after incidents. I also automated how we provision Kubernetes, cutting cluster setup from days to about 15 minutes.',
		highlights: [
			{
				id: 'identity-monitoring',
				title: 'Identity monitoring and response',
				description:
					'I evaluated identity monitoring options and selected a platform that integrated with the tools we already used. I built the workflows for detecting, investigating and resolving incidents.'
			},
			{
				id: 'cluster-provisioning',
				title: 'Kubernetes provisioning',
				description:
					'I evaluated cloud and on-premises options and chose to reuse our existing hardware, which met our security requirements. With the Terraform and Ansible pipeline I built, we can replace a node or create a cluster from a configuration file in Git.'
			},
			{
				id: 'secrets-management',
				title: 'Credentials and secrets',
				description:
					'I standardised credential sharing across IT and introduced external secrets management so teams could replace Kubernetes clusters without losing application secrets.'
			},
			{
				title: 'Certificates and patching',
				description:
					'I manage the certificate lifecycle across STIM and automated renewals for servers and Kubernetes workloads. I also automated server patching, which saves about 100 hours of maintenance a year.'
			},
			{
				title: 'GitOps',
				description:
					'I introduced Argo CD and Kustomize for cluster add-ons. Environments share defaults in Git, and teams can upgrade each cluster independently. I’m now testing ways to separate application releases from infrastructure provisioning.'
			}
		]
	},
	{
		id: 'expressvpn-operations',
		company: 'ExpressVPN',
		position: 'Staff Operations Engineer',
		location: 'Hong Kong and remote',
		period: 'Apr 2021 – Jul 2023',
		description:
			'I led operational planning for ExpressVPN Keys, our password manager, from design through launch. I also shared the lead on weekly releases to 3,000+ VPN servers in more than 150 data centres.',
		highlights: [
			{
				title: 'Monitoring Keys',
				description:
					'I built the first metrics, alerts and dashboards for Keys and worked with the engineering teams to define how to investigate and respond to alerts.'
			},
			{
				id: 'keys-recovery',
				title: 'Cross-region recovery',
				description:
					'I set the recovery requirements based on how an interruption would affect customers. Passwords stayed available on each device during an outage and only syncing was delayed. I designed and automated recovery to a second AWS region, and regular drills showed we could restore service in about 15 minutes.'
			},
			{
				title: 'Service desk tooling',
				description:
					'I standardised troubleshooting for streaming services and built a web app that let the service desk resolve routine issues independently.'
			},
			{
				id: 'release-decisions',
				title: 'Release decisions',
				description:
					'I reviewed each change with the teams involved to understand how it might affect connected customers. I used Grafana to monitor canary deployments and decide whether to continue, pause or roll back.'
			},
			{
				id: 'vpn-connectivity',
				title: 'VPN connectivity',
				description:
					'I worked alongside protocol engineers to investigate service disruptions, test fixes and evaluate how they performed in production.'
			},
			{
				title: 'Technical interviews',
				description:
					'I helped design practical interview exercises based on production problems. I conducted more than 50 technical interviews and wrote an assessment and hiring recommendation after each one.'
			}
		]
	},
	{
		id: 'expressvpn-infrastructure',
		company: 'ExpressVPN',
		position: 'Senior Cloud & Infrastructure Engineer',
		location: 'Hong Kong',
		period: 'Apr 2019 – Apr 2021',
		description:
			'I led a project to improve network reliability for our Hong Kong offices and a 24/7 support centre in the Philippines. I defined the requirements, redesigned both networks and led the rollout. Neither site reported network downtime for the rest of my time at ExpressVPN.',
		highlights: [
			{
				id: 'vendor-selection',
				title: 'Vendor selection',
				description:
					'I measured demand at both sites and tested equipment from three vendors. I recommended a higher-priced option because it met our security and automation needs, then negotiated pricing and helped secure funding.'
			},
			{
				id: 'office-networks',
				title: 'Rollout and handover',
				description:
					'Hundreds of support agents relied on the network, so it switches providers automatically if a connection fails. I agreed the access rules with the security and engineering teams, led a phased rollout and worked on site with the local engineers so they could run it independently.'
			},
			{
				title: 'Identity and remote access',
				description:
					'I automated account setup across more than 200 applications with Okta. Provisioning a new user went from three hours to 15 minutes. When the offices moved to remote work, I rolled out access for more than 1,000 people.'
			}
		]
	},
	{
		id: 'universum',
		company: 'Universum Communications AB',
		position: 'IT Infrastructure & Operations Manager',
		location: 'Stockholm',
		period: 'Sep 2017 – Apr 2019',
		description:
			'I ran IT operations across Europe, Asia and North America. I worked with executives to prioritise infrastructure upgrades, managed budgets and suppliers, and provided technical direction to support teams across the organisation.',
		highlights: [
			{
				title: 'Acquisition and migration',
				description:
					'I led technical due diligence during an acquisition and moved the company from G Suite to Office 365.'
			},
			{
				title: 'Data protection',
				description:
					'I helped the offices prepare for GDPR by introducing technical controls and rules for handling data.'
			}
		]
	},
	{
		id: 'externit',
		company: 'ExternIT',
		position: 'IT Engineer',
		location: 'Stockholm',
		period: 'Sep 2015 – Sep 2017',
		description:
			'I moved from support at Binero to infrastructure engineering at ExternIT, part of the same group. I managed servers, networks, cloud services and mobile devices for our clients.',
		highlights: []
	},
	{
		id: 'binero',
		company: 'Binero AB',
		position: 'Support Engineer',
		location: 'Stockholm',
		period: 'Oct 2014 – Sep 2015',
		description:
			'I started my career helping customers troubleshoot web hosting, DNS and email, including cases escalated from first-line support.',
		highlights: []
	}
];

export const technicalSkills = [
	{
		category: 'Platforms',
		skills: 'Kubernetes (K3s, EKS, GKE), VMware vSphere, AWS, Azure, GCP, Cloudflare Workers'
	},
	{
		category: 'Security',
		skills:
			'Microsoft Sentinel, incident response, penetration testing, identity and access management, PKI'
	},
	{
		category: 'Networks',
		skills: 'Routing, BGP, DNS, VPNs, network segmentation, firewall policy'
	},
	{ category: 'Monitoring', skills: 'Prometheus, Grafana, OpenTelemetry, Datadog' },
	{
		category: 'Automation',
		skills: 'Terraform, Ansible, Packer, Argo CD, Helm, Kustomize, GitHub Actions'
	},
	{
		category: 'Programming',
		skills: 'Python, Go, TypeScript, Bash'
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
