import { useEffect, useRef, useState, type ReactNode } from "react";
import wordmark from "../../assets/logos/neotsc-logo.png";
import wordmarkLight from "../../assets/logos/neotsc-logo-light.png";
import { DEMOS } from "../components/demos";
import { HOME_FAQ } from "../content/faq";
import { DISCORD } from "../content/data";
import { docPath, url } from "../lib/routes";
import { Icon, PlatformIcon } from "../components/icons";
import { mountRoad } from "../gl/road";
import type { Shader } from "../gl/shader";
import { mountLine } from "../gl/line";
import { useTheme } from "../lib/theme";
import { Answers } from "./Faq";

const FEATURES = [
  [
    "speed",
    "64-bit Rust & wgpu",
    "Say goodbye to DX9 stutters and tile-loading freezes. Native 64-bit DirectX 12, Vulkan, and Metal rendering.",
  ],
  [
    "sync_alt",
    "ChrisTrains, Freeware & DLC",
    "Directly reads your RailWorks Assets, Content, .ap archives, SERZ blueprints, and Lua 5.0 (.out) scripts.",
  ],
  [
    "monitor",
    "Walkable Stations & Passenger Mode",
    "Step out of the cab, walk around station platforms, open and close carriage doors manually, and take a seat as a passenger.",
  ],
  [
    "tune",
    "Native Spatial Announcements",
    "Built-in 3D audio for onboard passenger announcements and platform PA speakers triggered automatically by track distance.",
  ],
  [
    "extension",
    "Station-to-Station Instant Drive",
    "Skip the clunky Scenario Editor. Pick Origin → Destination from Tracks.bin, enter your train number & destination, and drive.",
  ],
  [
    "departure_board",
    "Live 3D Platform CTAs",
    "Replace static scenario signs with dynamic in-world departure boards that update in real time with your service & stops.",
  ],
  [
    "install_desktop",
    "Modern Launcher & Livery Browser",
    "Clean dark UI with dedicated Map & Route, Train & Livery, Time & Weather, and full TSC-parity Settings.",
  ],
  [
    "dns",
    "Multiplayer Ready",
    "Built from day one for shared railway sessions—walk platforms together, board other players' trains, and sync live CTAs.",
  ],
  [
    "check_circle",
    "Standalone Execution",
    "Launches completely separately from RailWorks.exe—your original Steam Train Simulator Classic files stay untouched.",
  ],
];

const STEPS: [string, ReactNode][] = [
  [
    "Install Train Simulator Classic",
    "NeoTSC contains no copyrighted game content. It reads routes, rolling stock, textures, and sounds directly from a licensed Steam TSC installation.",
  ],
  [
    "Launch NeoTSC",
    "Run the standalone NeoTSC 64-bit executable—no need to launch RailWorks.exe or modify any original game files.",
  ],
  [
    "Point to your RailWorks folder",
    <>
      NeoTSC auto-detects your Steam library (e.g.{" "}
      <code className="break-all">D:\SteamLibrary\steamapps\common\RailWorks</code>) and mounts all{" "}
      <code>.ap</code> archives, routes, and ChrisTrains packs.
    </>,
  ],
  [
    "Pick Station-to-Station and Drive",
    "Choose your route, Origin → Destination, train & livery, enter your train number & destination board, and start driving or walking.",
  ],
];

const STOPS: [string, string, string, boolean?][] = [
  ["Download", "Windows (Coming soon)", "#", true],
  ["User guide", "Setup, controls and options", docPath("USER_GUIDE")],
  ["Releases", "Changelogs and version history", url("/releases/")],
  ["Discord", "Join the community", DISCORD],
];

const SHEEN =
  "linear-gradient(115deg, rgb(255 255 255 / .22) 0%, rgb(255 255 255 / 0) 38%)";

const BACKDROPS = [
  `${SHEEN}, linear-gradient(160deg, var(--brand-start) 0%, var(--brand-middle) 55%, var(--brand-end) 100%)`,
  `${SHEEN}, linear-gradient(160deg, #4f86e0 0%, #2456b0 45%, #12306e 100%)`,
  `${SHEEN}, linear-gradient(165deg, #c4a8f0 0%, #8a6ad8 45%, #46349a 100%)`,
  `${SHEEN}, linear-gradient(160deg, #6fd8c0 0%, #1f9c86 45%, #0c4f45 100%)`,
];

const ROAD_INTRO_MS = 3200;
const ROAD_INTRO_DISTANCE = 5.4;
const ROAD_SCROLL_DISTANCE = 0.02;
const ROAD_PATTERN_DISTANCE = 9;

