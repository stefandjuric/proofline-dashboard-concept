import { useId, useState } from "react";
import type { ReactNode } from "react";
import type { Finding } from "./types";
import { Icon } from "./icons";

function DetailSection({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  return (
    <div className="detail-section">
      <button
        type="button"
        className="text-button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="chevron" />
        {open ? `Hide ${label.toLowerCase()}` : label}
      </button>
      {open ? (
        <div id={panelId} className="detail-body">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function FindingDetail({ finding }: { finding: Finding }) {
  return (
    <div className="detail" id={`${finding.id}-detail`}>
      <DetailSection label="Impact">
        <p>{finding.impact}</p>
      </DetailSection>
      <DetailSection label="Recommended action">
        <p>{finding.action}</p>
      </DetailSection>
      <p className="evidence">
        Evidence stays attached to this note: {finding.file}:{finding.lines}. Id {finding.id}.
      </p>
    </div>
  );
}
