import {
  freshManual,
  limits,
  summarize,
  version,
  type AuditReport,
  type Finding,
} from '../src/engine/schema'
import { templates } from '../src/explain/templates'
export function finding(patch: Partial<Finding> = {}): Finding {
  return {
    id: '1',
    ruleId: 'alt-quality',
    engines: ['custom'],
    wcag: ['1.1.1'],
    impact: 'serious',
    confidence: 'certain',
    selector: '#photo',
    snippet: '<img>',
    measured: {},
    explanation: templates.alt,
    ...patch,
  }
}
export function report(
  findings: Finding[] = [
    finding(),
    finding({ id: '2', confidence: 'needs-review', selector: '#second' }),
  ],
): AuditReport {
  return {
    toolVersion: version,
    axeVersion: '4.14.1',
    registryVersion: '1.0.0',
    timestamp: new Date().toISOString(),
    limits,
    checksRun: 23,
    findings,
    summary: summarize(findings),
    manual: freshManual(),
    outline: [],
    incomplete: [],
    label: 'Pictures',
  }
}
