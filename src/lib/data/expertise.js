// The indices follow the order of the spheres in venn.js.
export const regions = [
	{
		areas: [0],
		title: 'Infrastructure',
		description:
			'I help teams decide what belongs in the cloud and what to keep on site. I automate provisioning so they can rebuild a cluster as easily as they can add a node.',
		skills: ['Kubernetes', 'Cloud architecture', 'Infrastructure as code']
	},
	{
		areas: [1],
		title: 'Security engineering',
		description:
			'I review applications with engineers, prioritise risks and build monitoring to catch problems early. When incidents happen, I investigate and work with teams to prevent a repeat.',
		skills: ['Security assessments', 'Identity', 'Incident response']
	},
	{
		areas: [2],
		title: 'Network engineering',
		description:
			'I trace unreliable connections across networks and providers. I use traffic measurements to size networks and design them to stay online when a link fails.',
		skills: ['Network design', 'Routing', 'Troubleshooting']
	},
	{
		areas: [0, 1],
		x: 227,
		y: 230,
		title: 'Platform security',
		description:
			'I design how applications get credentials and which resources they can reach. I build those rules into the platform so developers can use them across environments.',
		skills: ['Workload isolation', 'Secrets management', 'Access control']
	},
	{
		areas: [0, 2],
		x: 373,
		y: 230,
		title: 'Service reliability',
		description:
			'I plan how to roll out changes without disrupting users. I build the monitoring teams need to spot problems and rehearse recovery with them before a region goes offline.',
		skills: ['Staged releases', 'Observability', 'Multi-region recovery']
	},
	{
		areas: [1, 2],
		x: 300,
		y: 354,
		title: 'Network security',
		description:
			'I map the connections each team needs and use that map to segment networks. I roll out access rules in stages so teams can test critical workflows along the way.',
		skills: ['Zero trust', 'Network segmentation', 'Firewall policy']
	},
	{
		areas: [0, 1, 2],
		x: 300,
		y: 269,
		title: 'Systems architecture',
		description:
			'I bring teams together to decide what to keep and what to replace. I weigh cost, security and reliability, then lead the rollout and help teams run the system independently.',
		skills: ['Technical direction', 'Architecture reviews', 'Modernisation']
	}
];
