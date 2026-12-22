---
title: 'Ink Magic'
order: 5
hasDemo: true
date: '2026-08-01'
kind: 'iPad app'
summary: 'An iPad app for children learning to write Chinese. Each character starts as a sequence of strokes and ends with a picture, spoken words and a sentence.'
pitch: 'Trace the Chinese character for mountain and the strokes turn into a ridge. Each stroke plays a note along the way.'
tags:
  - TypeScript
  - iPad
  - Offline
tone: '#160f2a'
cover: '/images/projects/ink-magic/cover.webp'
coverAlt: 'Tracing the character 山 (mountain) on a practice grid in Ink Magic'
homeCover: '/images/projects/ink-magic/reveal.webp'
homeCoverAlt: 'Glowing mountain illustration revealed after tracing the character in Ink Magic'
published: true
---

<script>
	import InkMagicDemo from '#lib/components/projects/InkMagicDemo.svelte';
</script>

For children who rarely see written Chinese outside a lesson, it can be hard to connect a page of practice strokes with the words they know by ear.

I wanted the last stroke to make the connection. Finish 山 and the ink gathers into a mountain ridge. Finish 火 and it becomes a flame.

## Three strokes for a mountain

The app draws each character on a 米字格 practice grid. Children trace over it with a finger, with a hint after a couple of misses. In this smaller version, tap the grid once for each stroke.

<InkMagicDemo />

At first I showed an ink drawing and an emoji scene together. I found the result much easier to follow when I kept just one picture. Below it are words that use the character and an example sentence. Tap any of them to hear it spoken.

![The reveal for 山 pairs the drawing with 高山 and 火山.](/images/projects/ink-magic/reveal.webp)

## From tracing to memory

The 107 characters come from Hong Kong kindergarten word lists. I arranged them into 17 chapters so the stroke count climbs gradually. The games only use characters the child has already traced. Writing one from memory earns a gold star.

![New chapters open once most of the previous chapter is complete.](/images/projects/ink-magic/map.webp)

Children can switch between traditional and simplified characters, and between Cantonese with Jyutping and Mandarin with Pinyin. A build script checks the readings and stroke data against the curriculum.

## A little music

[Hanzi Writer](https://hanziwriter.org) handles the stroke data and grading. I use Web Audio to play a note from a pentatonic scale for each stroke, so writing a character makes a short melody. Speech comes from the iPad’s own voices. Once loaded, the app works offline. I keep the full app private, but the preview above uses the same idea.
