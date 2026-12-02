import { getDocument, GlobalWorkerOptions, type PDFDocumentLoadingTask, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

export type SlideImage = { src: string; width: number; height: number }
export type LoadedPdf = { document: PDFDocumentProxy; loadingTask: PDFDocumentLoadingTask; pageCount: number }

export async function loadPdf(file: File): Promise<LoadedPdf> {
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const loadingTask = getDocument({ data: bytes, stopAtErrors: false })
    const document = await loadingTask.promise
    return { document, loadingTask, pageCount: document.numPages }
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : ''
    if (/password/i.test(message)) throw new Error('This PDF is password protected. Remove the password and import it again.')
    throw new Error('This PDF could not be read. It may be corrupted or use an unsupported format.')
  }
}

export async function renderPage(pdf: LoadedPdf, pageNumber: number): Promise<SlideImage> {
  const page = await pdf.document.getPage(pageNumber)
  const base = page.getViewport({ scale: 1 })
  const pixels = Math.min(3_000_000, Math.max(1, Math.floor(window.devicePixelRatio || 1) * 1_500_000))
  const scale = Math.min(2.5, Math.sqrt(pixels / (base.width * base.height)))
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.floor(viewport.width))
  canvas.height = Math.max(1, Math.floor(viewport.height))
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('Canvas is not available.')
  await page.render({ canvas, canvasContext: context, viewport }).promise
  const src = canvas.toDataURL('image/png')
  page.cleanup()
  canvas.width = 0
  canvas.height = 0
  return { src, width: Math.round(base.width), height: Math.round(base.height) }
}

export function closePdf(pdf: LoadedPdf) { void pdf.loadingTask.destroy() }
