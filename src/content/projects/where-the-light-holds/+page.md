---
title: 'Ash & Briar'
order: 4
hasDemo: true
date: '2026-09-25'
kind: 'Browser game'
summary: 'The witch-hunters have fled. The villagers have forty waves to survive. You lay out the maze and decide when the next wave begins.'
pitch: 'A tower defence game in a 1640s village. Build a maze, then watch the hounds find a shortcut through it.'
tags:
  - TypeScript
  - Canvas
  - Game
cover: '/images/projects/where-the-light-holds/cover.webp'
coverAlt: 'An ochre meadow seen from above, ringed by birches and autumn trees, with rows of Palisades forming a winding maze, upgraded towers along the lanes and foes caught in attack effects at the gate'
liveUrl: 'https://where-the-light-holds.philip-bd6.workers.dev'
published: true
---

<script>
	import LightHoldsDemo from '#lib/components/projects/LightHoldsDemo.svelte';
</script>

I wanted a game I could keep open beside my work. I could spend a minute laying out a path, leave the tab alone for an hour and come back to the same quiet board. The game saves between waves and waits for me to send the next one.

## Why I turned the lights on

In the first version, enemies avoided the light cast by towers. It looked good at night, but the towers needed enemies to come close. My favourite visual effect was steering them out of range.

I moved the village into autumn daylight. Now the brightest marks on the board are the attacks themselves, and their colours tell you what kind of damage they do. The interesting part of the maze became the shortcuts.

## Two routes through the same maze

Walkers follow the shortest open path to the hall. Hounds can jump a single palisade if the detour is long enough. Try making a long wall below, then add a second row and send another wave.

<LightHoldsDemo />

Each time a wall moves, I use Dijkstra’s algorithm to calculate the cost of reaching the hall from every tile. A walker sees a wall as impassable. A hound pays extra to jump it. Later on, crows fly straight over the whole thing.

## Playing the same day twice

The campaign spans five chapters, four maps and nine types of tower. A change to one upgrade can play out very differently forty waves later, so I wanted to be able to replay a run exactly.

The simulation uses fixed time steps and a seeded random number generator. It runs independently of the Canvas renderer, which lets me test tower interactions and have bots play the campaign without opening a browser.

That also gave me the Daily Parish. The date sets the seed, so everyone gets the same map and conditions for the day without a server.
