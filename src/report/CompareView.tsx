import { useRef } from 'react'
import { Source } from '../input/Source'
import { run } from '../sandbox/run'
import { compare, type ComparisonResult } from './compare'
import type { AuditReport } from '../engine/schema'
import { samples } from '../samples'
import { display } from './export'
export function CompareView({
  r,
  diff,
  update,
}: {
  r: AuditReport
  diff?: ComparisonResult
  update: (d?: ComparisonResult) => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const initial = samples.find((s) => s.label === r.label)?.id.replace('broken', 'fixed')
  return (
    <section className="card panel">
      <h3>Compare versions</h3>
      <p>
        Baseline <strong>{r.label}</strong>. Choose a second page or import a saved JSON report. The
        baseline and its manual checks stay in place.
      </p>
      <Source
        candidate
        initial={initial && samples.some((s) => s.id === initial) ? initial : 'fixed-1'}
        busy={false}
        onRun={async (input) => {
          update()
          const target = frame.current
          if (!target) return
          try {
            const candidate = 'findings' in input ? input : await run(target, input)
            if (target.isConnected) update(compare(r, candidate))
          } finally {
            target.srcdoc = ''
          }
        }}
      />
      <div className="offscreen" inert aria-hidden="true">
        <iframe
          width="900"
          height="660"
          sandbox="allow-same-origin"
          tabIndex={-1}
          title="Comparison runner"
          ref={frame}
        />
      </div>
      <div role="status">
        {diff && (
          <>
            <h4>Compared with {diff.candidate.label}</h4>
            <p>
              {diff.counts.fixed} fixed · {diff.counts.remaining} remaining · {diff.counts.new} new
            </p>
          </>
        )}
      </div>
      {diff && (
        <>
          {(['toolVersion', 'axeVersion', 'registryVersion'] as const).some(
            (k) => r[k] !== diff.candidate[k],
          ) && <p>Versions differ. Some changes may come from the checker.</p>}
          {diff.candidate.incomplete.length > 0 && (
            <p>
              Candidate needs manual review for partial checks · {diff.candidate.incomplete.join(', ')}
            </p>
          )}
          <p>
            Matches use rule, element selector and criterion. Moving an element can look like a fix and a
            new issue. Exports now include this comparison.
          </p>
          <div className="diff">
            {(['fixed', 'remaining', 'new'] as const).map((k) => (
              <div key={k}>
                <h4>
                  {display(k)} ({diff.counts[k]})
                </h4>
                {diff[k].map((f) => (
                  <div key={f.id}>
                    {f.explanation.title}
                    <br />
                    <code>{f.selector}</code> · {display(f.confidence)}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <button onClick={() => update()}>Clear comparison</button>
        </>
      )}
    </section>
  )
}
