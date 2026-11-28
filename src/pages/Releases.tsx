import {
  ago,
  date,
  megabytes,
  releases,
  untrusted,
  version,
  type Release,
} from "../lib/github";
import { url } from "../lib/routes";
import { useAsync } from "../lib/hooks";
import { PageHead, Tag, Failure } from "../components/ui";
import { useMemo } from "react";

function ReleaseBody({ body }: { body: string }) {
  const html = useMemo(() => untrusted(body), [body]);
  if (!html) return null;
  return (
    <div
      className="prose mt-4"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function ReleaseCard({ release }: { release: Release }) {
  const v = version(release);

  return (
    <article className="flex gap-6 sm:gap-10">
      {/* Timeline dot + date */}
      <div className="hidden w-36 shrink-0 text-right text-[13px] text-muted sm:block">
        <p className="font-medium text-ink">{date(release.published_at)}</p>
        <p className="mt-0.5">{ago(release.published_at)}</p>
      </div>

      {/* Dot on the line */}
      <div className="relative flex flex-col items-center">
        <span className="mt-1.5 size-3 shrink-0 rounded-full bg-brand" />
        <span className="mt-1 w-px flex-1 bg-border" />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 pb-12">
        {/* Mobile date */}
        <p className="mb-1 text-[13px] text-muted sm:hidden">
          {date(release.published_at)} · {ago(release.published_at)}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={release.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[1.1rem] font-semibold text-ink hover:underline"
          >
            {v}
          </a>
          {!release.prerelease && (
            <Tag brand className="text-[11px]">
              Latest
            </Tag>
          )}
          {release.prerelease && (
            <Tag color="#f59e0b" className="text-[11px]">
              Pre-release
            </Tag>
          )}
          <span className="text-[13px] text-muted font-mono">
            neotsc-{v}
          </span>
        </div>

        {release.prerelease && (
          <p className="mt-2 text-[14px] text-muted">
            <strong>Early development build.</strong> Expect bugs. A legal Train
            Simulator Classic installation is required; NeoTSC does not include
            game content.
          </p>
        )}

        {release.body && (
          <>
            <h3 className="mt-5 font-semibold text-[15px]">What's changed</h3>
            <ReleaseBody body={release.body} />
          </>
        )}

        {release.assets.length > 0 && (
          <div className="mt-5">
            <h3 className="font-semibold text-[15px] mb-2">Downloads</h3>
            <div className="flex flex-wrap gap-2">
              {release.assets.map((a) => (
                <a
                  key={a.name}
                  href={a.browser_download_url}
                  className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px]"
                  download
                >
                  <span className="font-mono">{a.name}</span>
                  <span className="text-muted">({megabytes(a.size)})</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function ReleaseSkeleton() {
  return (
    <div className="flex gap-6 sm:gap-10 animate-pulse">
      <div className="hidden w-36 sm:block">
        <div className="h-4 w-24 ml-auto rounded bg-muted/20" />
      </div>
      <div className="relative flex flex-col items-center">
        <span className="mt-1.5 size-3 shrink-0 rounded-full bg-muted/30" />
        <span className="mt-1 w-px flex-1 bg-border" />
      </div>
      <div className="min-w-0 flex-1 pb-12 space-y-3">
        <div className="h-5 w-48 rounded bg-muted/20" />
        <div className="h-4 w-full rounded bg-muted/10" />
        <div className="h-4 w-3/4 rounded bg-muted/10" />
      </div>
    </div>
  );
}

export function Releases() {
  const { data, error } = useAsync(() => releases(), []);

  return (
    <>
      <PageHead>
        <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight">
          Releases
        </h1>
        <p className="mt-3 max-w-[38em] text-[18px] text-muted">
          A complete history of published NeoTSC updates and changelogs. Looking
          for the recommended build? Head to the{" "}
          <a className="link" href={url("/download/")}>
            download page
          </a>
          .
        </p>
      </PageHead>

      <section className="wrap pb-24">
        {error && (
          <div className="card p-6 text-muted">
            <Failure
              error={error}
              path="releases"
              what="releases"
            />
          </div>
        )}

        {!data && !error && (
          <>
            <ReleaseSkeleton />
            <ReleaseSkeleton />
            <ReleaseSkeleton />
          </>
        )}

        {data && data.length === 0 && (
          <div className="card p-6 text-muted">
            No public releases yet — NeoTSC is currently in active early
            development.
          </div>
        )}

        {data &&
          data.map((release) => (
            <ReleaseCard key={release.tag_name} release={release} />
          ))}
      </section>
    </>
  );
}
