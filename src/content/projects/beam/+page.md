---
title: 'Beam'
order: 2
date: '2026-11-29'
kind: 'Browser app'
summary: 'Beam sends links, notes and files between two browser tabs, encrypted before they leave the device. You pair the devices with a QR code. There’s no app to install or account to create.'
pitch: 'Encrypted transfer of links, notes and files between your own devices, from a browser tab.'
tags:
  - TypeScript
  - React
  - WebRTC
  - Web Crypto
  - Cloudflare Workers
tone: '#c8c7fe'
cover: '/images/projects/beam/cover.webp'
coverAlt: 'Beam on a laptop and an iPhone: the laptop lists a note and a link it sent, and the phone shows them arriving, with a 48 MB file waiting to be accepted'
liveUrl: 'https://beam.cjptech.se'
published: true
---

I wanted to open a link from my work laptop on my phone. That gets awkward when the laptop is on office Wi-Fi, the phone is on mobile data and I can’t install anything on the laptop.

A browser tab was the one thing I could count on having at both ends.

## Pairing two devices

Open [Beam](https://beam.cjptech.se) on one device and scan the QR code with the other. Check that the four words match on both screens. The browsers remember the room, so the next transfer starts with a paste.

![The pairing screen shows the QR code and four words to compare on both devices.](/images/projects/beam/pairing.webp)

A room can hold up to 32 devices. You can send to everyone or pick one recipient. If you choose a single device, the others don’t receive a copy of the encrypted message.

![A link and a note sent to everyone in the room.](/images/projects/beam/send.webp)

The most recent item is always at the top. On a phone, the first thing I usually want to do is copy the text or open the link, so both actions sit beside the item. Files over 25 MB wait for acceptance.

![The same items on the phone, with a 48 MB file waiting for confirmation.](/images/projects/beam/phone.webp)

## What travels through the server

The browser generates a 256-bit room key. The pairing link carries it after the `#`, outside the part of the URL sent to the server. Beam removes it from the address bar when the page loads. Anyone with the full link can join, so if it gets shared by mistake, start a new room.

The browsers derive keys from the room key using HKDF and encrypt messages, files, device names and connection details with AES-GCM. A Cloudflare Durable Object checks a value derived from the key when a device joins. It relays encrypted data without keeping a message history.

When the network allows a direct WebRTC connection, files can be up to 1 GB. Otherwise the encrypted transfer goes through the relay, with a 25 MB limit per file.

## What the design leaves visible

The relay and connection services can see metadata such as IP addresses and timing. Directly connected devices also see each other’s IP addresses. A compromised device can read whatever arrives on it.

One problem in the first version was especially easy to miss. Opening a pairing link silently moved a device to another room. A review with Claude Code caught it, along with missing checks on incoming data and a missing content security policy. I fixed those issues and used Antigravity for a second pass. Now Beam shows both room codes and asks before switching.
