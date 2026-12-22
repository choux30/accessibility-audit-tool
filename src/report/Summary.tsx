import { Info } from 'lucide-react'
import { impacts, confidences, type AuditReport } from '../engine/schema'
import { display } from './export'
export function Summary({ r }: { r: AuditReport }) {
  const n = r.summary.total
  function chart(title: string, keys: readonly string[], values: Record<string, number>) {
    return (
      <div className="chart">
        <h3>
          {title} <small>of {n}</small>
        </h3>
        <div className="bar" aria-hidden="true">
          {keys
            .filter((k) => values[k])
            .map((k) => (
              <i key={k} className={k} style={{ flex: values[k] }} />
            ))}
        </div>
        <div className="legend">
          {keys.map((k) => (
            <span key={k}>
              <i className={k} />
              {display(k)} <strong>{values[k]}</strong>
              <span className="sr"> of {n}</span>
            </span>
          ))}
        </div>
      </div>
    )
  }
  return (
    <section className="summary card" aria-label="Audit summary">
      <div className="metrics">
        <div className="total">
          <div>
            <strong>{n}</strong> {n === 1 ? 'finding' : 'findings'}
          </div>
          <span>{r.checksRun} checks run</span>
        </div>
        {chart('Impact', impacts, r.summary.impact)}
        {chart('Confidence', confidences, r.summary.confidence)}
      </div>
      <div className="limits">
        <Info />
        <span>{r.limits}</span>
      </div>
    </section>
  )
}
