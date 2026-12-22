---
title: 'GitOps bootstrap'
order: 1
date: '2026-11-15'
kind: 'Kubernetes CLI'
summary: 'A Go command-line tool that verifies container images, installs Argo CD on Kubernetes and audits the result. On a fresh cluster, three of its six checks fail.'
pitch: 'A Go command-line tool that verifies container images, installs Argo CD and audits the cluster. On a fresh install, three of the six checks fail.'
tags:
  - Go
  - Kubernetes
  - Argo CD
  - Supply chain
tone: '#071530'
cover: '/images/projects/gitops-bootstrap/cover.webp'
coverAlt: 'A terminal showing the audit of a freshly installed cluster: three checks pass and three fail'
repoUrl: 'https://github.com/c-j-p-nordquist/argocd-kargo-deploy'
published: true
---

I wanted to know two things before handing a new cluster over to GitOps. Could I account for every image I was about to install? And would I know if the cluster I ended up with differed from the one I’d reviewed?

## The image I couldn’t verify

A lock file pins every chart and container image by digest. When I generate it, the tool checks each signature against the upstream project’s signing identity. That meant supporting several approaches, including keyless signatures for Argo CD, signed build provenance for Kyverno and a long-lived key for cert-manager.

Of the 18 images in the lock, I could verify 17. Redis didn’t publish a signature I could check, so its entry says **unverified**. The lock covers six components. So far, the installer handles Argo CD.

## Reviewing the exact install

I render the Helm charts into plain Kubernetes manifests and commit them to Git. That gives me a readable diff on every upgrade. The cost is that changing a chart setting means rendering it again. The tool also waits 14 days before adopting a release.

The installer returns its questions as structured data so I can work through the options with a coding agent. Each option explains its security implications. Choices that weaken the baseline require a written acknowledgement.

The answers produce a plan with a content hash. I pass that hash and the cluster name to `apply`. If a file has changed since I approved the plan, the installation stops.

## What the audit caught

On the test cluster, `verify` confirmed that the running images matched the lock, the platform namespaces enforced restricted Pod Security and no platform service was exposed outside the cluster.

It also found three gaps. Traffic was still allowed by default, Argo CD’s built-in admin account was active and its default project still granted permissions. I kept those checks in the report so I could see exactly what I’d need to change before using the installation in production.

## Reproduce the audit

This starts a throwaway k3s cluster in Docker, installs Argo CD and runs the checks.

```bash
git clone https://github.com/c-j-p-nordquist/argocd-kargo-deploy.git
cd argocd-kargo-deploy
docker compose --profile e2e up -d --wait k3s
docker compose --profile e2e run --rm --build e2e-install
```
