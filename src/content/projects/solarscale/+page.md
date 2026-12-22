---
title: 'Solarscale'
order: 6
date: '2026-11-26'
kind: '3D visualisation'
summary: 'A browser model of the Solar System with four ways to compare planet sizes and distances. In the most accurate view, it’s surprisingly hard to find Earth.'
pitch: 'Switch from a familiar view of the Solar System to true scale and see how quickly the planets disappear.'
tags:
  - TypeScript
  - Three.js
  - AI agents
  - MCP
  - Cloudflare Workers
tone: '#030511'
cover: '/images/projects/solarscale/cover.webp'
coverAlt: 'A 3D view of the Solar System with the Sun at the centre, planets along glowing orbits, an asteroid belt, scale-mode controls at the top and an Earth info card on the right'
liveUrl: 'https://solarscale.philip-bd6.workers.dev'
repoUrl: 'https://github.com/c-j-p-nordquist/solarscale'
published: true
---

Start in Explorer, where the planets are large enough to see and the orbits fit on screen. Switch to True Size to shrink the planets to their relative diameters. Then switch to True Scale to put the space back between them.

The fourth view, Compare, puts the planets next to each other. At that distance you can see the difference in diameter directly.

## Finding a planet again

Putting a tiny sphere millions of units from the centre of a Three.js scene made it hard to keep it in view. A camera that could show the entire system could clip a planet as it moved in for a close look. I had to tighten the camera framing and adjust its near and far limits around the target.

Browser tests caught problems with the camera and layout. The TypeScript checks and production build had both passed.

## Dividing up the work

I used this project to try running five Gemini 4 Neon agents in parallel in Antigravity. They split up the data, procedural textures, scene, interface and browser testing. The textures were easy to separate. One agent could draw clouds, rings and planet surfaces on offscreen canvases without touching the camera code.

The scale controls were harder. The interface and camera had slightly different ideas about what should stay in focus when the mode changed. I spent the integration pass getting those pieces to agree.

I used the Cloudflare MCP server to connect the GitHub repository to Workers Builds and check the deployed site. For a project like this I’d split out the textures and browser tests again, and keep the controls and camera together.
