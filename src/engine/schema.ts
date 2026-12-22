import { z } from 'zod'
export const limits =
  'Automated checks catch only some barriers. A clean report does not certify WCAG or Section 508 compliance. Always test with a keyboard and screen reader.'
export const impacts = ['critical', 'serious', 'moderate', 'minor'] as const
export const confidences = ['certain', 'likely', 'needs-review'] as const
export const version = '1.0.0'
const text = z.string().trim().min(1).max(4096)
export const maxBytes = 512 * 1024
export const Input = z.object({
  kind: z.enum(['sample', 'paste', 'upload']),
  label: text,
  html: z
    .string()
    .max(maxBytes)
    .refine((s) => s.trim() && new TextEncoder().encode(s).length <= maxBytes),
  receivedAt: z.iso.datetime(),
})
export type AuditInput = z.infer<typeof Input>
export const FindingSchema = z.object({
  id: text,
  ruleId: text,
  engines: z.array(z.enum(['axe', 'custom'])).min(1),
  wcag: z.array(text).min(1),
  impact: z.enum(impacts),
  confidence: z.enum(confidences),
  selector: text,
  snippet: z.string().max(240),
  measured: z.record(z.string(), z.union([z.string(), z.number()])),
  explanation: z.object({ title: text, what: text, who: text, fix: text, before: text, after: text }),
})
export type Finding = z.infer<typeof FindingSchema>
export const checklist = [
  [
    'keyboard',
    'Keyboard path',
    'Use Tab and Shift+Tab from the top. Open and close menus with the keyboard. Check that you can reach every action, leave it and return in a sensible order.',
  ],
  [
    'focus',
    'Visible focus',
    'Follow the focus ring as you tab. Check that it stays visible against each background and under sticky headers.',
  ],
  [
    'reader',
    'Screen reader',
    'Use VoiceOver or NVDA to read headings and links. Complete the main task and listen for control names, errors and status changes.',
  ],
  [
    'zoom2',
    '200% zoom',
    'Set browser zoom to 200%. Read the text and operate each control. Look for clipping, overlap or lost content.',
  ],
  [
    'zoom4',
    '400% zoom',
    'Start at 1280 pixels wide and zoom to 400%. Read each section without scrolling sideways, except for content like wide tables.',
  ],
  [
    'colors',
    'Forced colors',
    'Enable a system contrast theme. Check text, focus rings, selected controls and error messages. Each should still be easy to find.',
  ],
  [
    'motion',
    'Reduced motion',
    'Turn on Reduce Motion in the operating system and reload. Check for unnecessary movement and try pausing any moving content.',
  ],
] as const
const Manual = z.object({
  id: text,
  title: text,
  instructions: text,
  status: z.enum(['pass', 'fail', 'not-tested']),
  note: z.string().max(2000),
})
export type ManualCheckItem = z.infer<typeof Manual>
export function freshManual(): ManualCheckItem[] {
  return checklist.map(([id, title, instructions]) => ({
    id,
    title,
    instructions,
    status: 'not-tested',
    note: '',
  }))
}
const count = z.number().int().nonnegative()
export function summarize(findings: Finding[]) {
  const impact = { critical: 0, serious: 0, moderate: 0, minor: 0 },
    confidence = { certain: 0, likely: 0, 'needs-review': 0 }
  for (const f of findings) {
    impact[f.impact]++
    confidence[f.confidence]++
  }
  return { total: findings.length, impact, confidence }
}
export const Report = z
  .object({
    toolVersion: text,
    axeVersion: text,
    registryVersion: text,
    label: text,
    timestamp: z.iso.datetime(),
    checksRun: count,
    limits: z.literal(limits),
    findings: z.array(FindingSchema),
    manual: z.array(Manual).length(checklist.length),
    summary: z.object({
      total: count,
      impact: z.record(z.enum(impacts), count),
      confidence: z.record(z.enum(confidences), count),
    }),
    incomplete: z.array(text),
    outline: z.array(z.string()),
  })
  .refine(
    (r) =>
      JSON.stringify(summarize(r.findings)) === JSON.stringify(r.summary) &&
      r.manual.every((m, i) => m.id === checklist[i][0]) &&
      new Set(r.findings.map((f) => f.id)).size === r.findings.length,
  )
export type AuditReport = z.infer<typeof Report>
export type FixtureCase = {
  page: string
  seeded: [string, string, Finding['confidence']][]
  notes: string
}
