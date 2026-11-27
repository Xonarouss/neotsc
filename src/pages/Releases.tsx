import { PageHead } from "../components/ui";

export function Releases() {
  return (
    <>
      <PageHead>
        <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight">Releases</h1>
        <p className="mt-3 max-w-[38em] text-[18px] text-muted">
          Builds and changelogs for NeoTSC are coming soon.
        </p>
      </PageHead>
      <section className="wrap pb-24">
        <div className="card p-6 text-muted">
          No public releases yet — NeoTSC is currently in active early development.
        </div>
      </section>
    </>
  );
}
