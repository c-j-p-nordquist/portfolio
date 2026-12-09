---
title: 'Ink Magic'
order: 5
hasDemo: true
date: '2026-08-01'
summary: 'An iPad app that teaches kids to write Chinese characters. Trace a character stroke by stroke, and the ink turns into what it means.'
kind: 'iPad app'
pitch: 'Made for kids learning to write Chinese without much of the language around them. They trace a character stroke by stroke and the ink turns into a drawing of what it means, so practice feels more like play than homework.'
stats:
  - value: '107'
    label: 'characters'
  - value: '17'
    label: 'chapters'
  - value: '3'
    label: 'games in the play corner'
tags:
  - TypeScript
  - iPad
  - Offline
cover: '/images/projects/ink-magic/cover.webp'
coverAlt: 'Tracing the character 山 (mountain) on a practice grid in Ink Magic'
homeCover: '/images/projects/ink-magic/reveal.webp'
homeCoverAlt: 'Glowing mountain illustration revealed after tracing the character in Ink Magic'
published: true
---

<script>
	import InkMagicDemo from '#lib/components/projects/InkMagicDemo.svelte';
</script>

Kids learning Chinese outside a Chinese-speaking environment get little everyday exposure to the written language. Reading comes slowly and writing comes slower. I wanted practice to feel like play rather than homework, so I built a small spellbook for the iPad.

## How it works

A character first draws itself, stroke by stroke, on a classic 米字格 practice grid. Then it's the child's turn to trace it. Grading is forgiving for small fingers: hints appear after a couple of misses, and a wrong stroke is never a dead end.

When the last stroke lands, the ink lifts off the page. For pictographic characters, the droplets scatter and reassemble into a line drawing of the meaning, so 山 becomes a mountain ridge and 火 becomes a flame. The interactive preview below gives a click-or-tap taste of the stroke progression and reveal from the full Hanzi Writer iPad tracing app:

<InkMagicDemo />

Each reveal also offers up to two real words that use the character, plus an example sentence. Everything is tappable to hear it spoken.

![The finished reveal for 山: a mountain drawing, the words 高山 and 火山, and an example sentence](/images/projects/ink-magic/reveal.webp)

## What's in it

- 107 characters in 17 chapters, taken from Hong Kong kindergarten word lists and ordered so the stroke count climbs gently
- Traditional or Simplified script, with Cantonese (jyutping) or Mandarin (pinyin) readings
- A play corner with three games, built only from characters the child has already traced
- Spell Casting: draw any learned character from memory on a blank page, and the app recognises it on the device
- Writing from memory, with no demo first, earns a gold star
- Fully offline, with no accounts, cookies, analytics or network requests after the page loads

![The chapter map, where each chapter opens once most of the previous one is written](/images/projects/ink-magic/map.webp)

## One picture per reveal

Every reveal shows one clear picture: either the ink drawing or an emoji scene, never both at once. Small children do better with one thing to look at than with a collage, and the app got easier to follow once I cut the features that broke that rule.

## Under the hood

Vite and TypeScript with no framework; the app is a small state machine rendering DOM. Stroke data and grading come from [Hanzi Writer](https://hanziwriter.org). The whole curriculum lives in one JSON file, and a validation script regenerates the stroke data and checks readings, shapes and coverage on every build.

Sound is synthesised with WebAudio. Every stroke plays a note on a pentatonic scale, so writing a character composes a tiny melody. Speech uses the iPad's built-in Chinese voices, and the app deploys as static files to Cloudflare Workers for our own family iPads rather than as a public site.
