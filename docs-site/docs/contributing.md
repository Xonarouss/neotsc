---
slug: /contributing/
title: Contributing & DLC Compatibility
sidebar_position: 1
---

# Contributing & DLC Compatibility

Thank you for helping grow **NeoTSC**! Whether you are fixing a shader quirk, improving documentation, or writing a clean-room compatibility bridge for third-party Train Simulator Classic (TSC) rolling stock and routes, this guide explains our community workflow, technical architecture, strict copyright boundaries, and PR requirements.

---

## Strict Copyright & Anti-Piracy Rules

NeoTSC is open-source software licensed under **GNU AGPL v3.0**. Because Train Simulator Classic routes, locomotives, and add-ons are copyrighted proprietary works (by Dovetail Games, ChrisTrains, and third-party developers), every contribution **must** follow these rules without exception:

:::danger Zero Tolerance for Proprietary Content
- **Never** copy, commit, attach to an issue/PR, or redistribute any proprietary `.GeoPcDx`, `.TgPcDx`, `.bin`, `.ap`, `.dav`/audio, `.lua`/`.out` scripts, or raw decompiled dumps.
- **Never** upload screenshots or pastes containing extracted payware assets or proprietary script source.
- NeoTSC **must** read all TSC and add-on assets **strictly read-only at runtime** from the player's own legally purchased local `RailWorks\Assets\` and `Content\` directory via `RailWorksVfs`.
- Sharing or requesting pirated add-ons or extracted files in issues, PRs, or Discord results in an immediate permanent ban.
:::

If your contribution builds on third-party **open-source** libraries or tools (for example, our optional read-only runtime integration for *TS Passenger Announcements*, credited to bartbrinkman in `announcements.rs` and `mei.rs`), clearly document the upstream license and credit the author in your PR.

---

## Community DLC Strategy & AI ("Vibe Coding") Workflow

Because NeoTSC loads encrypted or compiled TSC content directly from the user's disk without modifying files, contributors can add support for additional third-party rolling stock and routes purely by extending NeoTSC's **native Rust parsers, Lua VM bridge, and renderer**.

You can pair with AI coding assistants (such as **Gemini**, **Claude**, or **Cursor**) right inside your local workspace to accelerate clean-room compatibility work:

1. **Point to your own local TSC installation read-only** (for example `D:\SteamLibrary\steamapps\common\RailWorks`) — keep it completely outside Git.
2. **Inspect formats dynamically in NeoTSC:** Let NeoTSC's lossless `SERZ v1` parser (`neorail_formats::serz`), `.GeoPcDx` role classifier (`neorail_formats::geopcdx`), and launcher Lua inspector (`neorail_formats::lua_inspect`) report blueprint node names, control min/max bounds, animation clips, and texture paths at runtime.
3. **Write generic or per-developer bridge rules:** Fix general engine behavior (e.g., gauge scaling rules, Lua API hooks, `ActivateNode` guards, or proxy audio conditions) rather than hardcoding single-train hacks wherever possible.
4. **Never ask AI assistants to copy or commit third-party files into the repository.** Only your clean-room Rust code, WGSL shaders, UI changes, and synthetic unit tests go into the commit.

---

## Technical Architecture: How DLC Trains Work in NeoTSC

NeoTSC's engine is split into three workspace crates under `crates/`:

- **`neorail_formats`** — Read-only container and file-format decoders.
- **`neorail_engine`** — Physics, pure-Rust Lua VM + TSC runtime bridge, 3D world builder, `wgpu` forward renderer, AI trains, passengers, road traffic, spatial audio mixer, and in-game HUD.
- **`neorail_app`** — Desktop launcher backend (`launcher_server.rs`, options, profile state) and web UI (`launcher_ui/`).

### 1. Read-Only Asset & Blueprint Loading (`neorail_formats`)

| Module | Responsibility |
| --- | --- |
| `vfs.rs` & `cache.rs` | Read-only virtual filesystem mounting `.ap` ZIP archives transparently with loose-file override priority |
| `serz.rs` | Lossless native `SERZ v1` binary `.bin` parser — decodes routes, blueprints, scenarios, and sound proxies without `serz.exe` |
| `vehicle.rs` | Extracts consist car ordering, bogie spacing, `ControlValues` specs, `EngineScript`, `CargoComponent`, doorways, and `DestBoardsInternal` / `DestBoards Inside` child blueprints |
| `geopcdx.rs` & `tgpcdx.rs` | Parses `.GeoPcDx` multi-batch geometry, classifies `GeoNodeRole` (`DestBoard`, `CrossingBoom`, `SignalAspect*`), and decodes `.TgPcDx` textures (DXT1/DXT3/DXT5/`COLA8888`) |
| `ban.rs` | Decodes `.ban` keyframe skeletal transforms for doors, pantographs, mirrors, wipers, and cab levers |
| `audio.rs` | Parses `.dav` audio and `.proxyxml`/`.xml` sound proxy graphs (`ProxyLoopCondition`: `ValueInRange`, `ValueIsChanging`, `ValueIsChangingUp`, `ValueIsChangingDown`, plus `gate_time_s`) |
| `world_3d.rs` & `route.rs` | Loads `Tracks.bin`, track/road lofts (`XSec`), scenery tiles, station platform markers, and `Scenario.bin` AI services |
| `mei.rs` | Read-only PyInstaller `MEI` archive reader used for optional open-source *TS Passenger Announcements* integration |

### 2. Pure-Rust Lua 5.0/5.1 VM & Runtime Bridge (`lua_vm.rs` & `lua_bridge.rs`)

