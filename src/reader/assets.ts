import fax from 'pdfjs-dist/wasm/jbig2.wasm?url&inline'
import jpeg from 'pdfjs-dist/wasm/openjpeg.wasm?url&inline'
import gb from 'pdfjs-dist/cmaps/UniGB-UCS2-H.bcmap?url&inline'
import gbk from 'pdfjs-dist/cmaps/GBK-EUC-H.bcmap?url&inline'
import gbUnicode from 'pdfjs-dist/cmaps/Adobe-GB1-UCS2.bcmap?url&inline'
import { decodePayload } from './volume'

// Keep both HTTPS and file:// readers self-contained. PDF.js also uses its
// JBIG2 module for the CCITT Group 4 scans in the body of the book.
const assets = new Map([
  ['wasmUrl/jbig2.wasm', fax],
  ['wasmUrl/openjpeg.wasm', jpeg],
  ['cMapUrl/UniGB-UCS2-H.bcmap', gb],
  ['cMapUrl/GBK-EUC-H.bcmap', gbk],
  ['cMapUrl/Adobe-GB1-UCS2.bcmap', gbUnicode],
])

export class InlineAssets {
  async fetch({ kind, filename }: { kind: string; filename: string }) {
    const url = assets.get(kind + '/' + filename)
    if (!url?.startsWith('data:')) throw new Error('此版本的 PDF 需要额外的解码资源。')
    return decodePayload(url.slice(url.indexOf(',') + 1))
  }
}
