import { getDocument, PDFWorker, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerText from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?raw'
import { InlineAssets } from './assets'
import type { Job } from './volume'

export function open(bytes: Uint8Array, crash: () => void): Job<PDFDocumentProxy> {
  const url = URL.createObjectURL(new Blob([workerText], { type: 'text/javascript' }))
  const revoke = () => URL.revokeObjectURL(url)
  let port: Worker | undefined
  let worker: PDFWorker | undefined
  let closed = false
  const terminate = () => {
    if (closed) return
    closed = true
    revoke()
    worker?.destroy()
    port?.terminate()
  }
  try {
    port = new Worker(url, { type: 'module' })
    port.addEventListener('message', revoke, { once: true })
    port.addEventListener('error', crash, { once: true })
    worker = PDFWorker.create({ port })
    const task = getDocument({
      data: bytes, worker, useWorkerFetch: false, useWasm: true, BinaryDataFactory: InlineAssets,
      disableFontFace: true, useSystemFonts: true, enableXfa: false, stopAtErrors: true,
      maxImageSize: 40_000_000, isImageDecoderSupported: false,
    })
    // A worker discarded before acknowledging getDocument can leave the
    // loading promise pending. Resolve our own cancellation branch as well.
    let cancel!: () => void
    const cancelled = new Promise<null>(resolve => { cancel = () => resolve(null) })
    return {
      ready: Promise.race([task.promise, cancelled]),
      dispose: () => {
        cancel()
        port?.removeEventListener('error', crash)
        const timeout = window.setTimeout(terminate, 1000)
        void task.destroy().catch(() => {}).finally(() => {
          window.clearTimeout(timeout)
          terminate()
        })
      },
    }
  } catch (error) {
    terminate()
    throw error
  }
}
