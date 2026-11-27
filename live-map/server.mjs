import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = Number(process.env.PORT || 3000);
let CORRIDOR_DATA = {};
try {
  CORRIDOR_DATA = JSON.parse(fs.readFileSync(path.join(__dirname, "corridors.json"), "utf8"));
} catch {
  CORRIDOR_DATA = {};
}

// Active live telemetry sessions keyed by sessionId (`Map<string, SessionRecord>`)
const sessions = new Map();
const SESSION_TTL_MS = 90_000;

// 24h in-memory cache for free Wikimedia Commons train + livery photos
const imageCache = new Map();
const IMAGE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

// In-memory LRU cache + request coalescing for OpenRailwayMap tiles (/api/rail-tile/:z/:x/:y.png)
const railTileCache = new Map();
const RAIL_CACHE_MAX = 4000;
const RAIL_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const inflightRailTiles = new Map();
const MAX_UPSTREAM_ORM = 8;
let activeUpstreamOrm = 0;
const ormWaitQueue = [];
const EMPTY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

function acquireOrmSlot() {
  if (activeUpstreamOrm < MAX_UPSTREAM_ORM) {
    activeUpstreamOrm++;
    return Promise.resolve();
  }
  return new Promise((resolve) => ormWaitQueue.push(resolve));
}

function releaseOrmSlot() {
  const next = ormWaitQueue.shift();
  if (next) next();
  else activeUpstreamOrm = Math.max(0, activeUpstreamOrm - 1);
}

function setRailCache(key, buf, empty = false) {
  if (railTileCache.size >= RAIL_CACHE_MAX) {
    const oldest = railTileCache.keys().next().value;
    if (oldest !== undefined) railTileCache.delete(oldest);
  }
  railTileCache.set(key, { buf, at: Date.now(), empty });
}

async function fetchRailTileCached(z, x, y) {
  const key = `${z}/${x}/${y}`;
  const hit = railTileCache.get(key);
  if (hit && Date.now() - hit.at < RAIL_CACHE_TTL_MS) {
    // Refresh LRU order
    railTileCache.delete(key);
    railTileCache.set(key, hit);
    return hit;
  }
  const existing = inflightRailTiles.get(key);
  if (existing) return existing;

  const sub = ["a", "b", "c"][(x + y) % 3];
  const upstreamUrl = `https://${sub}.tiles.openrailwaymap.org/standard/${z}/${x}/${y}.png`;
  const promise = (async () => {
    await acquireOrmSlot();
    try {
      const r = await fetch(upstreamUrl, {
        headers: { "User-Agent": "NeoTSC-LiveMap/0.1 (https://map.neotsc.com)" },
        signal: AbortSignal.timeout(5500),
      });
      if (r.status === 204 || r.status === 404) {
        setRailCache(key, EMPTY_PNG, true);
        return { buf: EMPTY_PNG, empty: true };
      }
      if (!r.ok) {
        return null;
      }
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 32) {
        setRailCache(key, EMPTY_PNG, true);
        return { buf: EMPTY_PNG, empty: true };
      }
      setRailCache(key, buf, false);
      return { buf, empty: false };
    } catch {
      return null;
    } finally {
      releaseOrmSlot();
      inflightRailTiles.delete(key);
    }
  })();

  inflightRailTiles.set(key, promise);
  return promise;
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
};

