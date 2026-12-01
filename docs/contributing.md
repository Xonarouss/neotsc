# Contributing & DLC Compatibility

Thank you for helping grow **NeoTSC**! Whether you are fixing a shader quirk, improving documentation, or writing a clean-room compatibility bridge for third-party Train Simulator Classic (TSC) rolling stock and routes, this guide explains our community workflow, technical architecture, strict copyright boundaries, and PR requirements.

> **Online Docs:** [https://docs.neotsc.com/contributing/](https://docs.neotsc.com/contributing/)

---

## Strict Copyright & Anti-Piracy Rules

NeoTSC is open-source software licensed under **GNU AGPL v3.0**. Because Train Simulator Classic routes, locomotives, and add-ons are copyrighted proprietary works (by Dovetail Games, ChrisTrains, and third-party developers), every contribution **must** follow these rules without exception:

- **Never** copy, commit, attach to an issue/PR, or redistribute any proprietary `.GeoPcDx`, `.TgPcDx`, `.bin`, `.ap`, `.dav`/audio, `.lua`/`.out` scripts, or raw decompiled dumps.
- **Never** upload screenshots or pastes containing extracted payware assets or proprietary script source.
- NeoTSC **must** read all TSC and add-on assets **strictly read-only at runtime** from the player's own legally purchased local `RailWorks\Assets\` and `Content\` directory via `RailWorksVfs`.
- Sharing or requesting pirated add-ons or extracted files in issues, PRs, or Discord results in an immediate permanent ban.

If your contribution builds on third-party **open-source** libraries or tools (for example, our optional read-only runtime integration for *TS Passenger Announcements*, credited to bartbrinkman in `announcements.rs` and `mei.rs`), clearly document the upstream license and credit the author in your PR.

---

## Community DLC Strategy & AI ("Vibe Coding") Workflow

Because NeoTSC loads encrypted or compiled TSC content directly from the user's disk without modifying files, contributors can add support for additional third-party rolling stock and routes purely by extending NeoTSC's **native Rust parsers, Lua VM bridge, and renderer**.

1. **Point to your own local TSC installation read-only** (for example `D:\SteamLibrary\steamapps\common\RailWorks`) — keep it completely outside Git.
2. **Inspect formats dynamically in NeoTSC:** Use NeoTSC's lossless `SERZ v1` parser (`neorail_formats::serz`), `.GeoPcDx` role classifier (`neorail_formats::geopcdx`), and launcher Lua inspector (`neorail_formats::lua_inspect`) to observe blueprint node names, control min/max bounds, animation clips, and texture paths at runtime.
3. **Write generic or per-developer bridge rules:** Fix general engine behavior (e.g., gauge scaling rules, Lua API hooks, `ActivateNode` guards, or proxy audio conditions) cleanly in Rust.
4. **Never copy third-party assets into the repo:** Only your clean-room Rust code, WGSL shaders, UI updates, and synthetic unit tests go into commits.

---

## Technical Architecture: How DLC Trains Work in NeoTSC

NeoTSC's engine is split into three workspace crates under `crates/`:

- **`neorail_formats`**: Read-only container and format decoders (`vfs.rs`, `cache.rs`, `serz.rs`, `vehicle.rs`, `geopcdx.rs`, `tgpcdx.rs`, `ban.rs`, `audio.rs`, `world_3d.rs`, `route.rs`, `mei.rs`).
- **`neorail_engine`**: Simulation physics, pure-Rust Lua VM & bridge (`lua_vm.rs`, `lua_bridge.rs`), 3D world builder (`world_builder.rs`), `wgpu` forward renderer (`renderer.rs`, `shaders.wgsl`), Walk Mode (`sim.rs`), AI trains (`ai_trains.rs`), passengers/avatars (`passengers.rs`, `pack_mesh.rs`), road traffic (`traffic.rs`), spatial audio & PA announcements (`audio.rs`, `announcements.rs`), and HUD (`hud_ui.rs`, `route_map.rs`).
- **`neorail_app`**: Desktop launcher backend (`launcher_server.rs`, `ui_options.rs`, `state.rs`) and UI (`launcher_ui/`).

---

## Pull Request & Verification Checklist

1. Branch clearly (e.g., `feat/compat-<developer>-<train>`).
2. Add synthetic unit tests that require zero proprietary local files.
3. Run `cargo test --offline --workspace` with **0 failures and 0 compiler warnings**.
4. Build and verify debug binaries (`cargo build --offline --workspace` -> `neotsc-engine.exe` & `NeoTSC.exe`) for 60+ FPS performance and zero regressions across supported fleets.
5. Verify `git status` contains zero proprietary assets, scripts, secrets, or local machine paths.