const roadOffset = (scrollY: number) =>
  (ROAD_INTRO_DISTANCE + scrollY * ROAD_SCROLL_DISTANCE) %
  ROAD_PATTERN_DISTANCE;

const introTravelDistance = (offset: number) =>
  offset < ROAD_PATTERN_DISTANCE / 2
    ? offset + ROAD_PATTERN_DISTANCE
    : offset;

function RoadHero({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const road = useRef<Shader | null>(null);
  const introProgress = useRef(0);
  const introOffset = useRef(0);
  const introComplete = useRef(false);
  const { theme } = useTheme();
  const [motionAllowed, setMotionAllowed] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionAllowed(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const shader = mountRoad(canvas.current!, theme);
    road.current = shader;
    return () => {
      shader.destroy();
      if (road.current === shader) road.current = null;
    };
  }, [theme]);
  useEffect(() => {
    if (!motionAllowed || introComplete.current || !road.current)
      return;

    const startProgress = introProgress.current;
    const startOffset = introOffset.current;
    const start = performance.now() - startProgress * ROAD_INTRO_MS;
    let frame = 0;
    const animate = (now: number) => {
      const progress = Math.min((now - start) / ROAD_INTRO_MS, 1);
      introProgress.current = progress;
      const localProgress =
        (progress - startProgress) / Math.max(1 - startProgress, 0.001);
      const easeOut = 1 - (1 - localProgress) ** 5;
      const target = introTravelDistance(roadOffset(window.scrollY));
      introOffset.current = startOffset + (target - startOffset) * easeOut;
      road.current?.setFrameTime(introOffset.current);
      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        introComplete.current = true;
        introOffset.current = roadOffset(window.scrollY);
        road.current?.setFrameTime(introOffset.current);
      }
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [motionAllowed, theme]);
  useEffect(() => {
    const scrollRoad = () => {
      if (!motionAllowed || !introComplete.current) return;
      road.current?.setFrameTime(roadOffset(window.scrollY));
    };
    window.addEventListener("scroll", scrollRoad, { passive: true });
    scrollRoad();
    return () => window.removeEventListener("scroll", scrollRoad);
  }, [motionAllowed, theme]);
  return (
    <section className="relative min-h-[36rem] overflow-hidden pb-16 sm:h-svh sm:min-h-[38rem] sm:pb-0">
      <canvas
        ref={canvas}
        className="road-canvas absolute top-0 left-0"
        aria-hidden="true"
      />
      <div className="wrap relative pt-32 sm:pt-44">{children}</div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-b from-transparent to-page" />
    </section>
  );
}

// Scale fixed-pixel app mockups cleanly to fit any stage width (never overflow mobile screens).
function Stage({
  backdrop,
  children,
}: {
  backdrop: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const demo = el.firstElementChild as HTMLElement;
    const fit = () => {
      const avail = el.clientWidth;
      const naturalW = demo.offsetWidth || 1;
      const scale = avail < 480 ? Math.min(1, avail / naturalW) : Math.min(1, (avail * 1.06) / naturalW);
      demo.style.zoom = "";
      demo.style.transformOrigin = "top left";
      demo.style.transform = scale < 0.999 ? `scale(${scale})` : "";
      el.style.height = scale < 0.999 ? `${Math.ceil(demo.offsetHeight * scale)}px` : "";
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="stage" style={{ background: backdrop }}>
      <div ref={box} className="stage-fit">
        {children}
      </div>
    </div>
  );
}

function Line() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stops = useRef<HTMLElement[]>([]);
  const { theme } = useTheme();
  useEffect(() => mountLine(canvas.current!, stops.current, theme), [theme]);
  return (
    <div className="relative mt-12 sm:mt-14">
      <canvas
        ref={canvas}
        className="pointer-events-none absolute top-0 left-0"
        aria-hidden="true"
      />
      <ol className="wrap relative grid gap-y-8 py-2 sm:grid-cols-4 sm:gap-x-8 sm:py-0">
        {STOPS.map(([title, text, href, noop], i) => (
          <li key={title}>
            <a
              href={href}
              onClick={noop ? (e) => e.preventDefault() : undefined}
              className="group flex gap-5 sm:block"
            >
              <span
                ref={(el) => void (stops.current[i] = el!)}
                className="block size-5 shrink-0 sm:mt-4 sm:mb-6"
              />
              <span className="block">
                <span className="block text-[1.15rem] font-semibold text-heading brand-accent-hover">
                  {title}
                </span>
                <span className="mt-0.5 block text-[16px] text-muted">
                  {text}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Home() {
  return (
    <>
      <RoadHero>
        <h1 className="hero-enter hero-enter-1 w-[min(100%,clamp(14rem,65vw,32rem))]">
          <img className="logo-dark w-full max-w-full" src={wordmark} alt="NeoTSC" />
          <img className="logo-light w-full max-w-full" src={wordmarkLight} alt="NeoTSC" />
          <span className="sr-only">NeoTSC: Train Simulator Classic rebuilt for modern systems</span>
        </h1>
        <p className="hero-enter hero-enter-2 mt-6 max-w-[32em] text-[17.5px] leading-relaxed text-muted sm:mt-7 sm:text-[20px]">
          <span className="text-heading">Train Simulator Classic, rebuilt for modern systems.</span>{" "}
          A modern 64-bit Rust engine that runs your existing TSC routes, ChrisTrains
          rolling stock, and DLC with walkable stations, live 3D CTAs, and multiplayer.
        </p>
        <div className="hero-enter hero-enter-3 mt-6 flex max-w-full flex-wrap items-center gap-3 sm:mt-7">
          <span
            className="btn max-w-full gap-2 opacity-80 cursor-not-allowed select-none pointer-events-none"
            aria-disabled="true"
          >
            <PlatformIcon build="windows-x64" size={20} />
            Coming soon
          </span>
          <a
            className="btn-quiet max-w-full gap-2"
            href={docPath("USER_GUIDE")}
          >
            <Icon name="description" size={20} />
            Read the user guide
          </a>
        </div>
        <p className="hero-enter hero-enter-4 mt-5 text-[15px] text-muted">
          Build: Coming soon.
        </p>
      </RoadHero>

      <section className="relative mt-2 sm:-mt-[34svh]">
        <div className="bleed grid gap-x-16 gap-y-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          <div>
            <h2 className="text-[2rem] leading-tight">Key features</h2>
            <p className="mt-3 max-w-[22em] text-muted">
              Running Train Simulator Classic routes, ChrisTrains, and scripts on a modern 64-bit architecture.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(3,minmax(0,15vw))]">
            {FEATURES.map(([symbol, title, text]) => (
              <div key={title} className="card flex flex-col gap-3 p-5">
                <span className="brand-accent">
                  <Icon name={symbol} size={28} />
                </span>
                <div>
                  <h3 className="text-[1.1rem]">{title}</h3>
                  <p className="mt-1 text-[16px] text-muted">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    <section id="getting-started">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 className="text-[2rem] leading-tight">Getting started</h2>
        <ol className="route min-w-0 max-w-[38rem]">
          {STEPS.map(([title, text]) => (
            <li key={title} className="min-w-0">
              <h3 className="text-[1.2rem]">{title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

      <section>
        <div className="wrap py-16 sm:py-20">
          <h2 className="max-w-[22em] text-[2rem] leading-tight">
            Inside NeoTSC.{" "}
            <span className="text-muted">
              From picking a route &amp; train in the launcher to walking the platform.
            </span>
          </h2>
          <div className="mt-12 grid gap-4 lg:grid-cols-2">
            {DEMOS.map(({ title, text, Demo }, i) => {
              const wide = i === 0 || i === DEMOS.length - 1;
              const flip = i === DEMOS.length - 1;
              return (
                <article
                  key={title}
                  className={`showcase${wide ? " wide lg:col-span-2" : ""}${flip ? " flip" : ""}`}
                >
                  <p className="showcase-text">
                    <span className="font-semibold text-heading">{title}.</span>{" "}
                    {text}
                  </p>
                  <Stage backdrop={BACKDROPS[i]}>
                    <Demo />
                  </Stage>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 className="text-[2rem] leading-tight">Questions</h2>
            <p className="mt-3 text-muted">
              More in the{" "}
              <a className="link" href={url("/faq/")}>
                FAQ
              </a>
              .
            </p>
          </div>
          <Answers list={HOME_FAQ} level={3} />
        </div>
      </section>

      <section className="pt-16 pb-24 sm:pt-20 sm:pb-32">
        <div className="wrap">
          <h2 className="max-w-[16em] text-[clamp(1.8rem,3.5vw,2.5rem)] leading-tight">
            Your routes, your trains, your mods.
          </h2>
          <p className="mt-3 text-muted">
            NeoTSC reads them from your Train Simulator Classic installation without
            modifying it.
          </p>
        </div>
        <Line />
      </section>
    </>
  );
}