Most European TSC rolling stock (such as ChrisTrains EMUs and DMUs) relies on compiled Lua 5.0 (`.out`) or source `.lua` engine scripts to compute safety systems (ATB, PZB, ETCS/LZB), door timers, destination indexes, and dashboard screens.

Inside `crates/neorail_engine/src/lua_vm.rs` and `crates/neorail_engine/src/lua_bridge.rs`:

- **`TscHostState` & `VehicleLuaState::from_consist`** mount each powered car's script into a sandboxed pure-Rust Lua VM and seed `blueprint_control_ranges` directly from the blueprint's `ControlValues`.
- **Intercepted RailWorks `Call(...)` APIs** route through `TscHostState::engine_call`, including:
  - `GetControlValue`, `SetControlValue`, `SetControlTargetValue`, `GetControlMinimum`, `GetControlMaximum`, `LockControl`
  - `Activate` and `ActivateNode` (with structural/interior mesh protection so initialization calls never hide cab furniture, windows, doors, or coach shells)
  - Simulation telemetry calls (`GetSpeed`, `GetAcceleration`, `GetTractiveEffort`, `GetSimulationTime`, `GetTimeOfDay`, `GetIsPlayer`)
- **Cab Gauges, Displays & Door Timing:**
  - Analog gauges (`GaugeSpeed`, `GaugeBrake`) calibrate against each blueprint's real control range rather than hardcoded constants.
  - Cruise-control and consist readouts (e.g., `Tempomaat`, 5-digit `treinstel5`, and destination index slots via `active_destination_slot`) map directly into cab LED/digit renderers without artificial overlay MFDs.
  - Door animation duration is resolved per blueprint (`door_anim_duration_secs`, clamped safely to `2.0..4.5 s` with a `2.40 s` closing warning lead before `door_close`).

### 3. World Building, Interior Displays & Renderer (`world_builder.rs` & `renderer.rs`)

- **Display Filtering & Native Parity (`world_builder.rs`):** `suppress_car_layer_ris_and_dup_destboards_for_operator` preserves native operator-specific matrix displays (for example non-NS Stadler passenger view boards) while suppressing conflicting static decals (`baseText`, `decal_ris`, `id_*digit*`) inside dynamic NS `RIS` / `RIS2025` regions.
- **Rotating OBIS & ProRail Live CTAs (`renderer.rs` & `world_builder.rs`):** `synthesize_pax_obis_bg_for_uv` renders the rotating 3-tab 12-second NS OBIS display, while `is_cta_blueprint`, `parse_cta_config`, and `render_cta_dest_label_rgba` drive track-accurate ProRail platform departure indicators (`1024x256` crisp destination cards with anti-Z-fighting decal separation).
- **Level Crossings & Traffic (`world_builder.rs`, `traffic.rs`):** `deduplicate_crossing_props` atomically deduplicates overlapping crossing barriers and lamps, `is_crossing_lamp_mesh` extracts Dutch/English flasher lenses, and `try_extract_scenery_parked_car` normalizes extracted route vehicles for road traffic with lane offsets clamped to road `XSec` half-width.

### 4. Simulation, AI Trains, Passengers & Spatial Audio

- **Consist Physics & Walk Mode (`sim.rs`):** Enforces door-traction interlocks, doorway-clamped `CarWalkableSurface` floor sampling so walking through open doors never warps into roofs, and smooth platform-gap grounding (`step_walk`).
- **Scenario AI Traffic (`ai_trains.rs`):** `AiTrainSystem::build_with_consists` and `step_with_sim_time` route `Scenario.bin` AI services across turnouts, honor scheduled start/departure times when available, enforce inter-train minimum headway braking, and handle corridor turnarounds cleanly.
- **Passengers & RealisticPax (`passengers.rs`, `pack_mesh.rs`):** `PlatformPaxSystem` guides boarding passengers through unlocked doors down the coach aisle into available interior `SeatAnchor` seats; `pack_mesh.rs` decodes uncompressed & RLE `.tga` textures, rejects uniform-zero black placeholder textures, and relaxes T-pose/A-pose human rigs after normalization.
- **Spatial Audio & PA (`audio.rs`, `announcements.rs`):** `EngineAudioSystem` enforces single-pass vs. looped playback conditions, clip cooldowns, and sequential announcement mixing; `AnnouncementEngine` & `AnnouncementTracker` drive station/destination announcements with `NS` / `DB ICE` PA DSP effects.

---

## Pull Request & Verification Checklist

Before opening a pull request against [Xonarouss/neotsc](https://github.com/Xonarouss/neotsc):

1. **Use a focused feature branch:** Name compatibility branches clearly, e.g. `feat/compat-<developer>-<train>` or `fix/<subsystem>-<summary>`.
2. **Add unit tests:** Put synthetic, self-contained tests alongside your module (requiring no proprietary local files in CI). Wrap any optional local-TSC integration tests so they skip gracefully when RailWorks is not present.
3. **Run the workspace test suite with zero warnings:**
   ```powershell
   cargo test --offline --workspace
   ```
4. **Build and smoke-test the debug engine:**
   ```powershell
   cargo build --offline --workspace
   ```
   Verify smooth frame pacing (`60+ FPS` target on reference routes), clean cab/OBIS/CTA rendering, and zero regressions on existing supported fleets (e.g., ChrisTrains VIRM, SNG, ICNG, Stadler Flirt 3 / GTW).
5. **Audit `git status`:** Confirm zero `.GeoPcDx`, `.TgPcDx`, `.bin`, `.ap`, `.dav`, `.lua`/`.out`, credentials, or local machine paths are staged.
6. **Credit upstream open-source work & target `main` cleanly** with a concise description of what changed and how it was verified.
