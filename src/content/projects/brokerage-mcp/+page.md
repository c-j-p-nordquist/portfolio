---
title: 'Brokerage MCP server'
order: 3
hasDemo: true
date: '2026-05-07'
kind: 'Developer tool'
summary: 'A Python MCP server that gives an AI assistant twelve narrow tools for an Interactive Brokers account, with order previews, human approval and an audit log.'
pitch: 'Gives an AI assistant twelve narrow tools for a brokerage account, with order previews, human approval and an audit log.'
tags:
  - Python
  - MCP
  - AI agents
tone: '#dfebdb'
cover: '/images/projects/brokerage-mcp/cover.webp'
coverAlt: 'Order execution flow schematic: an AI agent calls the 12-tool MCP boundary for a dry-run preview, pauses at a human approval gate, logs every call to a local SQLite audit log, and only reaches IBKR execution after explicit approval'
repoUrl: 'https://github.com/c-j-p-nordquist/ai-brokerage-mcp'
published: true
---

<script>
	import BrokerageMcpDemo from '#lib/components/projects/BrokerageMcpDemo.svelte';
</script>

I wanted to review my account with Claude and Codex. The Interactive Brokers API has far more operations than an assistant needs for that conversation. I gave each task its own tool.

## Three of the twelve tools

The `portfolio` tool reads an account snapshot. The `position_size` tool calculates a size from the account value, current exposure and distance to a stop. The one I spent the most time thinking about was `submit_order`.

Try switching modes below. The calculation stays the same, but the order preview changes. Both examples use synthetic data.

<BrokerageMcpDemo />

## Where approval fits

The server starts in demo mode and returns a preview by default. Live mode and live trading have separate switches. I designed the client workflow to ask for human approval before submitting, cancelling or modifying an order. The server records each request to change the account in a local SQLite audit log.

## Run the demo locally

From the [source repository](https://github.com/c-j-p-nordquist/ai-brokerage-mcp), run these commands to start the server with sample data. No broker credentials are needed.

```bash
uv sync
AGENTIC_BROKERAGE_MCP_BROKER_MODE=demo uv run agentic-brokerage-mcp
```

## What I kept

I now use the official Interactive Brokers connector alongside a smaller personal server in [Trading Co-Pilot](/projects/trading-copilot). I kept the short tool list and the preview step. In the newer system the assistant’s permissions stop at drafting an order.
