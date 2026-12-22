// The indices follow the order of the spheres in venn.js. Every claim here should be backed
// by the page it links to.
export const regions = [
	{
		areas: [0],
		title: 'Infrastructure',
		description:
			'At STIM I automated Kubernetes provisioning with Terraform and Ansible, on hardware we already owned. Setting up a cluster went from days to about 15 minutes.',
		skills: ['Kubernetes', 'Terraform', 'Ansible'],
		link: { label: 'Kubernetes at STIM', href: '/about#cluster-provisioning' }
	},
	{
		areas: [1],
		title: 'Security',
		description:
			'I help set security priorities at STIM, run penetration tests and guide remediation after incidents. I also built the workflows around our identity monitoring.',
		skills: ['Microsoft Sentinel', 'Penetration testing', 'Incident response'],
		link: { label: 'Identity monitoring at STIM', href: '/about#identity-monitoring' }
	},
	{
		areas: [2],
		title: 'Networking',
		description:
			'I redesigned the networks for ExpressVPN’s Hong Kong offices and a 24/7 support centre in the Philippines. Neither site reported network downtime for the rest of my time there.',
		skills: ['Routing', 'Failover', 'VPNs'],
		link: { label: 'Office networks at ExpressVPN', href: '/about#office-networks' }
	},
	{
		areas: [0, 1],
		x: 227,
		y: 230,
		title: 'Platform security',
		description:
			'I introduced external secrets management at STIM and automated certificate renewals. In my own time I built a tool that verifies container images and audits a new cluster.',
		skills: ['Secrets management', 'PKI', 'Supply chain'],
		link: { label: 'GitOps bootstrap', href: '/projects/gitops-bootstrap' }
	},
	{
		areas: [0, 2],
		x: 373,
		y: 230,
		title: 'Reliability',
		description:
			'I shared the lead on weekly releases to 3,000+ ExpressVPN servers, using canary results to proceed, pause or roll back. For ExpressVPN Keys I automated recovery to a second AWS region.',
		skills: ['Canary releases', 'Grafana', 'Disaster recovery'],
		link: { label: 'Releases at ExpressVPN', href: '/about#release-decisions' }
	},
	{
		areas: [1, 2],
		x: 300,
		y: 354,
		title: 'Network security',
		description:
			'I advise teams at STIM on network security and write our network policies. I also built Lookslike, which finds lookalike domains that are set up to receive email.',
		skills: ['Network segmentation', 'Firewall policy', 'DNS'],
		link: { label: 'Lookslike', href: '/lookslike' }
	},
	{
		areas: [0, 1, 2],
		x: 300,
		y: 269,
		title: 'Technical direction',
		description:
			'I compare options on security, reliability and cost. At STIM that meant keeping our own hardware. At ExpressVPN it meant testing three vendors and making the case for a more expensive one.',
		skills: ['Architecture', 'Vendor evaluation', 'Budgeting'],
		link: { label: 'Vendor selection at ExpressVPN', href: '/about#vendor-selection' }
	}
];
