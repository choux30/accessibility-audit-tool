import type { ManualCheckItem } from '../engine/schema'
import { display } from './export'
export function ManualChecklist({
  items,
  update,
}: {
  items: ManualCheckItem[]
  update: (items: ManualCheckItem[]) => void
}) {
  function change(i: number, patch: Partial<ManualCheckItem>) {
    update(items.map((m, index) => (index === i ? { ...m, ...patch } : m)))
  }
  return (
    <section className="card panel">
      <h3>Manual checks</h3>
      <p>
        Test the original page in your browser. Mark a pass only after completing the task. Export to
        keep your notes before running another audit.
      </p>
      <p role="status">
        {['pass', 'fail', 'not-tested']
          .map((s) => display(s) + ' ' + items.filter((m) => m.status === s).length + '/' + items.length)
          .join('  ·  ')}
      </p>
      {items.map((m, i) => (
        <div key={m.id} className="manual">
          <div>
            <h4>
              {i + 1}. {m.title}
            </h4>
            <p>{m.instructions}</p>
          </div>
          <div>
            <select
              aria-label={m.title + ' result'}
              value={m.status}
              onChange={(e) => change(i, { status: e.target.value as ManualCheckItem['status'] })}
            >
              {['not-tested', 'pass', 'fail'].map((s) => (
                <option key={s} value={s}>
                  {display(s)}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              maxLength={2000}
              aria-label={m.title + ' note'}
              placeholder="Add a note (optional)"
              value={m.note}
              onChange={(e) => change(i, { note: e.target.value })}
            />
          </div>
        </div>
      ))}
    </section>
  )
}
