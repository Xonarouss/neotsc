import { PageHead, Tag } from "../components/ui";
import { Icon } from "../components/icons";
import { url } from "../lib/routes";
import { DOCS_SITE, MAP_SITE } from "../content/data";

type Status = "working" | "tba" | "shipped";

interface Milestone {
  title: string;
  status: Status;
  eta: string;
  area: string;
  summary: string;
  items: string[];
}

const MILESTONES: Milestone[] = [
  {
    title: "Launcher UI, Route Maps & Mod Installer",
    status: "shipped",
    eta: "Active Alpha",
    area: "Launcher",
    summary:
      "Native Windows launcher reading Train Simulator Classic routes, scenarios, rolling stock, Steam add-ons, and `.rwp` freeware packs directly.",
    items: [
      "Scenario & Custom Service planner with real Tracks.bin rail tracing",
      "Built-in fast `.rwp`/`.zip` mod & livery installer with automatic `.GeoPcDx` linking",
      "Clustered station hubs with zoom-gated platform inspection",
      "Built-in settings, controller profiles & RailDriver readiness",
    ],
  },
  {
    title: "Simulation Engine & DLC Support",
    status: "working",
    eta: "In Development",
    area: "Core Engine",
    summary:
      "64-bit Rust simulation runtime built around DX12 / Vulkan rendering, authentic railway physics, and direct loading of local Train Simulator Classic routes and Steam DLC packs.",
    items: [
      "Native `.ap` / `.bin` / `.GeoPcDx` / `.TgPcDx` asset pipeline from your legal Steam library",
      "High-precision cab physics, braking curves, pantographs & Dutch/European signalling (ATB, PZB, Coha)",
      "Clean-room fallback emulation for obfuscated `.out` Lua cab & signal scripts",
      "Modern weather, Sky/Volumetric fog, shadow cascades & FSR/upscaling presets",
    ],
  },
  {
    title: "Live 3D CTA Displays",
    status: "tba",
    eta: "TBA",
    area: "Stations & PIDS",
    summary:
      "Real-time animated 3D station and platform departure boards (ProRail-inspired CTA & international displays) synced directly with active scenario schedules and live delays.",
    items: [
      "Per-platform live destination, train category, via-stops & departure countdowns",
      "Automatic delay & platform change propagation from dispatcher state",
      "Walkable station concourses & synchronized spatial PA announcements",
    ],
  },
  {
    title: "Multiplayer & Live Dispatch",
    status: "tba",
    eta: "TBA",
    area: "Online & Tracking",
    summary:
      "Shared railway sessions where drivers operate synchronized timetables on the same route alongside live signaller dispatch, radio voice, and real-time public map tracking.",
    items: [
      "Dedicated & friend-hosted servers with automatic consist & livery verification",
      "Live train visibility & route telemetry on map.neotsc.com (with opt-out privacy)",
      "Synchronized AI filler traffic, signal blocks & driver/signaller text or voice radio",
    ],
  },
];

const BADGE: Record<Status, { label: string; color: string }> = {
  working: { label: "Working on it", color: "#0a84ff" },
  tba: { label: "Planned · TBA", color: "#38bdf8" },
  shipped: { label: "In Launcher Alpha", color: "#22c55e" },
};

export function Roadmap() {
  return (
    <>
      <PageHead>
        <div className="flex flex-wrap items-center gap-3">
          <Tag brand>Development Roadmap</Tag>
          <span className="text-sm text-muted">Updated for 2026 Alpha</span>
        </div>
        <h1 className="mt-4 text-[clamp(2rem,4vw,2.75rem)] leading-tight">
          Roadmap
        </h1>
        <p className="mt-3 max-w-[44em] text-[18px] text-muted">
          What we are actively building right now and what is planned next for
          NeoTSC. Release dates for major engine and online milestones remain{" "}
          <strong className="text-heading font-semibold">TBA</strong> while we
          perfect the core simulation.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn" href={url("/releases/")}>
            <Icon name="download" size={18} />
            Releases
          </a>
          <a
            className="btn-ghost"
            href={MAP_SITE}
            target="_blank"
            rel="noopener noreferrer"
          >
            Live Map
            <Icon name="open_in_new" size={16} />
          </a>
          <a className="btn-ghost" href={DOCS_SITE}>
            Read Docs
            <Icon name="open_in_new" size={16} />
          </a>
        </div>
      </PageHead>

      <section className="wrap pb-24">
        <div className="grid gap-6 md:grid-cols-2">
          {MILESTONES.map((m) => {
            const b = BADGE[m.status];
            return (
              <article
                key={m.title}
                className="card flex flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Tag
                        brand={m.status === "working"}
                        color={m.status === "working" ? undefined : b.color}
                      >
                        {b.label}
                      </Tag>
                      <span className="text-xs font-medium uppercase tracking-wider text-muted">
                        {m.area}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-muted">
                      ETA: {m.eta}
                    </span>
                  </div>

                  <h2 className="mt-4 text-[22px] font-semibold leading-snug">
                    {m.title}
                  </h2>
                  <p className="mt-2.5 text-[15.5px] leading-relaxed text-muted">
                    {m.summary}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-line pt-4 text-[14.5px] text-ink/90">
                    {m.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full"
                          style={{ background: b.color }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
