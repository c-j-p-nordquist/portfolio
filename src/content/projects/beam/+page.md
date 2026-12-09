---
title: 'Beam'
order: 2
date: '2026-11-29'
summary: 'Send text, links and files between your own phone and computers from a browser tab. Everything is encrypted on the device before it is sent, and the server only passes along data it cannot read.'
kind: 'Encrypted sharing between your devices'
pitch: 'Open it on your computer, scan the code with your phone, and anything you paste or drop on one shows up on the other. There is no app or account, and the key never leaves your devices, so the server in the middle only ever handles data it cannot read.'
stats:
  - value: '0'
    label: 'accounts, installs or stored messages'
  - value: '256-bit'
    label: 'device-only encryption key'
  - value: '1 GB'
    label: 'per file, device to device'
tags:
  - TypeScript
  - React
  - WebRTC
  - Web Crypto
  - Cloudflare Workers
cover: '/images/projects/beam/cover.webp'
coverAlt: 'Beam on a laptop and an iPhone: the laptop lists a note and a link it sent, and the phone shows them arriving, with a 48 MB file waiting to be accepted'
liveUrl: 'https://beam.cjptech.se'
published: true
---

Beam moves the small things between your own devices: a link from the laptop to the phone, a photo the other way, a code snippet or a door code. It runs in a browser tab on each device, with no app to install, no account and nothing stored on a server.

AirDrop is great until a work laptop, a Linux machine or a different Apple account gets involved. LocalSend solves cross-platform sharing, but still needs an app installed on every device and both devices on the same local network — which breaks on locked-down office Wi-Fi or mobile data. Beam only needs a browser tab and works across networks.

## How it works

Open [beam.cjptech.se](https://beam.cjptech.se) on your computer and scan the QR code with your phone (or share the pairing link). Both tabs show the same four-word room code so you can check they match, and each browser remembers its room for next time. Up to 32 devices can share a room; treat the link like a password, since anyone holding it can join.

![The first screen on a new device: a QR code, the room code, and buttons to share or copy the link](/images/projects/beam/pairing.webp)

From there, paste (`⌘V`), drop a file or type into the box and press **Send** (`⌘↵`). You can broadcast to **Everyone** or pick a single device so the others never even receive ciphertext, and optionally enable **Send on paste**.

![Sending from a laptop. Everyone is selected, so the note and the link go to every device in the room](/images/projects/beam/send.webp)

New items land at the top with a **New** tag and one-tap **Copy**, **Open** or **Download** buttons; files over 25 MB ask before downloading. Items live only in open tabs — you can **Pin** one, **Clear list** locally or **Delete everywhere** (with an eight-second undo), and rotate to a **New room** at any time if a link leaks.

![The same items on the phone. The newest has a New label, and a 48 MB file waits to be accepted](/images/projects/beam/phone.webp)

## Security

The server is a relay that can't read what it relays. Everything else follows from where the key lives.

- **The key never leaves your devices.** Each room has a 256-bit key created in the browser. It travels in the part of the link after `#`, which browsers never send to a server, and Beam removes it from the address bar as soon as the page opens.
- **Everything is encrypted before it is sent.** Messages, files, device names and connection details are encrypted with AES-256-GCM, using keys derived from the room key with HKDF. Each message is tied to its room, sender and recipient and carries its own ID, so the relay can't redirect it, pass it off as coming from another device or replay it.
- **The server can check, but not read.** Connections go through a Cloudflare Durable Object that stores nothing. To join, a device presents a value derived from the key, and the room's address is a hash of that value, so the server can confirm the device belongs without learning the key. Device IDs come from a secret held by each tab, so one device can't pose as another or knock it offline.
- **Direct when the network allows it.** Devices connect peer to peer over WebRTC. When a network blocks that, data goes through the relay instead, still encrypted: up to 25 MB per file that way, up to 1 GB directly.
- **Other devices aren't trusted blindly.** Anything that arrives is rebuilt from a list of allowed fields. Links must be `http` or `https`, previews are only ever made from bytes that actually arrived, never from a web address, and file sizes and the number of transfers at once are capped.
- **No silent room switching.** If you open a Beam link for another room on a device that is already using one, it asks first and shows both room codes.
- **A locked-down page.** A strict Content Security Policy allows no inline scripts and lets the page connect only to Beam's own server. HSTS is on, and the relay limits how much each connection can send.

### What it doesn't hide

- **The link is the key.** Anyone who gets it can join the room.
- **Who talks to whom.** The relay and the STUN servers that set up direct connections (Cloudflare's and Google's) see IP addresses, when devices are online and roughly how much data moves between them, but not what it is. Devices connected directly also see each other's IP address.
- **The devices themselves.** Encryption protects data on the way. A device that is already compromised can read what it receives.

## Reviewed, then redesigned

The first version worked, but a security review with Claude Code found real gaps. A pairing link could silently move a device into someone else's room, the page had no Content Security Policy, and data from other devices went straight into the interface. Those were fixed, Antigravity (a coding agent) took a second pass at the same issues, and the design was then reworked around the two moments that matter most: pairing a new device and grabbing what just arrived on your phone.
