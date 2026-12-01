<p align="center">
  <img src="https://raw.githubusercontent.com/Xonarouss/neotsc/main/public/neotsc-logo.png" alt="NeoTSC" width="340" />
</p>


<p align="center">
  <strong>Train Simulator Classic, rebuilt for modern systems.</strong><br/>
  Open-source · 64-bit Rust · DX12 / Vulkan / Metal
</p>

<p align="center">
  <a href="https://neotsc.com"><img src="https://img.shields.io/badge/website-neotsc.com-0095ff?style=flat-square" alt="Website" /></a>
  <a href="https://github.com/Xonarouss/neotsc"><img src="https://img.shields.io/badge/github-Xonarouss%2Fneotsc-181717?style=flat-square&logo=github" alt="GitHub" /></a>
  <a href="https://discord.gg/ybUPCytdhx"><img src="https://img.shields.io/badge/Discord-Join%20NeoTSC-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Join NeoTSC Discord" /></a>
  <a href="https://github.com/Xonarouss/neotsc/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-green?style=flat-square" alt="License: AGPL-3.0" /></a>
  <a href="https://buymeacoffee.com/xonarous"><img src="https://img.shields.io/badge/☕-Buy%20me%20a%20coffee-ffdd00?style=flat-square&labelColor=000" alt="Buy me a coffee" /></a>
</p>

---

## What is NeoTSC?

**NeoTSC** is a next-generation, open-source **64-bit Rust engine** that lets you run Train Simulator Classic the way it was always meant to be — without the DX9 stutter, 32-bit memory wall, or tile-loading freezes.

It reads your **existing licensed TSC installation** directly (routes, rolling stock, `.ap` archives, SERZ blueprints, Lua scripts) and runs everything natively on modern hardware. No paid assets are ever bundled, modified, or redistributed.

---

## Features

| | Feature | Description |
|---|---|---|
| 🚆 | **DLC & Rolling Stock** | Reads routes, trains, and DLC straight from your existing TSC install |
| 🚶 | **Walk Mode** | True first-person walk on platforms with gravity and collision |
| 🎫 | **Platform Passengers** | Realistic spawning, boarding progress HUD, platform-side door unlock mode |
| 📺 | **Live 3D CTAs** | In-world departure boards that update from the active service in real time |
| 🔊 | **Spatial Audio** | 3D platform PA + onboard announcements tied to track distance and cab state |
| 🖥️ | **Modern Renderer** | DirectX 12, Vulkan, Metal via wgpu — DLSS / FSR / XeSS upscaling |
| 🌦️ | **Dynamic Weather** | Live METAR, rain, snow, windshield wetness + wiper simulation, volumetric fog |
| 🌐 | **Multiplayer** | Walk platforms together, sync live CTAs, shared sessions |
| 🗺️ | **Station-to-Station** | Pick Origin → Destination from Tracks.bin — no Scenario Editor needed |
| 🌙 | **Realistic Lighting** | PBR materials, HDR sky, station/platform emissive lighting, day/night cycle |
| 🎛️ | **Cab Controls** | Fully clickable/draggable levers, gauges, switches, and destination displays |
| 🛤️ | **Track Switches** | Animated switch blades that auto-align to your active route |
| 🌧️ | **Windshield Wipers** | Rain accumulates on the cab glass; wipers physically clear the arc |
| ⚡ | **Catenary Wires** | Overhead contact + messenger wires rendered between all electrified masts |
| 🚀 | **Modern Launcher** | Borderless-fullscreen launcher — choose route, consist count, weather, time |
| 📦 | **Full Pre-loading** | Route tiles and assets fully cached before the loading screen clears |

---

## This repository

This repo is the **website source** for [neotsc.com](https://neotsc.com) — a prerendered SPA built with **Vite + React + TypeScript** and styled with Tailwind CSS.

---

## 🤝 Contributing

NeoTSC is **free and open-source** under the [GNU AGPL v3.0](LICENSE) license, and community contributions — from bug fixes to clean-room DLC compatibility adapters — are warmly welcome!

> **Want to contribute?** Please refer to our full [Contribution & DLC Compatibility Guide on docs.neotsc.com](https://docs.neotsc.com/contributing/) for step-by-step instructions, technical architecture details, and copyright rules.

- **Read-only runtime, zero payware bundling:** Contributors may write clean-room Rust adapters against their own legally installed local Train Simulator Classic (`RailWorks\Assets\` & `Content\`), but **never** commit, copy, or redistribute any proprietary `.GeoPcDx`, `.TgPcDx`, `.bin`, `.ap`, audio, or `.lua`/`.out` files.
- **Guides in this repo:** See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/contributing.md](docs/contributing.md), or open an issue / pull request on [Xonarouss/neotsc](https://github.com/Xonarouss/neotsc).

---

## Credits

- **[NeoOmsi](https://neoomsi.com/)** — Website design template, documentation site design, and open-source UI architecture. Huge thanks to the NeoOmsi team.
- **[Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox)** — Optional avatar character pack (MIT).
- **TS Passenger Announcements (TSA)** (by bartbrinkman) — Optional read-only runtime integration and phrasing compatibility for Dutch & multilingual passenger announcements.

---

## Support

If NeoTSC saves you time, money, or sanity — a coffee goes a long way:

[![Buy Me a Coffee](https://img.shields.io/badge/☕%20Buy%20me%20a%20coffee-ffdd00?style=for-the-badge&logo=buymeacoffee&logoColor=000)](https://buymeacoffee.com/xonarous)

---

## License

This repository is licensed under the **GNU Affero General Public License v3.0**.  
See [LICENSE](LICENSE) for full details.

> NeoTSC is not affiliated with Dovetail Games or Train Simulator Classic.  
> A legal Train Simulator Classic installation is required to use NeoTSC.
