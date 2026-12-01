# Contributing to NeoTSC

Thank you for contributing to **NeoTSC**!

> **Full Guide Online:** Please see our complete **[Contribution & DLC Compatibility Guide on docs.neotsc.com](https://docs.neotsc.com/contributing/)** (and [`docs/contributing.md`](docs/contributing.md)) for the AI-assisted clean-room workflow, full Rust/Lua engine architecture, and verification checklist.

## Key Rules

1. **Zero Proprietary Assets:** Never commit, copy, extract, or distribute any Dovetail Games, Train Simulator Classic, ChrisTrains, or third-party `.GeoPcDx`, `.TgPcDx`, `.bin`, `.ap`, audio, or `.lua`/`.out` scripts. NeoTSC loads legally owned local TSC installations strictly read-only at runtime.
2. **Clean Verification:** Run `cargo test --offline --workspace` and `cargo build --offline --workspace` with zero compiler warnings before opening a pull request against `main` on `https://github.com/Xonarouss/neotsc`.
3. **Open-Source Attribution & Licensing:** All contributions are licensed under **GNU AGPL v3.0** (`LICENSE`). Explicitly credit any upstream open-source tools or libraries used (e.g., bartbrinkman's *TS Passenger Announcements* for optional runtime PA integration).
