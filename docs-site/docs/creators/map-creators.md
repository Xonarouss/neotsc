---
title: Route & Track Tiles
---

# Route & Track Tiles (`Tracks.bin`)

NeoTSC natively parses RailWorks binary `SERZ v1` route files without relying on `serz.exe`.

## How NeoTSC reads your route

- **`RouteProperties.xml`**: Reads display name, description, and `Origin` (`Lat`, `Long`) to anchor the interactive map to real-world coordinates.
- **`RouteInformation/image.png`**: Used as the route thumbnail in the Route Picker and Drive cards.
- **`Tracks.bin`**: Parses `Network::cTrackMarkerProperty` (`Platform marker.xml`, `Destination marker.xml`, `Siding marker.xml`) using `cFarVector2` (`RouteCoordinate * 1024 + TileCoordinate`).
- **`Networks/Track Tiles/*.bin` & `Road Tiles/*.bin`**: Parses `cCurveStraight`, `cCurveArc`, and `cCurveEasement` segments into continuous polylines for the 2D/satellite route map and 3D trackbed.
- **`Scenarios/*/ScenarioProperties.xml`**: Reads scenario titles, descriptions, and player consist info.
