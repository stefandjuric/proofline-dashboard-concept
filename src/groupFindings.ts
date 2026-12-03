import type { CauseGroup, Finding } from "./types";

export function groupFindings(findings: Finding[]): CauseGroup[] {
  const order: string[] = [];
  const groups = new Map<string, CauseGroup>();

  for (const finding of findings) {
    const existing = groups.get(finding.causeId);
    if (existing) {
      existing.findings.push(finding);
      continue;
    }
    groups.set(finding.causeId, {
      id: finding.causeId,
      title: finding.causeTitle,
      findings: [finding],
    });
    order.push(finding.causeId);
  }

  return order.map((id) => {
    const group = groups.get(id);
    if (!group) {
      throw new Error(`missing cause ${id}`);
    }
    return group;
  });
}

export function filterFindings(
  findings: Finding[],
  query: string,
  file: string,
): Finding[] {
  const needle = query.trim().toLowerCase();
  return findings.filter((finding) => {
    const fileMatches = file.length === 0 || finding.file === file;
    if (!fileMatches) {
      return false;
    }
    if (needle.length === 0) {
      return true;
    }
    const haystack = `${finding.claim} ${finding.impact} ${finding.file} ${finding.lines}`.toLowerCase();
    return haystack.includes(needle);
  });
}

export function filesIn(findings: Finding[]): string[] {
  return [...new Set(findings.map((finding) => finding.file))];
}
