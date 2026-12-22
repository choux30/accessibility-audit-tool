import { ChevronDown, Copy, Check, ScanSearch } from 'lucide-react'
import { useState, useRef } from 'react'
import { impacts, confidences, type Finding, type AuditReport } from '../engine/schema'
import { display } from './export'
export function FindingsList({
  r,
  active,
  onActive,
}: {
  r: AuditReport
  active?: Finding
  onActive: (f?: Finding) => void
}) {
  const [impact, setImpact] = useState(''),
    [confidence, setConfidence] = useState('')
  const shown = r.findings.filter(
    (f) => (!impact || f.impact === impact) && (!confidence || f.confidence === confidence),
  )
  const groups = new Map<string, Finding[]>()
  for (const f of shown) {
    if (!groups.has(f.ruleId)) groups.set(f.ruleId, [])
    groups.get(f.ruleId)!.push(f)
  }
  return (
    <section aria-label="Findings by rule">
      <div className="filters">
        <select
          aria-label="Filter by impact"
          value={impact}
          onChange={(e) => {
            onActive()
            setImpact(e.target.value)
          }}
        >
          <option value="">All impacts</option>
          {impacts.map((k) => (
            <option key={k} value={k}>
              {display(k)}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by confidence"
          value={confidence}
          onChange={(e) => {
            onActive()
            setConfidence(e.target.value)
          }}
        >
          <option value="">All confidence levels</option>
          {confidences.map((k) => (
            <option key={k} value={k}>
              {display(k)}
            </option>
          ))}
        </select>
        <span role="status">
          {shown.length} of {r.findings.length} shown
        </span>
      </div>
      {!shown.length && (
        <div className="card empty">
          {r.findings.length ? (
            <>
              <h3>No matching findings</h3>
              <button
                onClick={() => {
                  setImpact('')
                  setConfidence('')
                }}
              >
                Clear filters
              </button>
            </>
          ) : (
            <>
              <h3>No automated findings</h3>
              <p>Some barriers need human judgment. Continue with manual checks on the original page.</p>
            </>
          )}
        </div>
      )}
      {[...groups].map(([key, items]) => (
        <div className="card group" role="group" aria-label={key} key={key}>
          {items.map((f) => {
            const open = active?.id === f.id,
              e = f.explanation
            return (
              <div key={f.id} className="item">
                <h3>
                  <button
                    aria-expanded={open}
                    className="row"
                    onClick={() => onActive(open ? undefined : f)}
                  >
                    <span className={'badge ' + f.impact}>
                      <i className={f.impact} />
                      {display(f.impact)}
                    </span>
                    <span className="name">
                      {e.title}
                      <span>
                        {f.ruleId} <b>·</b> WCAG {f.wcag.join(', ')}
                      </span>
                    </span>
                    <span className="certainty">
                      <i className={f.confidence} />
                      {display(f.confidence)}
                    </span>
                    <ChevronDown />
                  </button>
                </h3>
                {open && (
                  <div className="body">
                    <div className="between">
                      <code>{f.selector}</code>
                      <span>{f.engines.join(' + ')}</span>
                    </div>
                    <pre>{f.snippet}</pre>
                    <h4>What’s wrong</h4>
                    <p>{e.what}</p>
                    <h4>Who it affects</h4>
                    <p>{e.who}</p>
                    {key === 'heading-order' && (
                      <>
                        <h4>Page outline</h4>
                        {r.outline.map((h, i) => (
                          <div key={i}>{h}</div>
                        ))}
                      </>
                    )}
                    <h4>How to fix it</h4>
                    <p>{e.fix}</p>
                    <Example title="Before" text={e.before} />
                    <Example title="After" text={e.after} />
                    <button
                      className="jump"
                      onClick={() =>
                        document.querySelector('.preview')?.scrollIntoView({ block: 'center' })
                      }
                    >
                      <ScanSearch />
                      View in preview
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </section>
  )
}
function Example({ title, text }: { title: string; text: string }) {
  const [message, setMessage] = useState(''),
    code = useRef<HTMLPreElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code.current!)
      const s = window.getSelection()
      s?.removeAllRanges()
      s?.addRange(range)
      setMessage('Selected. Use Copy.')
    }
  }
  return (
    <div className="example">
      <div className="between">
        <strong>{title}</strong>
        <button onClick={copy} aria-label={'Copy ' + title + ' example'}>
          {message === 'Copied' ? <Check /> : <Copy />}
          <span role="status">{message || 'Copy'}</span>
        </button>
      </div>
      <pre ref={code}>{text}</pre>
    </div>
  )
}