// Realistic European preview fleet for initial exploration when zero live NeoTSC engines are broadcasting
const PREVIEW_FLEET = [
  {
    id: "preview-ic-3554",
    demo: true,
    service: "IC 3554",
    category: "Intercity",
    driver: "Chris",
    unit: "VIRMm-8742",
    trainType: "NS VIRMm (ChrisTrains)",
    livery: "NS Flow Blue / Yellow",
    routeName: "Noordwest Nederland v6.0",
    originCode: "HDR",
    originName: "Den Helder",
    destCode: "AMF",
    destName: "Amersfoort Centraal",
    departedText: "18:10",
    etaMins: 28,
    speedKmh: 138,
    speedLimitKmh: 140,
    signalAspect: "Green · 140",
    delaySec: 0,
    elevationM: 2,
    simulator: "NeoTSC Engine (Preview)",
    waypoints: [
      [52.955, 4.761],
      [52.890, 4.773],
      [52.785, 4.800],
      [52.668, 4.823],
      [52.637, 4.740],
      [52.548, 4.678],
      [52.495, 4.702],
      [52.439, 4.813],
      [52.389, 4.838],
      [52.379, 4.900],
      [52.345, 5.012],
      [52.273, 5.166],
      [52.222, 5.182],
      [52.153, 5.374],
    ],
    periodSec: 420,
    phase: 0.42,
  },
  {
    id: "preview-icng-1142",
    demo: true,
    service: "IC 1142",
    category: "Intercity Direct",
    driver: "MaartenNL",
    unit: "ICNG-3124",
    trainType: "NS ICNG Alstom Coradia",
    livery: "NS Yellow / Blue",
    routeName: "HSL Amsterdam–Antwerpen v4.1",
    originCode: "ASD",
    originName: "Amsterdam Centraal",
    destCode: "BD",
    destName: "Breda",
    departedText: "18:24",
    etaMins: 19,
    speedKmh: 198,
    speedLimitKmh: 200,
    signalAspect: "ETCS L2 · 200",
    delaySec: 0,
    elevationM: 4,
    simulator: "NeoTSC Engine (Preview)",
    waypoints: [
      [52.379, 4.900],
      [52.310, 4.762],
      [52.190, 4.650],
      [52.040, 4.495],
      [51.922, 4.469],
      [51.780, 4.620],
      [51.630, 4.690],
      [51.595, 4.779],
    ],
    periodSec: 360,
    phase: 0.61,
  },
  {
    id: "preview-arr-32018",
    demo: true,
    service: "RS18 32018",
    category: "Stoptrein",
    driver: "LimburgRail",
    unit: "FLIRT3-453",
    trainType: "Arriva Stadler FLIRT 3",
    livery: "Arriva Limburg Teal",
    routeName: "De Limburgse Spoorlijnen",
    originCode: "MT",
    originName: "Maastricht",
    destCode: "HRL",
    destName: "Heerlen",
    departedText: "18:32",
    etaMins: 14,
    speedKmh: 96,
    speedLimitKmh: 100,
    signalAspect: "Green · 100",
    delaySec: 60,
    elevationM: 94,
    simulator: "NeoTSC Engine (Preview)",
    waypoints: [
      [50.850, 5.706],
      [50.878, 5.752],
      [50.865, 5.833],
      [50.853, 5.888],
      [50.884, 5.950],
      [50.891, 5.975],
    ],
    periodSec: 260,
    phase: 0.52,
  },
  {
    id: "preview-re-20412",
    demo: true,
    service: "RE19 20012",
    category: "Regional-Express",
    driver: "TwenteExpress",
    unit: "FLIRT-2014",
    trainType: "Abellio Stadler FLIRT",
    livery: "Rhein-Ruhr VRR",
    routeName: "Achterhoek- en Twentelijnen v5.2",
    originCode: "ZTP",
    originName: "Zutphen",
    destCode: "BH",
    destName: "Bad Bentheim",
    departedText: "17:58",
    etaMins: 22,
    speedKmh: 124,
    speedLimitKmh: 130,
    signalAspect: "Green · 130",
    delaySec: 0,
    elevationM: 38,
    simulator: "NeoTSC Engine (Preview)",
    waypoints: [
      [52.145, 6.195],
      [52.165, 6.465],
      [52.238, 6.662],
      [52.265, 6.793],
      [52.304, 6.996],
      [52.310, 7.158],
    ],
    periodSec: 340,
    phase: 0.72,
  },
  {
    id: "preview-ice-124",
    demo: true,
    service: "ICE 124",
    category: "ICE International",
    driver: "Rheingold",
    unit: "BR 406-4651",
    trainType: "DB BR 406 ICE 3M",
    livery: "DB Fernverkehr White/Red",
    routeName: "Köln - Koblenz / Emmerich",
    originCode: "KK",
    originName: "Köln Hbf",
    destCode: "UT",
    destName: "Utrecht Centraal",
    departedText: "17:44",
    etaMins: 41,
    speedKmh: 158,
    speedLimitKmh: 160,
    signalAspect: "LZB · 160",
    delaySec: 120,
    elevationM: 14,
    simulator: "NeoTSC Engine (Preview)",
    waypoints: [
      [50.943, 6.959],
      [51.148, 6.845],
      [51.429, 6.775],
      [51.662, 6.615],
      [51.834, 6.256],
      [51.985, 5.899],
      [52.089, 5.110],
    ],
    periodSec: 500,
    phase: 0.68,
  },
  {
    id: "preview-sng-5634",
    demo: true,
    service: "SPR 5634",
    category: "Sprinter",
    driver: "Spoorfan_NL",
    unit: "SNG-2719",
    trainType: "NS SNG CAF Civity",
    livery: "NS Sprinter Blue/White",
    routeName: "'t Midden van Nederland V3.0",
    originCode: "UT",
    originName: "Utrecht Centraal",
    destCode: "ZL",
    destName: "Zwolle",
    departedText: "18:20",
    etaMins: 33,
    speedKmh: 132,
    speedLimitKmh: 140,
    signalAspect: "Green · 140",
    delaySec: 0,
    elevationM: 5,
    simulator: "NeoTSC Engine (Preview)",
    waypoints: [
      [52.089, 5.110],
      [52.153, 5.374],
      [52.278, 5.622],
      [52.349, 5.628],
      [52.451, 5.877],
      [52.505, 6.091],
    ],
    periodSec: 390,
    phase: 0.36,
  },
];

