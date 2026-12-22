import type { AuditReport, Finding } from '../engine/schema'
export const fingerprint = (f: Finding) => JSON.stringify([f.ruleId, f.selector, f.wcag])
export function compare(baseline: AuditReport, candidate: AuditReport) {
  const a = new Set(baseline.findings.map(fingerprint)),
    b = new Set(candidate.findings.map(fingerprint))
  const fixed = baseline.findings.filter((f) => !b.has(fingerprint(f))),
    remaining = candidate.findings.filter((f) => a.has(fingerprint(f))),
    introduced = candidate.findings.filter((f) => !a.has(fingerprint(f)))
  return {
    baseline,
    candidate,
    fixed,
    remaining,
    new: introduced,
    counts: { fixed: fixed.length, remaining: remaining.length, new: introduced.length },
  }
}
export type ComparisonResult = ReturnType<typeof compare>
