/* global L */
const map = L.map("map", {
  center: [52.12, 5.45],
  zoom: 8,
  zoomControl: false,
  attributionControl: true,
  preferCanvas: true,
  fadeAnimation: false,
  wheelDebounceTime: 25,
  wheelPxPerZoomLevel: 85,
});

L.control.zoom({ position: "bottomleft" }).addTo(map);

let mapInteracting = false;
map.on("movestart zoomstart", () => {
  mapInteracting = true;
});
map.on("moveend zoomend", () => {
  mapInteracting = false;
});

const LAYERS = {
  dark: [
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 16,
      keepBuffer: 2,
      updateWhenIdle: true,
      updateWhenZooming: false,
      attribution: "Esri, HERE, Garmin, © OpenStreetMap",
    }),
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 16,
      keepBuffer: 2,
      updateWhenIdle: true,
      updateWhenZooming: false,
    }),
  ],
  sat: [
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 17,
      keepBuffer: 2,
      updateWhenIdle: true,
      updateWhenZooming: false,
      attribution: "Esri World Imagery",
    }),
  ],
  osm: [
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      keepBuffer: 2,
      updateWhenIdle: true,
      updateWhenZooming: false,
      attribution: "© OpenStreetMap contributors",
    }),
  ],
};

// Pre-tint railway tiles once on load into a GPU-composited <canvas> (no per-frame CSS filter)
const railScratch = document.createElement("canvas");
railScratch.width = 256;
railScratch.height = 256;
const railScratchCtx = railScratch.getContext("2d", { willReadFrequently: true });

const BlueRailLayer = L.TileLayer.extend({
  getTileUrl(coords) {
    const z = this._getZoomForUrl();
    const maxCoord = 1 << z;
    const x = ((coords.x % maxCoord) + maxCoord) % maxCoord;
    return `/api/rail-tile/${z}/${x}/${coords.y}.png`;
  },
  createTile(coords, done) {
    const tile = document.createElement("canvas");
    const size = this.getTileSize();
    tile.width = size.x;
    tile.height = size.y;

    const z = this._getZoomForUrl();
    const maxCoord = 1 << z;
    const x = ((coords.x % maxCoord) + maxCoord) % maxCoord;
    const y = coords.y;
    if (z < 0 || z > 17 || y < 0 || y >= maxCoord) {
      queueMicrotask(() => done(null, tile));
      return tile;
    }

    const img = new Image();
    tile._img = img;
    let triedDirect = false;

    const finish = (err) => {
      if (tile._img !== img) return;
      tile._img = null;
      done(err, tile);
    };

    img.onload = () => {
      if (tile._img !== img) return;
      if (img.naturalWidth > 1 && img.naturalHeight > 1) {
        const w = size.x;
        const h = size.y;
        railScratchCtx.clearRect(0, 0, w, h);
        railScratchCtx.drawImage(img, 0, 0, w, h);
        const imgData = railScratchCtx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const a = d[i + 3];
          if (a < 8) continue;
          const lum = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
          d[i] = 10 + ((lum * 74) >> 8);
          d[i + 1] = 115 + ((lum * 115) >> 8);
          d[i + 2] = 225 + ((lum * 30) >> 8);
        }
        tile.getContext("2d").putImageData(imgData, 0, 0);
      }
      finish(null);
    };

    img.onerror = () => {
      if (tile._img !== img) return;
      if (!triedDirect) {
        triedDirect = true;
        const sub = ["a", "b", "c"][(x + y) % 3];
        img.crossOrigin = "anonymous";
        img.src = `https://${sub}.tiles.openrailwaymap.org/standard/${z}/${x}/${y}.png`;
      } else {
        finish(null);
      }
    };

    img.src = `/api/rail-tile/${z}/${x}/${y}.png`;
    return tile;
  },
});

const railwayLayer = new BlueRailLayer("", {
  minZoom: 5,
  maxNativeZoom: 17,
  maxZoom: 18,
  keepBuffer: 1,
  updateWhenIdle: true,
  updateWhenZooming: false,
  className: "rail-overlay-canvas",
  attribution: "© OpenRailwayMap",
});

