import { useLayoutEffect, useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ShieldCheck,
  Download,
  ChevronDown,
  Layers,
  ClipboardCheck,
  GitCompareArrows,
  X,
  ArrowUpRight,
  ScanLine,
  Check,
} from 'lucide-react'
import { Source } from './input/Source'
import { samples } from './samples'
import { run } from './sandbox/run'
import type { AuditInput, AuditReport, Finding } from './engine/schema'
import { Summary } from './report/Summary'
import { FindingsList } from './report/FindingsList'
import { ManualChecklist } from './report/ManualChecklist'
import { CompareView } from './report/CompareView'
import type { ComparisonResult } from './report/compare'
import { download, formats, type Format } from './report/export'
import { SandboxPreview } from './sandbox/SandboxPreview'
export default function App() {
  const frame = useRef<HTMLIFrameElement>(null),
    heading = useRef<HTMLHeadingElement>(null),
    guide = useRef<HTMLDialogElement>(null),
    menu = useRef<HTMLDetailsElement>(null)
  const [r, setReport] = useState<AuditReport>(),
    [busy, setBusy] = useState(true),
    [error, setError] = useState(''),
    [tab, setTab] = useState(0),
    [active, setActive] = useState<Finding>(),
    [diff, setDiff] = useState<ComparisonResult>()
  const focusNext = useRef(false)
  useLayoutEffect(() => {
    if (r && focusNext.current) {
      heading.current?.focus()
      focusNext.current = false
    }
  }, [r])
  async function start(source: AuditInput | AuditReport, auto = false) {
    if ('findings' in source) return
    setBusy(true)
    setTab(0)
    setError('')
    setActive(undefined)
    setDiff(undefined)
    setReport(undefined)
    try {
      const result = await run(frame.current!, source)
      focusNext.current = !auto
      setReport(result)
    } catch {
      frame.current!.srcdoc = ''
      setError('Could not audit this page. Try a smaller HTML section with less nesting.')
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    void start({ ...samples[0], kind: 'sample', receivedAt: new Date().toISOString() }, true)
    const close = (e: Event) => {
      if (menu.current && !menu.current.contains(e.target as Node)) menu.current.open = false
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])
  const tested = r?.manual.filter((m) => m.status !== 'not-tested').length
  return (
    <>
      <a className="skip" href="#main">
        Skip to audit
      </a>
      <header>
        <div className="wrap between">
          <div className="brand">
            <span className="logoMark">
              <ScanLine />
              <Check />
            </span>
            Clearpath<span className="brandSub">Accessibility auditor</span>
          </div>
          <div className="tools">
            <span>
              <ShieldCheck />
              Runs locally
            </span>
            <button onClick={() => guide.current?.showModal()}>
              <BookOpen />
              Guide
            </button>
          </div>
        </div>
      </header>
      <main id="main" className="wrap">
        <h1>Audit a page</h1>
        <Source busy={busy} onRun={start} />
        <div className="sr" role="status">
          {busy ? 'Running audit' : r ? r.label + ', ' + r.findings.length + ' automated findings' : ''}
        </div>
        {busy && <p>Checking the page…</p>}
        {error && <p role="alert">{error}</p>}
        {r && (
          <>
            <div className="reportTitle between">
              <h2 ref={heading} tabIndex={-1}>
                {r.label.split(' · ')[0]}
                {r.label.includes(' · ') && (
                  <span className="tag">{r.label.split(' · ').slice(1).join(' · ')} sample</span>
                )}
              </h2>
              <details
                className="export"
                ref={menu}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    menu.current!.open = false
                    menu.current!.querySelector('summary')!.focus()
                  }
                }}
              >
                <summary>
                  <Download />
                  Export
                  <ChevronDown />
                </summary>
                <div className="dropdown card">
                  {(Object.keys(formats) as Format[]).map((format) => (
                    <button
                      key={format}
                      onClick={() => {
                        download(r, format, diff)
                        menu.current!.open = false
                        menu.current!.querySelector('summary')!.focus()
                      }}
                    >
                      {format === 'HTML' ? 'Printable HTML' : format}
                      <ArrowUpRight />
                    </button>
                  ))}
                </div>
              </details>
            </div>
            <Summary r={r} />
            <nav className="tabs" aria-label="Report sections">
              {['Findings', 'Manual checks', 'Compare'].map((t, i) => {
                const Icon = [Layers, ClipboardCheck, GitCompareArrows][i]
                return (
                  <button
                    key={t}
                    aria-pressed={tab === i}
                    onClick={() => {
                      setTab(i)
                      setActive(undefined)
                    }}
                  >
                    <Icon />
                    {t}
                    {i < 2 && (
                      <span>{i === 0 ? r.findings.length : tested + '/' + r.manual.length}</span>
                    )}
                  </button>
                )
              })}
            </nav>
          </>
        )}
        <div
          className={r && tab === 0 ? 'columns' : 'offscreen'}
          aria-hidden={!r || tab !== 0}
          inert={!r || tab !== 0}
        >
          {r && tab === 0 && (
            <FindingsList key={r.timestamp} r={r} active={active} onActive={setActive} />
          )}
          <SandboxPreview frame={frame} r={r} highlight={active} />
        </div>
        {r && tab === 1 && (
          <ManualChecklist items={r.manual} update={(manual) => setReport({ ...r, manual })} />
        )}
        {r && tab === 2 && <CompareView r={r} diff={diff} update={setDiff} />}
        {r && (
          <footer>
            {r.incomplete.length > 0 && (
              <p>Partial checks · {r.incomplete.join(', ')}. Review these on the original page.</p>
            )}
            <p>
              Clearpath {r.toolVersion} · axe-core {r.axeVersion} · Rules {r.registryVersion} ·{' '}
              {new Date(r.timestamp).toLocaleString()}
            </p>
          </footer>
        )}
      </main>
      <dialog ref={guide} aria-labelledby="guide">
        <div className="between">
          <h2 id="guide">Using Clearpath</h2>
          <button aria-label="Close guide" onClick={() => guide.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Try Cedar Library first. Open a finding, read the fix and look for the highlighted element in
          the preview. Select Compare and choose its fixed version to see what changed.
        </p>
        <h3>What can the tool tell me?</h3>
        <p>
          <strong>Certain</strong> means the checker found a specific condition, such as a missing label.{' '}
          <strong>Likely</strong> signals a probable barrier. <strong>Needs review</strong> means a
          person must judge the page in context.
        </p>
        <p>
          Impact describes the potential difficulty of using a page. WCAG numbers refer to the Web
          Content Accessibility Guidelines. ARIA attributes describe controls to assistive software.
        </p>
        <h3>What stays private?</h3>
        <p>
          Pages stay in this tab. The preview blocks scripts and remote assets, so some layouts and
          colors can differ. Use static HTML up to 512 KB. Avoid private data and credentials.
        </p>
        <p>
          Test the real page with a keyboard and a screen reader, software that reads content aloud.
          Export before a new audit or refresh clears your notes. Exports include page details and
          snippets.
        </p>
      </dialog>
    </>
  )
}
