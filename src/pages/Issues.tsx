import { useState, useMemo } from "react";
import { DISCORD, GITHUB } from "../content/data";
import {
  ago,
  issue,
  issueComments,
  issueLabels,
  issues,
  type Comment,
  type Issue as IssueType,
  type Label,
} from "../lib/github";
import { navigate, url } from "../lib/routes";
import { useAsync } from "../lib/hooks";
import { PageHead, Labels, Failure, Untrusted } from "../components/ui";

// ── Filtering state ──────────────────────────────────────────────

type StateFilter = "open" | "closed" | "all";

// ── Issue list row ───────────────────────────────────────────────

function IssueRow({ item }: { item: IssueType }) {
  return (
    <article
      className="border-b border-border last:border-0 px-4 py-3.5 hover:bg-muted/5 cursor-pointer"
      onClick={() => navigate(url(`/issues/${item.number}/`))}
    >
      <div className="flex items-start gap-3">
        {/* Open/Closed dot */}
        <span
          className={`mt-0.5 size-4 shrink-0 rounded-full border-2 flex items-center justify-center ${
            item.state === "open"
              ? "border-[#3fb950] text-[#3fb950]"
              : "border-[#8b949e] text-[#8b949e]"
          }`}
          title={item.state === "open" ? "Open" : "Closed"}
        >
          <span
            className={`size-2 rounded-full ${
              item.state === "open" ? "bg-[#3fb950]" : "bg-[#8b949e]"
            }`}
          />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <a
              href={url(`/issues/${item.number}/`)}
              className="font-medium text-ink hover:underline"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                navigate(url(`/issues/${item.number}/`));
              }}
            >
              {item.title}
            </a>
            <Labels list={item.labels} />
          </div>
          <p className="mt-0.5 text-[13px] text-muted">
            #{item.number} opened by{" "}
            <span className="font-medium">{item.user.login}</span>, updated{" "}
            {ago(item.updated_at)}
          </p>
        </div>

        {item.comments > 0 && (
          <span className="shrink-0 flex items-center gap-1 text-[13px] text-muted mt-0.5">
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 13.25 12H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 13.543V12H2.75A1.75 1.75 0 0 1 1 10.25Z" />
            </svg>
            {item.comments}
          </span>
        )}
      </div>
    </article>
  );
}

function SkeletonRow() {
  return (
    <div className="border-b border-border px-4 py-3.5 animate-pulse flex gap-3 items-start">
      <span className="mt-0.5 size-4 shrink-0 rounded-full bg-muted/30" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-4 w-64 rounded bg-muted/20" />
        <div className="h-3 w-40 rounded bg-muted/10" />
      </div>
    </div>
  );
}

// ── Label filter bar ──────────────────────────────────────────────

function LabelFilter({
  labels,
  selected,
  onToggle,
}: {
  labels: Label[];
  selected: Set<string>;
  onToggle: (name: string) => void;
}) {
  if (!labels.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mb-4">
      {labels.map((l) => {
        const active = selected.has(l.name);
        return (
          <button
            key={l.name}
            type="button"
            onClick={() => onToggle(l.name)}
            className={`label cursor-pointer transition-opacity ${active ? "opacity-100 ring-2 ring-brand" : "opacity-60 hover:opacity-100"}`}
            style={{ ["--lc" as string]: `#${l.color}` }}
          >
            {l.name}
          </button>
        );
      })}
    </div>
  );
}

// ── Issues list page ─────────────────────────────────────────────

