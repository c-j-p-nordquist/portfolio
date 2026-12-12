export const profile = {
	description:
		'Philip Nordquist’s work in infrastructure, platform engineering and security at STIM and ExpressVPN, and the decisions behind it.',
	summary: [
		'Before I decide how much to invest in reliability, I like to ask what ten minutes offline would mean for the people using the system.',
		'At ExpressVPN, hundreds of support agents depended on the network I was redesigning. I made sure it could switch providers automatically if a connection failed. Our password manager worked offline, so a brief outage mainly delayed syncing between devices. That gave us time to restore service in another region, a process I automated and tested with the team.',
		'I started out in technical support, and I still think about the person who gets the call when something breaks. Can they work out what went wrong and fix it without tracking down whoever built it?'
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
			'I help set STIM’s security priorities with our CIO, advise engineering teams on application security and investigate incidents. When I joined, I saw how much manual work went into running Kubernetes. I automated cluster provisioning, cutting setup time from several days to about 15 minutes on our existing hardware.',
		highlights: [
			{
				title: 'Security engineering',
				description:
					'I chose Microsoft Sentinel for identity monitoring because it integrated with tools we already paid for. I built the detection and response workflows. I also write network policies and manage how STIM issues and renews digital certificates.'
			},
			{
				title: 'Making clusters easier to replace',
				description:
					'After testing several alternatives, I kept K3s on VMware. It worked with our security tools and STIM had already paid for several years of capacity. With the Terraform and Ansible pipeline I built, we can replace a node or create a cluster from a configuration file in Git.'
			},
			{
				title: 'Shared credentials and application secrets',
				description:
					'I introduced 1Password as the standard for sharing credentials across IT. It also gives us a source for application secrets that’s independent of any one Kubernetes cluster.'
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
			'The corporate network redesign led to my promotion to Staff and a move into product operations. From the first design discussions through launch, I was responsible for the operational readiness of ExpressVPN Keys, our password manager. A colleague and I took turns leading weekly releases to 3,000+ VPN servers in more than 150 data centres.',
		highlights: [
			{
				title: 'Monitoring and recovery for Keys',
				description:
					'I built the metrics, alerts and dashboards for Keys from scratch and worked with the teams to define how we’d respond to incidents. I automated recovery in a second AWS region. In regular drills we could bring the service back in about 15 minutes.'
			},
			{
				title: 'Giving the service desk more autonomy',
				description:
					'I worked with the engineer handling most streaming issues to document and automate the common fixes. I built a web app that let the service desk handle routine cases directly, leaving engineers free to work on new services and more complex problems.'
			},
			{
				title: 'Release decisions',
				description:
					'I reviewed each change with the teams involved to understand how it might affect connected customers. I used Grafana to monitor canary deployments and decide whether to continue, pause or roll back.'
			},
			{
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
			'I was asked to fix recurring network outages in Hong Kong and at a 24/7 support centre in the Philippines. I defined the requirements, redesigned both networks and led the rollout. Neither site reported network downtime for the rest of my time at ExpressVPN.',
		highlights: [
			{
				title: 'Choosing the equipment',
				description:
					'I measured demand at both sites and tested firewalls from three vendors. The security controls and support for automation convinced me the higher price of Palo Alto’s equipment was worth it. I negotiated with the vendor and worked with our CTO to secure funding.'
			},
			{
				title: 'Rollout and handover',
				description:
					'I agreed on access rules with security and engineering teams and coordinated a phased rollout across both sites. I worked alongside the engineers in the Philippines so they could run the network independently around the clock.'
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
			'I ran IT operations across Europe, Asia and North America. I worked with executives to prioritise infrastructure upgrades, managed budgets and suppliers, and provided technical direction to our in-house support engineers and an outsourced team in Poland.',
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
