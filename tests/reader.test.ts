import assert from 'node:assert/strict'
import {test} from 'node:test'
import {resolve} from 'node:path'
import {build} from 'vite'
import {getDocument, AnnotationMode} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {hasInk} from '../src/reader/paint'
import {Volume} from '../src/reader/volume'

// A synthetic 64 x 48 rectangle in a CCITT Group 4 image mask, like a
// monochrome scanned page. It contains no text or data from a book.
function scan(){
  const bits=Buffer.from('26a0786ffffffc82e37fffffffffffffffffffffff8ffffff0010010','hex').toString('latin1')
  const draw='q 64 0 0 48 0 0 cm /Scan Do Q'
  const objects=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 64 48] /Resources << /XObject << /Scan 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream',
    '<< /Type /XObject /Subtype /Image /Width 64 /Height 48 /ImageMask true /BitsPerComponent 1 /Filter /CCITTFaxDecode /DecodeParms << /K -1 /Columns 64 /Rows 48 >> /Length '+bits.length+' >>\nstream\n'+bits+'\nendstream',
  ]
  let pdf='%PDF-1.4\n'
  const refs=['0000000000 65535 f ']
  for(const item of objects){
    refs.push(String(pdf.length).padStart(10,'0')+' 00000 n ')
    pdf+=refs.length-1+' 0 obj\n'+item+'\nendobj\n'
  }
  const offset=pdf.length
  pdf+='xref\n0 '+refs.length+'\n'+refs.join('\n')+'\ntrailer\n<< /Root 1 0 R /Size '+refs.length+' >>\nstartxref\n'+offset+'\n%%EOF'
  return new Uint8Array(Buffer.from(pdf,'latin1'))
}

test('内嵌解码资源能还原 CCITT 黑白扫描图，检测到全白但保留极少量笔画',async()=>{
  // Use Vite's actual ?url&inline transformation, not a filesystem fallback.
  const buildResult=await build({configFile:false,logLevel:'error',build:{
    write:false,lib:{entry:resolve('src/reader/assets.ts'),formats:['es']},
  }})
  const bundle=Array.isArray(buildResult)?buildResult[0]:buildResult
  assert('output' in bundle)
  const chunk=bundle.output[0]
  assert.equal(chunk.type,'chunk')
  const {InlineAssets}=await import('data:text/javascript;base64,'+Buffer.from(chunk.code).toString('base64'))
  const task=getDocument({data:scan(),useWorkerFetch:false,useWasm:true,BinaryDataFactory:InlineAssets,
    stopAtErrors:true,isImageDecoderSupported:false})
  try{
    const pdf=await task.promise
    const page=await pdf.getPage(1)
    const factory=pdf.canvasFactory as {create(w:number,h:number):{canvas:HTMLCanvasElement}}
    const {canvas}=factory.create(64,48)
    const preview=factory.create(128,128).canvas
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle='white'
    ctx.fillRect(0,0,64,48)
    assert.equal(hasInk(canvas,preview),false)
    await page.render({canvas,viewport:page.getViewport({scale:1}),annotationMode:AnnotationMode.DISABLE}).promise
    assert.equal(hasInk(canvas,preview),true)
    const pixels=ctx.getImageData(0,0,64,48).data
    const tone=(x:number,y:number)=>pixels[4*(y*64+x)]
    assert.notEqual(tone(0,0),tone(32,24))
    assert.equal(tone(32,24),tone(16,12))
    assert.equal(tone(0,0),tone(48,36))
    canvas.width=1200
    canvas.height=1500
    ctx.fillStyle='white'
    ctx.fillRect(0,0,1200,1500)
    ctx.fillStyle='black'
    ctx.fillRect(1199,1499,1,1)
    assert.equal(hasInk(canvas,preview),true)
  }finally{await task.destroy()}
})

test('重试使用原来选择的本机文件，替换解码进程并支持个人版',async()=>{
  const pdf=new TextEncoder().encode('%PDF-1.4')
  const embedded=Buffer.from(pdf).toString('base64')
  for(const origin of ['file','embedded']){
    let opened=0,closed=0
    const volume=new Volume(bytes=>{
      assert.deepEqual(bytes,pdf)
      return {ready:Promise.resolve({numPages:438,id:++opened}),dispose(){closed++}}
    },()=>origin==='embedded'?embedded:null)
    await volume.attach(origin==='file'?{name:'scan.pdf',size:pdf.length,arrayBuffer:async()=>pdf.buffer}:undefined)
    assert.equal(volume.snapshot().pdf?.id,1)
    await volume.reopen()
    assert.equal(volume.snapshot().origin,origin)
    assert.equal(volume.snapshot().pdf?.id,2)
    assert.equal(closed,1)
    volume.detach()
    assert.equal(closed,2)
  }
})
