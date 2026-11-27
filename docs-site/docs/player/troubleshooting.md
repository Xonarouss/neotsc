---
title: Troubleshooting
---

# Troubleshooting

## RailWorks installation not found

If NeoTSC does not automatically find `RailWorks`, open **Options → RailWorks Path** and select the directory containing `Assets/` and `Content/`.

## Missing train or route textures

- NeoTSC reads `.ap` archives directly without requiring manual extraction.
- Make sure the route or rolling stock package is installed in your `RailWorks\Assets` or `RailWorks\Content\Routes` directory.
- If a third-party freeware route depends on external asset packs (e.g. *ChrisTrains*, *DTS_NL*, *Coha*, *VP*), ensure those asset folders are present in `Assets/`.

## 3D preview shows no mesh

Verify that the selected consist in `PreLoad/*.bin` points to a valid Engine/Wagon `.bin` with a `<GeometryID>` referencing an existing `.GeoPcDx` file.