function buildCumArc(pts) {
  const cum = [0];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [aLat, aLon] = pts[i];
    const [bLat, bLon] = pts[i + 1];
    const cos = Math.cos((((aLat + bLat) * 0.5) * Math.PI) / 180);
    const dy = (bLat - aLat) * 111320;
    const dx = (bLon - aLon) * 111320 * cos;
    cum.push(cum[i] + Math.hypot(dx, dy));
  }
  return cum;
}

const PREVIEW_PREPARED = PREVIEW_FLEET.map((t) => {
  const fwd = Array.isArray(CORRIDOR_DATA[t.id]) && CORRIDOR_DATA[t.id].length >= 2 ? CORRIDOR_DATA[t.id] : t.waypoints;
  const rev = [...fwd].reverse();
  return {
    ...t,
    waypoints: fwd,
    _revWaypoints: rev,
    _fwdCum: buildCumArc(fwd),
    _revCum: buildCumArc(rev),
  };
});

function computeDemoPositions(nowMs) {
  return PREVIEW_PREPARED.map((t) => {
    const rawPhase = ((nowMs / 1000) / t.periodSec + t.phase) % 2;
    const reverse = rawPhase > 1;
    const prog = reverse ? 2 - rawPhase : rawPhase;
    const ordered = reverse ? t._revWaypoints : t.waypoints;
    const cum = reverse ? t._revCum : t._fwdCum;
    const total = cum[cum.length - 1] || 1;
    const frac = reverse ? 1 - prog : prog;
    const targetDist = frac * total;

    // Binary search for segment containing targetDist
    let lo = 0;
    let hi = cum.length - 2;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid + 1] < targetDist) lo = mid + 1;
      else hi = mid;
    }
    const segLen = Math.max(1e-6, cum[lo + 1] - cum[lo]);
    const localT = Math.max(0, Math.min(1, (targetDist - cum[lo]) / segLen));
    const [aLat, aLon] = ordered[lo];
    const [bLat, bLon] = ordered[lo + 1];
    const lat = aLat + (bLat - aLat) * localT;
    const lon = aLon + (bLon - aLon) * localT;
    const dLat = bLat - aLat;
    const dLon = (bLon - aLon) * Math.cos((lat * Math.PI) / 180);
    const heading = ((Math.atan2(dLon, dLat) * 180) / Math.PI + 360) % 360;

    const { _revWaypoints, _fwdCum, _revCum, ...pub } = t;
    return {
      ...pub,
      originCode: reverse ? t.destCode : t.originCode,
      originName: reverse ? t.destName : t.originName,
      destCode: reverse ? t.originCode : t.destCode,
      destName: reverse ? t.originName : t.destName,
      lat: Number(lat.toFixed(5)),
      lon: Number(lon.toFixed(5)),
      heading: Math.round(heading),
      progress: Number(frac.toFixed(4)),
      waypoints: ordered,
      updatedAt: nowMs,
    };
  });
}

