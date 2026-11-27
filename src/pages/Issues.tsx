import { PageHead } from "../components/ui";

export function Issues() {
  return (
    <>
      <PageHead>
        <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight">Issues</h1>
        <p className="mt-3 max-w-[38em] text-[18px] text-muted">
          The public issue tracker will be linked once the NeoTSC GitHub repository is live.
        </p>
      </PageHead>
      <section className="wrap pb-24">
        <div className="card p-6 text-muted">
          Issue tracking is coming soon.
        </div>
      </section>
    </>
  );
}

export function Issue({ n: _n }: { n: string }) {
  return <Issues />;
}
