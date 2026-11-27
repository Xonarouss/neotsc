import { PlatformIcon } from "../components/icons";
import { PageHead } from "../components/ui";

export function Download() {
  return (
    <>
      <PageHead>
        <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight">
          Download NeoTSC
        </h1>
        <p className="mt-3 max-w-[38em] text-[18px] text-muted">
          Standalone 64-bit Rust engine for Train Simulator Classic. Public builds are coming soon.
        </p>
      </PageHead>
      <section className="wrap pb-24">
        <div className="card flex flex-col items-start gap-4 p-8 max-w-[40rem]">
          <span
            className="btn gap-2 opacity-80 cursor-not-allowed select-none pointer-events-none"
            aria-disabled="true"
          >
            <PlatformIcon build="windows-x64" size={20} />
            Coming soon
          </span>
          <p className="text-[15px] text-muted">
            NeoTSC runs completely separately from <code>RailWorks.exe</code> and reads your
            existing Steam Train Simulator Classic routes, ChrisTrains rolling stock, and DLC
            without modifying your original files.
          </p>
        </div>
      </section>
    </>
  );
}
