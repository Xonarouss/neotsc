---
title: Compatibility
---

# Compatibility

NeoTSC is designed for existing **Train Simulator Classic (RailWorks)** installations, routes, and rolling stock.

## Supported file formats

| Format | Support | Notes |
| --- | --- | --- |
| `SERZ v1` binary `.bin` | Native Rust parser | Lossless opcode & string-table decoder; no `serz.exe` needed |
| `.GeoPcDx` | Native 3D parser | Multi-vertex-buffer, `TRIANGLESTRIP` / `TRIANGLELIST`, `TransformDependency`, LOD0 filtering |
| `.TgPcDx` | Native decoder | `COLA8888`, `COL888`, DXT1, DXT3, DXT5 mipmaps |
| `.ap` archives | Direct VFS mount | Read transparently with loose-file override priority |
| `Tracks.bin` & `Track Tiles` | Native parser | Station platforms, track curves, and road curves |

## Tested rolling stock & routes

- **ChrisTrains:** Stadler Flirt 3, NS ICNG, NS VIRM4 / VIRM6 / VIRMm, NS SNG, Stadler GTW DMU/EMU, NS DDZ / DD-IRM
- **Dutch & European freeware routes:** `'t Midden van Nederland V3.0`, `Noordwest Nederland`, `Oost-Nederland`, `Achterhoek- & Twentelijnen`, `Zuid-West Nederland`, and stock DTG routes