function purgeExpired() {
  const now = Date.now();
  for (const [id, rec] of sessions.entries()) {
    if (now - rec.updatedAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}

function sanitizeImageQuery(rawType, rawLivery) {
  let clean = `${rawType || ""} ${rawLivery || ""}`
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(ChrisTrains|CT|DTG|RSC|virtualRailroads|vR|Armstrong Powerhouse|AP|Kuju|JustTrains|JT|RailSimulator|mBvk\d*|mABk\d*|Version)\b/gi, " ")
    .replace(/[_/\\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) clean = "NS VIRM train";
  return clean;
}

async function lookupTrainImage(rawType, rawLivery) {
  const q = sanitizeImageQuery(rawType, rawLivery);
  const key = q.toLowerCase();
  const hit = imageCache.get(key);
  if (hit && Date.now() - hit.at < IMAGE_CACHE_TTL_MS) {
    return hit.data;
  }

  // Query Wikimedia Commons free open image database (`commons.wikimedia.org`)
  const queriesToTry = [q, `${q.split(" ").slice(0, 3).join(" ")} train`, "Nederlandse Spoorwegen train"];
  for (const searchStr of queriesToTry) {
    try {
      const apiUrl =
        "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=760&format=json&origin=*&gsrsearch=" +
        encodeURIComponent(searchStr);
      const res = await fetch(apiUrl, {
        headers: { "User-Agent": "NeoTSC-LiveMap/0.1 (https://map.neotsc.com)" },
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) continue;
      const json = await res.json();
      const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
      for (const p of pages) {
        const info = p?.imageinfo?.[0];
        if (!info) continue;
        const mime = (info.mime || "").toLowerCase();
        if (!mime.startsWith("image/") || mime.includes("svg") || mime.includes("gif")) continue;
        const title = String(p.title || "").replace(/^File:/i, "");
        if (/diagram|map|logo|icon|schema|route/i.test(title)) continue;
        const artistRaw = info.extmetadata?.Artist?.value || "Wikimedia Commons";
        const artist = artistRaw.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 64);
        const data = {
          imageUrl: info.thumburl || info.url,
          fullUrl: info.url,
          attribution: artist || "Wikimedia Commons",
          source: "Wikimedia Commons",
          pageUrl: info.descriptionurl || "https://commons.wikimedia.org",
          query: searchStr,
        };
        imageCache.set(key, { at: Date.now(), data });
        return data;
      }
    } catch {
      // Fall through cleanly to next query or default fallback
    }
  }

  const fallback = {
    imageUrl: "",
    fullUrl: "",
    attribution: "NeoTSC Telemetry",
    source: "Vector Silhouette",
    pageUrl: "",
    query: q,
  };
  imageCache.set(key, { at: Date.now(), data: fallback });
  return fallback;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 256_000) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data, req = null) {
  const raw = Buffer.from(JSON.stringify(data));
  const useGzip = /\bgzip\b/i.test(String(req?.headers?.["accept-encoding"] || "")) && raw.length > 1024;
  const body = useGzip ? zlib.gzipSync(raw) : raw;
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
  };
  if (useGzip) headers["Content-Encoding"] = "gzip";
  res.writeHead(status, headers);
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  if (pathname === "/health") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("ok");
  }

  if (pathname === "/api/trains" && req.method === "GET") {
    purgeExpired();
    const mode = url.searchParams.get("mode") || "auto";
    const live = [...sessions.values()];
    const demo = mode === "preview" || (mode === "auto" && live.length === 0) ? computeDemoPositions(Date.now()) : [];
    return sendJson(res, 200, {
      liveCount: live.length,
      mode: live.length > 0 && mode !== "preview" ? "live" : "preview",
      trains: mode === "live" ? live : [...live, ...demo],
      serverTime: new Date().toISOString(),
    }, req);
  }

  if (pathname === "/api/telemetry" && req.method === "POST") {
    try {
      const b = await readJsonBody(req);
      if (b.liveTracking === false) {
        if (b.sessionId) sessions.delete(String(b.sessionId));
        return sendJson(res, 200, { ok: true, tracked: false });
      }
      const id = String(b.sessionId || b.id || `live-${Date.now()}`).slice(0, 80);
      const lat = Number(b.lat);
      const lon = Number(b.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        return sendJson(res, 400, { error: "Invalid lat/lon coordinates" });
      }
      const rec = {
        id,
        demo: false,
        service: String(b.service || "Service").slice(0, 32),
        category: String(b.category || "Train").slice(0, 32),
        driver: b.showDriver === false ? "Anonymous Driver" : String(b.driver || "Driver").slice(0, 40),
        unit: String(b.unit || "").slice(0, 48),
        trainType: String(b.trainType || "Train").slice(0, 80),
        livery: String(b.livery || "Standard").slice(0, 80),
        routeName: String(b.routeName || "Custom Route").slice(0, 100),
        originCode: String(b.originCode || "ORG").slice(0, 8),
        originName: String(b.originName || "Origin").slice(0, 64),
        destCode: String(b.destCode || "DST").slice(0, 8),
        destName: String(b.destName || "Destination").slice(0, 64),
        departedText: String(b.departedText || "").slice(0, 16),
        etaMins: Number.isFinite(Number(b.etaMins)) ? Number(b.etaMins) : 0,
        lat,
        lon,
        heading: Number.isFinite(Number(b.heading)) ? Number(b.heading) : 0,
        speedKmh: Math.max(0, Math.round(Number(b.speedKmh) || 0)),
        speedLimitKmh: Math.max(0, Math.round(Number(b.speedLimitKmh) || 140)),
        signalAspect: String(b.signalAspect || "Green").slice(0, 32),
        delaySec: Math.round(Number(b.delaySec) || 0),
        elevationM: Math.round(Number(b.elevationM) || 0),
        progress: Math.max(0, Math.min(1, Number(b.progress) || 0)),
        simulator: String(b.simulator || "NeoTSC Engine").slice(0, 48),
        waypoints: Array.isArray(b.waypoints) ? b.waypoints.slice(0, 1200) : [[lat, lon]],
        updatedAt: Date.now(),
      };
      sessions.set(id, rec);
      return sendJson(res, 200, { ok: true, id, activeCount: sessions.size });
    } catch (e) {
      return sendJson(res, 400, { error: String(e?.message || e) });
    }
  }

  if (pathname.startsWith("/api/telemetry/") && req.method === "DELETE") {
    const id = decodeURIComponent(pathname.slice("/api/telemetry/".length));
    sessions.delete(id);
    return sendJson(res, 200, { ok: true, removed: id });
  }

  if (pathname === "/api/train-image" && req.method === "GET") {
    const trainType = url.searchParams.get("type") || "";
    const livery = url.searchParams.get("livery") || "";
    const img = await lookupTrainImage(trainType, livery);
    return sendJson(res, 200, img);
  }

  const railMatch = req.method === "GET" && pathname.match(/^\/api\/rail-tile\/(\d{1,2})\/(\d+)\/(\d+)\.png$/);
  if (railMatch) {
    const z = Number(railMatch[1]);
    const x = Number(railMatch[2]);
    const y = Number(railMatch[3]);
    const maxCoord = 1 << z;
    if (z < 0 || z > 18 || x < 0 || x >= maxCoord || y < 0 || y >= maxCoord) {
      res.writeHead(400);
      return res.end("Invalid tile");
    }
    const tile = await fetchRailTileCached(z, x, y);
    if (!tile) {
      res.writeHead(503, { "Cache-Control": "no-store" });
      return res.end("Upstream unavailable");
    }
    res.writeHead(200, {
      "Content-Type": "image/png",
      "Content-Length": tile.buf.length,
      "Cache-Control": tile.empty ? "public, max-age=3600" : "public, max-age=86400, immutable",
      "Access-Control-Allow-Origin": "*",
    });
    return res.end(tile.buf);
  }

  // Static files
  const safePath = pathname === "/" ? "/index.html" : pathname;
  const target = path.normalize(path.join(PUBLIC_DIR, safePath));
  if (!target.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  const filePath = fs.existsSync(target) && fs.statSync(target).isFile() ? target : path.join(PUBLIC_DIR, "index.html");
  const ext = path.extname(filePath).toLowerCase();
  const cacheCtl = ext === ".png" || ext === ".jpg" ? "public, max-age=3600" : "no-store, no-cache, must-revalidate";
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": cacheCtl,
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[NeoTSC Live Map] listening on http://0.0.0.0:${PORT}`);
});