railwayLayer.on("tileunload", (ev) => {
  const tile = ev.tile;
  if (tile && tile._img) {
    tile._img.onload = null;
    tile._img.onerror = null;
    tile._img.src = "";
    tile._img = null;
  }
});

let currentLayerKey = "dark";
let activeBase = [];

function setBaseLayer(key) {
  for (const l of activeBase) map.removeLayer(l);
  activeBase = LAYERS[key] || LAYERS.dark;
  for (const l of activeBase) l.addTo(map);
  if (document.getElementById("toggle-rails").checked) railwayLayer.bringToFront();
  currentLayerKey = key;
  document.querySelectorAll(".layer-bar button").forEach((b) => b.classList.toggle("on", b.dataset.layer === key));
}

setBaseLayer("dark");
railwayLayer.addTo(map);

document.querySelectorAll(".layer-bar button").forEach((btn) => {
  btn.addEventListener("click", () => setBaseLayer(btn.dataset.layer));
});
document.getElementById("toggle-rails").addEventListener("change", (e) => {
  if (e.target.checked) railwayLayer.addTo(map);
  else map.removeLayer(railwayLayer);
});

let mode = "auto";
const initialTrainParam = new URLSearchParams(window.location.search).get("train");
let selectedId = initialTrainParam || null;
let pendingDeepLinkFocus = !!initialTrainParam;
let latestTrains = [];
const markers = new Map();
let routeLineCompleted = null;
let routeLineRemaining = null;
const photoCache = new Map();

document.querySelectorAll("#mode-switch button").forEach((btn) => {
  btn.addEventListener("click", () => {
    mode = btn.dataset.mode;
    document.querySelectorAll("#mode-switch button").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
    refreshTrains();
  });
});

document.getElementById("close-inspector").addEventListener("click", () => {
  selectedId = null;
  document.getElementById("inspector").classList.add("hidden");
  clearRouteTrace();
  renderMarkers();
});

function clearRouteTrace() {
  if (routeLineCompleted) map.removeLayer(routeLineCompleted);
  if (routeLineRemaining) map.removeLayer(routeLineRemaining);
  routeLineCompleted = null;
  routeLineRemaining = null;
}

function closestWaypointIdx(wps, lat, lon) {
  let best = 1;
  let bestD2 = Infinity;
  for (let i = 0; i < wps.length; i++) {
    const dLat = wps[i][0] - lat;
    const dLon = wps[i][1] - lon;
    const d2 = dLat * dLat + dLon * dLon;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = i;
    }
  }
  return Math.max(1, Math.min(wps.length - 1, best));
}

function drawRouteTrace(train, curLat = train?.lat, curLon = train?.lon) {
  const wps = train?.waypoints || [];
  if (wps.length < 2) {
    clearRouteTrace();
    return;
  }
  const splitIdx = closestWaypointIdx(wps, curLat, curLon);
  const passed = [...wps.slice(0, splitIdx), [curLat, curLon]];
  const ahead = [[curLat, curLon], ...wps.slice(splitIdx)];
  if (routeLineCompleted && routeLineRemaining) {
    routeLineCompleted.setLatLngs(passed);
    routeLineRemaining.setLatLngs(ahead);
  } else {
    clearRouteTrace();
    routeLineCompleted = L.polyline(passed, { color: "#0a84ff", weight: 4.5, opacity: 0.95 }).addTo(map);
    routeLineRemaining = L.polyline(ahead, { color: "#38bdf8", weight: 3.5, opacity: 0.78, dashArray: "8 7" }).addTo(map);
  }
}

function trainIcon(t, isSel) {
  const html = `<div class="train-marker-wrap ${isSel ? "selected" : ""}">
    <div class="train-chevron" style="transform: rotate(${t.heading || 0}deg)">
      <svg viewBox="0 0 24 24" width="22" height="22">
        <path d="M12 2L19 20L12 16.2L5 20L12 2Z" fill="${isSel ? "#ffffff" : "#0a84ff"}" stroke="${isSel ? "#0a84ff" : "#38bdf8"}" stroke-width="1.6"/>
      </svg>
    </div>
    <div class="train-label">${escapeHtml(t.service)}</div>
  </div>`;
  return L.divIcon({ className: "train-pin", html, iconSize: [0, 0], iconAnchor: [0, 0] });
}

