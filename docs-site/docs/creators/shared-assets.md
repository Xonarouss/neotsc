---
title: Shared Assets & .ap Archives
---

# Shared Assets & `.ap` Archives

NeoTSC mounts RailWorks content through a unified Virtual File System (`RailWorksVfs`):

1. Loose files in `Assets/<Provider>/<Product>/...` take priority over packed files (matching RailWorks override rules).
2. Packed `.ap` ZIP archives (such as `MainContent.ap` or `Assets.ap`) are read directly in memory without extracting gigabytes of files to disk.
3. Case-insensitive path lookup resolves mixed-case blueprint references in `GeometryID` and `TextureByName` cleanly.
