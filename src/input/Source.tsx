import { useState, type FormEvent } from 'react'
import { Files, CodeXml, Upload, ArrowRight, LockKeyhole } from 'lucide-react'
import { samples } from '../samples'
import { Input, maxBytes, Report, type AuditInput, type AuditReport } from '../engine/schema'
export function Source({
  busy,
  onRun,
  initial = 'broken-1',
  candidate = false,
}: {
  busy: boolean
  onRun: (item: AuditInput | AuditReport) => Promise<void>
  initial?: string
  candidate?: boolean
}) {
  const [kind, setKind] = useState<AuditInput['kind'] | 'json'>('sample'),
    [sample, setSample] = useState(initial),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false)
  const id = candidate ? 'candidate' : 'page'
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const form = e.currentTarget,
      fd = new FormData(form)
    try {
      let label = 'Pasted HTML',
        html = ''
      if (kind === 'json' || kind === 'upload') {
        const file = fd.get('file') as File
        if (!file?.name || !(kind === 'json' ? /\.json$/i : /\.html?$/i).test(file.name))
          throw Error(kind === 'json' ? 'Choose a JSON report.' : 'Choose an HTML file.')
        if (file.size > (kind === 'json' ? 8 * 1024 * 1024 : maxBytes))
          throw Error(kind === 'json' ? 'Reports must be 8 MB or less.' : 'HTML must be 512 KB or less.')
        if (kind === 'json') {
          const data = Report.safeParse(JSON.parse(await file.text()))
          if (!data.success) throw Error('Choose a compatible Clearpath JSON report.')
          form.reset()
          await onRun(data.data)
          return
        }
        label = file.name
        html = await file.text()
      } else if (kind === 'sample') {
        const item = samples.find((s) => s.id === sample)!
        label = item.label
        html = item.html
      } else html = String(fd.get('markup') ?? '')
      const data = Input.safeParse({ kind, label, html, receivedAt: new Date().toISOString() })
      if (!data.success) throw Error('Enter HTML up to 512 KB.')
      if (kind !== 'sample') form.reset()
      await onRun(data.data)
    } catch (err) {
      setError(
        err instanceof SyntaxError
          ? 'This is not valid JSON.'
          : err instanceof Error
            ? err.message
            : 'Could not load this input.',
      )
    } finally {
      setLoading(false)
    }
  }
  return (
    <form
      onSubmit={submit}
      className={'source ' + (candidate ? 'candidate' : '')}
      aria-label={candidate ? 'Comparison input' : 'Audit input'}
      autoComplete="off"
    >
      <fieldset disabled={busy || loading}>
        <legend className="sr">{candidate ? 'Compare with another page' : 'Select a source'}</legend>
        <div className="seg" role="group" aria-label="Input type">
          {(['sample', 'paste', 'upload', 'json'] as const).map((k, i) => {
            if (k === 'json' && !candidate) return null
            const Icon = [Files, CodeXml, Upload, Files][i]
            return (
              <button
                type="button"
                key={k}
                aria-pressed={kind === k}
                onClick={() => {
                  setKind(k)
                  setError('')
                }}
              >
                <Icon />
                {['Samples', 'Paste HTML', 'Upload file', 'Import JSON'][i]}
              </button>
            )
          })}
        </div>
        <div className="field" key={kind}>
          {kind === 'sample' ? (
            <select
              id={id}
              aria-label={candidate ? 'Comparison sample' : 'Sample page'}
              value={sample}
              onChange={(e) => setSample(e.target.value)}
            >
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          ) : kind === 'paste' ? (
            <textarea
              id={id}
              aria-label="HTML to audit"
              name="markup"
              spellCheck={false}
              autoCorrect="off"
              rows={4}
              placeholder="Paste HTML here (up to 512 KB)"
              required
            />
          ) : (
            <input
              type="file"
              aria-label={kind === 'json' ? 'Saved JSON report' : 'HTML file'}
              required
              name="file"
              accept={kind === 'json' ? '.json' : '.html,.htm'}
            />
          )}
        </div>
        <button className="primary" type="submit">
          {loading ? 'Checking…' : candidate ? 'Compare' : 'Run audit'} <ArrowRight />
        </button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {!candidate && (
        <span className="privacy">
          <LockKeyhole />
          Your HTML never leaves this browser.
        </span>
      )}
    </form>
  )
}