function updateMarkerVisual(rec, t, isSel) {
  const el = rec.marker.getElement();
  if (!el) return;
  const wrap = el.querySelector(".train-marker-wrap");
  if (wrap && rec.selected !== isSel) {
    wrap.classList.toggle("selected", isSel);
    const path = wrap.querySelector("path");
    if (path) {
      path.setAttribute("fill", isSel ? "#ffffff" : "#0a84ff");
      path.setAttribute("stroke", isSel ? "#0a84ff" : "#38bdf8");
    }
    rec.selected = isSel;
  }
  const chev = el.querySelector(".train-chevron");
  if (chev && rec.heading !== t.heading) {
    chev.style.transform = `rotate(${t.heading || 0}deg)`;
    rec.heading = t.heading;
  }
  const lbl = el.querySelector(".train-label");
  if (lbl && rec.service !== t.service) {
    lbl.textContent = t.service;
    rec.service = t.service;
  }
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function loadTrainPhoto(train) {
  const key = `${train.trainType}|${train.livery}`;
  const box = document.getElementById("photo-box");
  const img = document.getElementById("d-photo");
  const credit = document.getElementById("d-credit");
  const fb = document.getElementById("photo-fallback");
  box.classList.remove("loaded");
  fb.querySelector("span").textContent = `Looking up ${train.trainType}…`;

  let res = photoCache.get(key);
  if (!res) {
    try {
      const r = await fetch(`/api/train-image?type=${encodeURIComponent(train.trainType)}&livery=${encodeURIComponent(train.livery)}`);
      res = await r.json();
      photoCache.set(key, res);
    } catch {
      res = { imageUrl: "", attribution: "NeoTSC Telemetry" };
    }
  }
  if (selectedId !== train.id) return;
  if (res?.imageUrl) {
    img.onload = () => box.classList.add("loaded");
    img.src = res.imageUrl;
    credit.textContent = `${res.source} · ${res.attribution}`;
  } else {
    fb.querySelector("span").textContent = `${train.trainType} · ${train.livery}`;
    credit.textContent = train.livery || "NeoTSC Rolling Stock";
  }
}

function updateInspector(t, forcePhoto = false) {
  const insp = document.getElementById("inspector");
  insp.classList.remove("hidden");
  document.getElementById("d-service").textContent = t.service;
  const tag = document.getElementById("d-demo-tag");
  tag.textContent = t.demo ? "PREVIEW FLEET" : "LIVE SESSION";
  document.getElementById("d-orig-code").textContent = t.originCode || "ORG";
  document.getElementById("d-orig-name").textContent = t.originName || "-";
  document.getElementById("d-dest-code").textContent = t.destCode || "DST";
  document.getElementById("d-dest-name").textContent = t.destName || "-";
  const pct = `${Math.round((t.progress || 0) * 100)}%`;
  document.getElementById("d-progress-bar").style.width = pct;
  document.getElementById("d-progress-dot").style.left = pct;
  document.getElementById("d-departed").textContent = t.departedText ? `Departed ${t.departedText}` : "Active duty";
  document.getElementById("d-eta").textContent = t.etaMins ? `${t.etaMins}m remaining` : "En route";
  document.getElementById("d-unit").textContent = t.unit || t.service;
  document.getElementById("d-type").textContent = t.trainType || "Train";
  document.getElementById("d-livery").textContent = t.livery || "Standard";
  document.getElementById("d-category").textContent = t.category || "Service";
  document.getElementById("d-speed").textContent = `${t.speedKmh ?? 0} km/h`;
  document.getElementById("d-limit").textContent = `${t.speedLimitKmh ?? 140} km/h`;
  document.getElementById("d-heading").textContent = `${t.heading ?? 0}°`;
  document.getElementById("d-signal").textContent = t.signalAspect || "Green";
  document.getElementById("d-elev").textContent = `${t.elevationM ?? 0} m`;
  const delayMin = Math.round((t.delaySec || 0) / 60);
  const dEl = document.getElementById("d-delay");
  dEl.textContent = delayMin > 0 ? `+${delayMin} min late` : "On time";
  dEl.style.color = delayMin > 2 ? "#fbbf24" : "#34d399";
  document.getElementById("d-route").textContent = t.routeName || "-";
  document.getElementById("d-driver").textContent = t.driver || "Driver";
  document.getElementById("d-sim").textContent = t.simulator || "NeoTSC Engine";
  drawRouteTrace(t);
  if (forcePhoto) loadTrainPhoto(t);
}

function renderMarkers() {
  const now = performance.now();
  const ids = new Set(latestTrains.map((t) => t.id));
  for (const [id, rec] of markers.entries()) {
    if (!ids.has(id)) {
      map.removeLayer(rec.marker);
      markers.delete(id);
    }
  }
  for (const t of latestTrains) {
    const isSel = t.id === selectedId;
    const existing = markers.get(t.id);
    if (existing) {
      existing.fromLat = existing.curLat;
      existing.fromLon = existing.curLon;
      existing.targetLat = t.lat;
      existing.targetLon = t.lon;
      existing.animStart = now;
      existing.train = t;
      updateMarkerVisual(existing, t, isSel);
    } else {
      const marker = L.marker([t.lat, t.lon], { icon: trainIcon(t, isSel) }).addTo(map);
      const rec = {
        marker,
        train: t,
        selected: isSel,
        heading: t.heading,
        service: t.service,
        fromLat: t.lat,
        fromLon: t.lon,
        curLat: t.lat,
        curLon: t.lon,
        targetLat: t.lat,
        targetLon: t.lon,
        animStart: now,
      };
      marker.on("click", () => {
        const curTrain = rec.train || t;
        const changed = selectedId !== curTrain.id;
        selectedId = curTrain.id;
        renderMarkers();
        updateInspector(curTrain, changed);
      });
      markers.set(t.id, rec);
    }
    if (isSel) {
      updateInspector(t, false);
      if (pendingDeepLinkFocus) {
        pendingDeepLinkFocus = false;
        map.setView([t.lat, t.lon], Math.max(map.getZoom(), 12), { animate: false });
      }
    }
  }
}

const POLL_MS = 2000;
let lastTraceRedraw = 0;

function animateMarkers(now) {
  if (!mapInteracting && !document.hidden) {
    let redrawTrace = now - lastTraceRedraw > 200;
    for (const [id, rec] of markers.entries()) {
      const k = Math.min(1, (now - rec.animStart) / POLL_MS);
      const lat = rec.fromLat + (rec.targetLat - rec.fromLat) * k;
      const lon = rec.fromLon + (rec.targetLon - rec.fromLon) * k;
      if (Math.abs(lat - rec.curLat) > 2e-5 || Math.abs(lon - rec.curLon) > 2e-5) {
        rec.curLat = lat;
        rec.curLon = lon;
        rec.marker.setLatLng([lat, lon]);
        if (id === selectedId && redrawTrace) {
          drawRouteTrace(rec.train, lat, lon);
          lastTraceRedraw = now;
          redrawTrace = false;
        }
      }
    }
  }
  requestAnimationFrame(animateMarkers);
}

requestAnimationFrame(animateMarkers);

let refreshInFlight = false;
async function refreshTrains() {
  if (refreshInFlight || document.hidden) return;
  refreshInFlight = true;
  try {
    const r = await fetch(`/api/trains?mode=${encodeURIComponent(mode)}`);
    const data = await r.json();
    latestTrains = data.trains || [];
    const n = latestTrains.length;
    document.getElementById("train-count").textContent = `${n} ${n === 1 ? "train" : "trains"}`;
    const dot = document.getElementById("live-dot");
    dot.classList.toggle("real", (data.liveCount || 0) > 0 && mode !== "preview");
    document.getElementById("empty-live").classList.toggle("hidden", n > 0);
    if (selectedId && !pendingDeepLinkFocus && !latestTrains.some((t) => t.id === selectedId)) {
      selectedId = null;
      document.getElementById("inspector").classList.add("hidden");
      clearRouteTrace();
    }
    renderMarkers();
  } catch {
    // Retry on next tick
  } finally {
    refreshInFlight = false;
  }
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshTrains();
});

function updateClock() {
  const now = new Date();
  document.getElementById("utc-clock").textContent = now.toISOString().slice(11, 19) + "Z";
}

updateClock();
setInterval(updateClock, 1000);
refreshTrains();
setInterval(refreshTrains, POLL_MS);