export function Issues() {
  const [stateFilter, setStateFilter] = useState<StateFilter>("open");
  const [search, setSearch] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<Set<string>>(new Set());

  const { data, error } = useAsync(() => issues(stateFilter), [stateFilter]);
  const { data: labelData } = useAsync(() => issueLabels(), []);

  const toggleLabel = (name: string) => {
    setSelectedLabels((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const filtered = useMemo(() => {
    if (!data) return undefined;
    let list = data;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          String(i.number).includes(q) ||
          i.labels.some((l) => l.name.toLowerCase().includes(q))
      );
    }
    if (selectedLabels.size > 0) {
      list = list.filter((i) =>
        [...selectedLabels].every((name) =>
          i.labels.some((l) => l.name === name)
        )
      );
    }
    return list;
  }, [data, search, selectedLabels]);

  return (
    <>
      <PageHead>
        <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight">
          Issues
        </h1>
        <p className="mt-3 max-w-[38em] text-[18px] text-muted">
          Found a bug or want to request a feature? Report it on GitHub or join
          our Discord. Let us know what happened and which map or scenario you
          were on.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`${GITHUB}/issues/new/choose`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn gap-1.5 px-4 py-2 text-[15px]"
          >
            Report an issue on GitHub
          </a>
          <a
            href={DISCORD}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary gap-1.5 px-4 py-2 text-[15px]"
          >
            Get help on Discord
          </a>
        </div>
      </PageHead>

      <section className="wrap pb-24">
        {/* State + search bar */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex rounded-lg border border-border overflow-hidden text-[14px] font-medium">
            {(["open", "closed", "all"] as StateFilter[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`px-4 py-1.5 capitalize transition-colors ${
                  stateFilter === s
                    ? "bg-brand text-white"
                    : "hover:bg-muted/10 text-muted"
                }`}
                onClick={() => setStateFilter(s)}
              >
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <div className="relative flex-1 min-w-[180px]">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10.68 11.74a6 6 0 0 1-7.922-8.982 6 6 0 0 1 8.982 7.922l3.04 3.04a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM11.5 7a4.499 4.499 0 1 0-8.997 0A4.499 4.499 0 0 0 11.5 7Z" />
            </svg>
            <input
              type="search"
              placeholder="Filter by title, label or number"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-transparent pl-9 pr-3 py-1.5 text-[14px] placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
        </div>

        {/* Label filters */}
        {labelData && (
          <LabelFilter
            labels={labelData}
            selected={selectedLabels}
            onToggle={toggleLabel}
          />
        )}

        {/* Count */}
        {filtered && (
          <p className="text-[13px] text-muted mb-3">
            {filtered.length} issue{filtered.length !== 1 ? "s" : ""}
          </p>
        )}

        {/* List */}
        <div className="card overflow-hidden">
          {error && (
            <div className="p-6 text-muted">
              <Failure error={error} path="issues" what="issue tracker" />
            </div>
          )}
          {!filtered && !error && (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          )}
          {filtered && filtered.length === 0 && (
            <p className="p-6 text-muted">No issues match your filter.</p>
          )}
          {filtered &&
            filtered.map((item) => <IssueRow key={item.number} item={item} />)}
        </div>
      </section>
    </>
  );
}

// ── Individual issue detail ──────────────────────────────────────

function CommentCard({ comment }: { comment: Comment }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-3">
        <img
          src={comment.user.avatar_url}
          alt={comment.user.login}
          className="size-7 rounded-full"
          loading="lazy"
        />
        <span className="font-medium text-[14px] text-ink">
          {comment.user.login}
        </span>
        <span className="text-[13px] text-muted">{ago(comment.created_at)}</span>
      </div>
      <Untrusted
        text={comment.body}
        empty="No comment body."
        className="prose text-[15px]"
      />
    </div>
  );
}

export function Issue({ n }: { n: string }) {
  const num = parseInt(n, 10);
  const { data, error } = useAsync(() => issue(num), [num]);
  const { data: comments } = useAsync(() => issueComments(num), [num]);

  if (error) {
    return (
      <>
        <PageHead>
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight">
            Issue #{n}
          </h1>
        </PageHead>
        <section className="wrap pb-24">
          <div className="card p-6 text-muted">
            <Failure error={error} path={`issues/${n}`} what="issue" />
          </div>
        </section>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageHead>
          <div className="animate-pulse space-y-3">
            <div className="h-8 w-64 rounded bg-muted/20" />
            <div className="h-5 w-48 rounded bg-muted/10" />
          </div>
        </PageHead>
        <section className="wrap pb-24 space-y-4">
          <div className="card p-6 animate-pulse space-y-3">
            <div className="h-4 w-full rounded bg-muted/20" />
            <div className="h-4 w-5/6 rounded bg-muted/10" />
            <div className="h-4 w-4/6 rounded bg-muted/10" />
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHead>
        <div className="flex items-center gap-2 mb-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold ${
              data.state === "open"
                ? "bg-[#238636]/20 text-[#3fb950]"
                : "bg-[#8b949e]/20 text-[#8b949e]"
            }`}
          >
            <span
              className={`size-2 rounded-full ${
                data.state === "open" ? "bg-[#3fb950]" : "bg-[#8b949e]"
              }`}
            />
            {data.state === "open" ? "Open" : "Closed"}
          </span>
        </div>
        <h1 className="text-[clamp(1.5rem,3vw,2.25rem)] leading-tight font-semibold">
          {data.title}
        </h1>
        <p className="mt-2 text-[14px] text-muted">
          <span className="font-medium text-ink">{data.user.login}</span>{" "}
          opened this {ago(data.created_at)}
          {data.comments > 0 ? ` · ${data.comments} comment${data.comments !== 1 ? "s" : ""}` : ""}
        </p>
      </PageHead>

      <section className="wrap pb-24">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main body */}
          <div className="min-w-0 flex-1 space-y-4">
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <img
                  src={data.user.avatar_url}
                  alt={data.user.login}
                  className="size-8 rounded-full"
                  loading="lazy"
                />
                <span className="font-medium text-[14px] text-ink">
                  {data.user.login}
                </span>
                <span className="text-[13px] text-muted">
                  {ago(data.created_at)}
                </span>
              </div>
              <Untrusted
                text={data.body}
                empty="No description provided."
                className="prose"
              />
            </div>

            {comments &&
              comments.map((c, i) => (
                <CommentCard key={i} comment={c} />
              ))}
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-56 shrink-0 space-y-5 text-[14px]">
            {data.labels.length > 0 && (
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-widest text-muted mb-2">
                  Labels
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Labels list={data.labels} />
                </div>
              </div>
            )}

            <div>
              <p className="text-[12px] font-semibold uppercase tracking-widest text-muted mb-2">
                Participant
              </p>
              <img
                src={data.user.avatar_url}
                alt={data.user.login}
                className="size-8 rounded-full"
                loading="lazy"
                title={data.user.login}
              />
            </div>

            <div className="space-y-2">
              <a
                href={data.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full text-center gap-1.5 px-3 py-2 text-[14px]"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
                </svg>
                Comment on GitHub
              </a>

              <a
                href={url("/issues/")}
                className="block text-center text-[13px] text-muted hover:text-ink mt-2"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(url("/issues/"));
                }}
              >
                ← All issues
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
