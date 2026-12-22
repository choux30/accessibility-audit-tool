import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Monitor, ScanSearch } from 'lucide-react'
import type { AuditReport, Finding } from '../engine/schema'
export function SandboxPreview({
  frame,
  r,
  highlight,
}: {
  frame: RefObject<HTMLIFrameElement | null>
  r?: AuditReport
  highlight?: Finding
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.48),
    [box, setBox] = useState<React.CSSProperties>()
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) => {
      if (e.contentRect.width) setScale(e.contentRect.width / 900)
    })
    observer.observe(wrap.current!)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    const doc = frame.current?.contentDocument
    const root = doc?.scrollingElement
    if (!doc || !root || !r || !highlight) {
      setBox(undefined)
      root?.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return
    }
    const el = doc.querySelector(highlight.selector)
    if (!el || !el.getClientRects().length) {
      setBox(undefined)
      return
    }
    const rect = el.getBoundingClientRect()
    root.scrollTo({
      left: root.scrollLeft + rect.left - 50,
      top: root.scrollTop + rect.top - 240,
      behavior: 'instant',
    })
    const b = el.getBoundingClientRect()
    setBox({
      left: b.left - 3,
      top: b.top - 3,
      width: Math.max(10, b.width + 6),
      height: Math.max(b.height + 6, 10),
    })
  }, [frame, highlight, r])
  return (
    <aside className="preview card" aria-label="Audited page preview">
      <div className="previewHead">
        <h3>
          <Monitor />
          Page preview
        </h3>
        <span>900 × 660</span>
      </div>
      <div className="viewport" ref={wrap} inert aria-hidden="true">
        <div className="scaled" style={{ transform: 'scale(' + scale + ')' }}>
          <iframe
            ref={frame}
            title="Non-interactive page snapshot"
            tabIndex={-1}
            sandbox="allow-same-origin"
            referrerPolicy="no-referrer"
            width="900"
            height="660"
          />
          {box && <div className="mark" style={box} />}
        </div>
      </div>
      <p className="hint">
        <ScanSearch />
        {highlight
          ? box
            ? 'Highlighted element · ' + highlight.selector
            : 'No visible box for ' + highlight.selector
          : 'Open a finding to locate it on the page.'}
      </p>
      <details>
        <summary>Preview details and limits</summary>
        <p>
          {r?.label} · Static layout only. Scripts, images and external styles are blocked. Test on the
          original page.
        </p>
        <strong>Heading outline</strong>
        {r?.outline.length ? (
          <ol>
            {r.outline.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ol>
        ) : (
          <p>No visible headings.</p>
        )}
      </details>
    </aside>
  )
}
