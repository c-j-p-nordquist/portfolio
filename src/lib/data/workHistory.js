export const profile = {
	description:
		'Philip Nordquist’s work in infrastructure, platform engineering and security at STIM and ExpressVPN, and the decisions behind it.',
	summary: [
		'I’m drawn to problems where no one has decided what to build yet. Working across infrastructure, security and software engineering has taught me that understanding how an organisation works often matters as much as understanding the technology.',
		'At STIM, I help shape our security priorities and build the infrastructure behind our applications. Previously, as a Staff Engineer at ExpressVPN, I helped run the global VPN service and led operational planning for Keys, our password manager.',
		'I started out in technical support. I still judge my work by how easily other people can understand, maintain and improve what I’ve built.'
	]
};

export const workHistory = [
	{
		id: 'stim',
		company: 'STIM',
		position: 'DevSecOps Engineer',
		location: 'Stockholm',
		period: 'Nov 2023 – Present',
		description:
			'I help shape security priorities at STIM, advise teams on application security and investigate incidents. I also took the initiative to simplify how we run Kubernetes. I automated cluster provisioning, cutting setup time from several days to about 15 minutes on our existing hardware.',
		highlights: [
			{
				title: 'Security engineering',
				description:
					'I evaluated identity monitoring options and chose one that worked with tools we already used. I built the detection and response workflows. I also write network policies and manage how STIM issues and renews digital certificates.'
			},
			{
				id: 'cluster-provisioning',
				title: 'Making clusters easier to replace',
				description:
					'I evaluated cloud and on-premises options. Keeping our existing infrastructure met our security requirements and made better use of STIM’s investment in hardware. With the Terraform and Ansible pipeline I built, we can replace a node or create a cluster from a configuration file in Git.'
			},
			{
				title: 'Shared credentials and application secrets',
				description:
					'I standardised credential sharing across IT and introduced external secrets management so teams could replace Kubernetes clusters without losing application secrets.'
			},
			{
				title: 'GitOps and application delivery',
				description:
					'I introduced Argo CD and Kustomize for cluster add-ons. We share a base configuration in Git and can upgrade each cluster independently. I’m now testing ways to separate application releases from infrastructure provisioning while keeping the configuration format developers already use.'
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
			'From the first design discussions through launch, I was responsible for the operational readiness of ExpressVPN Keys, our password manager. I also shared responsibility for leading weekly releases to 3,000+ VPN servers in more than 150 data centres.',
		highlights: [
			{
				title: 'Running Keys in production',
				description:
					'I built the metrics, alerts and dashboards for Keys from scratch and worked with the teams to agree on how we’d respond to incidents.'
			},
			{
				title: 'Planning for an outage',
				description:
					'What would ten minutes offline mean for someone using Keys? They could still save and use passwords on their device. A brief outage mainly delayed syncing between devices, which gave us time to restore service in another AWS region. I automated that process and we regularly tested it, bringing the service back in about 15 minutes.'
			},
			{
				title: 'Giving the service desk more autonomy',
				description:
					'I worked with engineering and support teams to standardise how we resolved streaming issues. I documented and automated common fixes and built a web app so the service desk could handle routine cases independently.'
			},
			{
				id: 'release-decisions',
				title: 'Release decisions',
				description:
					'I reviewed each change with the teams involved to understand how it might affect connected customers. I used Grafana to monitor canary deployments and decide whether to continue, pause or roll back.'
			},
			{
				id: 'vpn-connectivity',
				title: 'Connectivity',
				description:
					'I worked alongside protocol engineers to investigate service disruptions, test fixes and evaluate how they performed in production.'
			},
			{
				title: 'Engineering interviews',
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
				title: 'Choosing the equipment',
				description:
					'I measured demand at both sites and tested equipment from three vendors. I recommended a higher-priced option because it met our security and automation needs, then negotiated pricing and helped secure funding.'
			},
			{
				title: 'Rollout and handover',
				description:
					'Hundreds of support agents relied on the network, so I designed it to switch providers automatically if a connection failed. I agreed on access rules with security and engineering teams and led a phased rollout. I worked alongside the engineers in the Philippines so they could run the network independently.'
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
