import { useState, type ReactNode } from "react";
import type { Finding } from "./types";
import { absoluteFindingHref, findingHref } from "./findingLink";
import { Icon } from "./icons";

function impactName(finding: Finding): string {
  return `Impact for ${finding.file} ${finding.lines}: ${finding.claim}`;
}

export function FindingCard({
  finding,
  expanded,
  params,
  onToggle,
  detail,
}: {
  finding: Finding;
  expanded: boolean;
  params: URLSearchParams;
  onToggle: () => void;
  detail: ReactNode;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const href = findingHref(finding.id, params);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(absoluteFindingHref(finding.id, params));
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <li className="note" id={finding.id}>
      <div className="note-meta">
        <span className="severity">
          <Icon name="warning" />
          Warning
        </span>
        <code className="where">{`${finding.file}:${finding.lines}`}</code>
        <a className="text-link" href={href} aria-label={`Open ${finding.id}`}>
          Link
        </a>
        <button type="button" className="text-button" aria-label={`Copy link to ${finding.id}`} onClick={() => void copyLink()}>
          <Icon name="copy" />
          Copy link
        </button>
        {copyState === "idle" ? null : (
          <span className="copy-state" role="status">
            {copyState === "copied" ? "Link copied" : "Copy failed. Use the finding link."}
          </span>
        )}
      </div>
      <h3>{finding.claim}</h3>
      <button
        type="button"
        className="text-button"
        aria-expanded={expanded}
        aria-controls={`${finding.id}-panel`}
        aria-label={impactName(finding)}
        onClick={onToggle}
      >
        <Icon name="chevron" />
        {expanded ? "Hide impact" : "Show impact"}
      </button>
      {expanded ? <div id={`${finding.id}-panel`}>{detail}</div> : null}
    </li>
  );
}
