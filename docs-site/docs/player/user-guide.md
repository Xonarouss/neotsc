---
title: Player guide
---

# Player guide

## 1. Pointing NeoTSC to RailWorks

On launch, NeoTSC automatically detects Steam libraries containing `RailWorks\Assets` and `RailWorks\Content`. You can also adjust or verify your installation path under **Options → RailWorks Path** in the launcher.

## 2. Picking a route, service & station

1. Open **Drive** and click the route card to pick any installed route (complete with `RouteInformation/image.png` thumbnails and `RouteProperties.xml` coordinates).
2. Switch between **Map**, **Satellite**, **Street**, or **Tracks** layers on the interactive route map to inspect all parsed `Tracks.bin` stations and `Track Tiles/*.bin` curves.
3. Click any station marker directly on the map or choose a scenario/service from the list.

## 3. Choosing a train & livery

1. Open the **Train** selector to browse grouped rolling stock and `PreLoad/*.bin` consists (such as *ChrisTrains Stadler Flirt 3*, *NS ICNG*, *NS VIRM4*, *NS SNG*, and *Stadler GTW*).
2. Select a livery variant in the **Livery** dropdown—the 3D WebGL `.GeoPcDx` preview updates live with the matching `.TgPcDx` livery textures.
3. Toggle between **Outside view**, **Passenger view**, and **Driver's view**, drag to orbit, and scroll to zoom.

## 4. Starting your duty

Set the simulation **Time**, **Date**, and **Weather**, then click **Start the duty** to launch `NeoTSC.exe --world` directly into the 3D simulation without waiting on legacy scenario editors.
