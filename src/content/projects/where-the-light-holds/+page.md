---
title: 'Ash & Briar'
order: 4
hasDemo: true
date: '2026-09-25'
summary: 'A maze tower defense game for desktop browsers, set in a 1640s folk-horror village. There is no install, account or timer between waves: you build the maze at your own pace and send the next wave when you are ready.'
kind: 'Game for desktop browsers'
pitch: 'A folk-horror tower defense made to sit open beside other work. The witch-hunters have fled, and the villagers have to hold the parish. You build a maze out of Palisades and towers, hounds leap it and crows fly over it, and the next wave only starts when you send it.'
stats:
  - value: '40'
    label: 'waves in 5 chapters'
  - value: '9'
    label: 'towers with branching upgrades'
  - value: '4'
    label: 'maps'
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

I made this game for myself: something quick to pick up that I could keep open in a browser tab alongside other work. Between waves the board sits still for as long as you like, so you can lay out a maze, step away and send the next wave when you come back.

It is the 1640s. The witch-hunters burned a witch and fled the valley, and the hunters, smiths and one hedge-apothecary left behind have to hold the parish against what came after. The board is drawn like a woodcut on an overcast autumn meadow. Attack effects are the brightest things on it and their colour tells you the damage type, while foes wear muted period colours and are told apart by shape.

## How it plays

You build the maze out of 5-gold Palisades and place towers along it. Foes take the shortest path to your hall, so a longer road gives your towers more time to work. Later chapters bend that rule: hounds leap a single Palisade unless a tower or a wall two thick stops them, and crows fly straight to the hall where catapults can't reach them.

- **Nine towers**, from the Crossbow, Catapult and Hex Stone to support works like the Watchfire, Smithy and Mill. Each one branches as you upgrade it, and the last tier changes what a tower does rather than adding a few percent: a Crossbow becomes a Repeater or a Ballista, and then a Siege Ballista that knocks foes back or an Iron Harpoon that pulls flyers down for the ground towers.
- **Damage against armor.** Pierce, Blunt, Magic and Pure each do well and badly against different armor, and some pairs of towers set up combos for each other.
- **40 waves in five chapters.** Each chapter brings in one new idea, mixes it with everything before it and ends with a boss built around it: The Huntsman, Black Shuck, the Wicker Giant, The Cinder Saint and The Pale Rider.
- **Relics and omens.** You draft a relic before the first wave and again as the campaign goes on, or seal a Dark Pact for power at a price. Omens such as Blood Moon or Thick Fog change single waves, and the side panel warns you a wave ahead.
- **Four maps:** The Ashfield, Blackmire Fen, Gallows Crags, and Briar Heath, which the run seed reshapes. High ground gives a tower more reach, and peat and mire slow foes down.
- **Ways to replay it:** four difficulties, optional Parish Oaths that make a run harder, a Daily Parish where everyone gets the same seed, map and oaths for the day, and an endless mode after wave 40.

Runs save between waves, each tower keeps a record of what it has killed, and the sound is all synthesized in the browser. It's made for mouse and keyboard, but it also works on a tablet: pinch to zoom and drag to paint walls.

Try placing Palisades and towers on a small slice of the board below to see how walkers and jumpers route differently:

<LightHoldsDemo />

The first version was set at night, and foes avoided the light of your towers. It looked good but played badly: the towers needed foes close, and the rule pushed them away. I dropped it, moved the game into daylight and a folk-horror village, and used jumpers and flyers to keep the pathfinding interesting.

## Under the hood

- TypeScript, Vite and Preact
- Canvas 2D rendering, with no art pipeline: towers, foes, terrain and weather are drawn in code
- A deterministic simulation with unit tests
- Headless balance bots that play the real simulation
- Synthesized sound with WebAudio
- Deployed as a static site on Cloudflare Workers

The game simulation runs on fixed ticks with a seeded PRNG completely separate from the Canvas renderer, so full waves and edge-case tower interactions can be verified in fast headless unit tests, and bots can play the whole campaign to check a balance change before I play it. The same determinism gives the Daily Parish without a server: the date picks the seed. Pathfinding uses a Dijkstra distance field recalculated from the hall whenever the maze changes. Walkers treat Palisades as solid walls, while jumpers pay a higher cost to leap a single Palisade rather than walk around a long corridor, which lets a maze funnel the two groups into different kill zones.
