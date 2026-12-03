import { lazy, Suspense, useMemo, useState } from "react";
import { findings, reviewFixture } from "./fixture";
import { filesIn, filterFindings, groupFindings } from "./groupFindings";
import { FindingCard } from "./FindingCard";
import { Icon } from "./icons";

function readParams(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

const FindingDetail = lazy(() => import("./FindingDetail").then((module) => ({ default: module.FindingDetail })));

function closedIds(params: URLSearchParams): string[] {
  return (params.get("closed") ?? "").split(",").filter((id) => id.length > 0);
}

export function ReviewDesk() {
  const [params, setParams] = useState(readParams);
  const query = params.get("q") ?? "";
  const file = params.get("file") ?? "";
  const openId = params.get("open");
  const closed = closedIds(params);
  const files = useMemo(() => filesIn(findings), []);
  const visible = useMemo(() => filterFindings(findings, query, file), [query, file]);
  const groups = useMemo(() => groupFindings(visible), [visible]);
  const totalGroups = useMemo(() => groupFindings(findings).length, []);
  const filtersActive = query.length > 0 || file.length > 0;

  function update(next: { q?: string; file?: string; open?: string | null; closed?: string | null }) {
    const following = new URLSearchParams(params);
    if (next.q !== undefined) {
      if (next.q.length === 0) following.delete("q");
      else following.set("q", next.q);
    }
    if (next.file !== undefined) {
      if (next.file.length === 0) following.delete("file");
      else following.set("file", next.file);
    }
    if (next.open !== undefined) {
      if (next.open === null) following.delete("open");
      else following.set("open", next.open);
    }
    if (next.closed !== undefined) {
      if (next.closed === null || next.closed.length === 0) following.delete("closed");
      else following.set("closed", next.closed);
    }
    const search = following.toString();
    const open = following.get("open");
    const hash = open ? `#${open}` : "";
    const nextUrl = `${window.location.pathname}${search.length === 0 ? "" : `?${search}`}${hash}`;
    window.history.replaceState(null, "", nextUrl);
    setParams(following);
  }

  function toggleGroup(id: string) {
    const next = closed.includes(id) ? closed.filter((item) => item !== id) : [...closed, id];
    update({ closed: next.length === 0 ? null : next.join(",") });
  }

  return (
    <>
      <p className="notice">
        <span>Proposed concept. Not an official Proofline screen. Fixture data only.</span>
      </p>
      <main className="desk">
        <header className="mast">
          <p className="repo">{reviewFixture.repository}</p>
          <h1>{reviewFixture.title}</h1>
          <p className="commit">
            <code>{reviewFixture.commit}</code>
          </p>
        </header>
        <section className="scope" aria-label="Review scope">
          <h2 className="scope-title">What this run covers</h2>
          <dl>
            <div className="scope-item is-checked">
              <dt>
                <Icon name="check" />
                Review
              </dt>
              <dd>{reviewFixture.review}</dd>
            </div>
            <div className="scope-item is-checked">
              <dt>
                <Icon name="check" />
                Code
              </dt>
              <dd>{reviewFixture.code}</dd>
            </div>
            <div className="scope-item is-gap">
              <dt>
                <Icon name="minus" />
                Environment
              </dt>
              <dd>{reviewFixture.environment}</dd>
            </div>
          </dl>
        </section>
        <section className="summary" aria-label="Finding summary">
          <p className="totals">
            <span className="stat">
              <b>{findings.length}</b> findings
            </span>
            <span className="stat">
              <b>{totalGroups}</b> proposed cause groups
            </span>
          </p>
          <p className="count">
            {filtersActive
              ? `Showing ${visible.length} of ${findings.length} findings in ${groups.length} matching groups. `
              : `Showing ${visible.length} of ${findings.length} findings. `}
            Each note keeps its own id.
          </p>
        </section>
        <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
          <div className="field">
            <label htmlFor="finding-search">Search notes</label>
            <div className="search-box">
              <Icon name="search" />
              <input
                id="finding-search"
                name="q"
                type="text"
                value={query}
                placeholder="Claims, files, or line ranges"
                onChange={(event) => update({ q: event.target.value })}
              />
              {query.length > 0 ? (
                <button type="button" className="icon-button" aria-label="Clear search" onClick={() => update({ q: "" })}>
                  <Icon name="x" />
                </button>
              ) : null}
            </div>
          </div>
          <div className="field">
            <label htmlFor="finding-file">File</label>
            <select id="finding-file" name="file" value={file} onChange={(event) => update({ file: event.target.value })}>
              <option value="">All files</option>
              {files.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="button reset"
            disabled={!filtersActive}
            onClick={() => update({ q: "", file: "" })}
          >
            Reset filters
          </button>
        </form>
        {groups.length === 0 ? (
          <div className="empty" role="status">
            <p>No findings match these filters.</p>
            <button type="button" className="button" onClick={() => update({ q: "", file: "" })}>
              Reset filters
            </button>
          </div>
        ) : null}
        {groups.map((group) => {
          const expanded = !closed.includes(group.id);
          return (
            <section key={group.id} className="cause" aria-labelledby={`cause-${group.id}`}>
              <div className="cause-head">
                <h2 id={`cause-${group.id}`}>{group.title}</h2>
                <div className="cause-tools">
                  <span className="cause-count">
                    {group.findings.length} {group.findings.length === 1 ? "note" : "notes"}
                  </span>
                  <button
                    type="button"
                    className="icon-button"
                    aria-expanded={expanded}
                    aria-controls={`cause-${group.id}-notes`}
                    aria-label={`${expanded ? "Collapse" : "Expand"} ${group.title}`}
                    onClick={() => toggleGroup(group.id)}
                  >
                    <Icon name="chevron" />
                  </button>
                </div>
              </div>
              {expanded ? (
                <ol id={`cause-${group.id}-notes`} className="notes">
                  {group.findings.map((finding) => (
                    <FindingCard
                      key={finding.id}
                      finding={finding}
                      expanded={openId === finding.id}
                      params={params}
                      onToggle={() => update({ open: openId === finding.id ? null : finding.id })}
                      detail={
                        <Suspense fallback={<p>Loading this note.</p>}>
                          <FindingDetail finding={finding} />
                        </Suspense>
                      }
                    />
                  ))}
                </ol>
              ) : null}
            </section>
          );
        })}
      </main>
    </>
  );
}
