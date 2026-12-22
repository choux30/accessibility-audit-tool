import { sanitize } from './sanitize'
import { audit } from '../engine/axeRunner'
import { Input, type AuditInput } from '../engine/schema'
export async function run(frame: HTMLIFrameElement, source: AuditInput) {
  const { label, html } = Input.parse(source)
  if (frame.getAttribute('sandbox') !== 'allow-same-origin') throw Error('Sandbox unavailable.')
  const safe = sanitize(html)
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Preview took too long. Try a smaller page.')), 9000)
    frame.onload = () => {
      clearTimeout(timer)
      frame.onload = null
      resolve()
    }
    frame.srcdoc = safe
  })
  return audit(frame, label)
}
