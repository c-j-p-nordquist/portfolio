---
title: 'Trading Co-Pilot'
order: 4
date: '2026-11-23'
kind: 'Personal automation'
summary: 'A Python service that watches my brokerage account and sends updates to Slack. It can draft an order, but its permissions stop it from placing one.'
pitch: 'A service that watches my brokerage account and messages me in Slack. It can draft an order, but its permissions stop it from placing one.'
tags:
  - Python
  - AI agents
  - MCP
  - Slack
  - Interactive Brokers
tone: '#e5ebf0'
cover: '/images/projects/trading-copilot/cover.webp'
coverAlt: 'A phone showing a short message about a position rejecting resistance, with buttons to ask for a second opinion or review a staged order'
published: true
---

I started with a bot that read the S&P 500 option chain and posted paper signals to Slack. Within a few weeks I’d built a desktop terminal with live charts and one-click trading. I was spending more time watching the market than before.

So I replaced the screen with messages.

## Deciding what to send

Python checks my open positions, sector rotation and overnight futures on a schedule. It tracks each position as it approaches a price level, tests it and either turns back or breaks through.

Only then does a language model see the event. It can stay quiet, send a short note or send a note with a draft order. Most events end in silence. If the model is unavailable, the service still sends stop breaches and exit signals using a plain text template.

Each Slack thread stores the conversation ID. If I reply hours later to ask what changed, or to snooze a watcher for the day, the context is still there.

## A draft on my phone

I use the Interactive Brokers connector for quotes and positions, and a separate MCP server for my journal, watchlists and simulations. The agent has permission to create a draft in IBKR Mobile. Its local permissions block calls to submit, change or cancel orders.

That separation grew out of my [Brokerage MCP server](/projects/brokerage-mcp). The newer service stays private because the code lives alongside my journal, playbooks and broker settings.

## Asking for a second opinion

From any thread I can ask Claude to challenge the idea. It gets the original event, the conversation and a snapshot of the account, with no tools. For example, it might point out that I already hold two positions exposed to the same industry. The first model replies once to explain where they disagree.

I still use the desktop app at weekends to look through the journal and plan the week. During market hours I can leave it closed.
