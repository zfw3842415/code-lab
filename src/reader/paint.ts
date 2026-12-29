import type {PDFDocumentProxy,RenderTask} from 'pdfjs-dist/legacy/build/pdf.mjs'

// PDF.js can finish a render after skipping an undecodable image mask. Check
// the output, not just task.promise. Usually a tiny preview is enough. Only
// inspect full-resolution strips if a faint or sparse page looks empty.
export function hasInk(canvas:HTMLCanvasElement,preview=document.createElement('canvas')){
  preview.width=128
  preview.height=128
  const thumb=preview.getContext('2d')
  if(!thumb)throw new Error('无法检查页面')
  thumb.drawImage(canvas,0,0,preview.width,preview.height)
  const visible=({data}:ImageData)=>{
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]&&(data[i]<255||data[i+1]<255||data[i+2]<255))return true
    }
    return false
  }
  if(visible(thumb.getImageData(0,0,preview.width,preview.height)))return true
  const source=canvas.getContext('2d')
  if(!source)throw new Error('无法检查页面')
  for(let y=0;y<canvas.height;y+=256){
    if(visible(source.getImageData(0,y,canvas.width,Math.min(256,canvas.height-y))))return true
  }
  return false
}

export function paintPage(pdf:PDFDocumentProxy,n:number,canvas:HTMLCanvasElement){
  let cancelled=false
  let task:RenderTask|undefined
  const draw=async()=>{
    const {AnnotationMode}=await import('pdfjs-dist/legacy/build/pdf.mjs')
    if(cancelled)return
    const page=await pdf.getPage(n)
    try{
      if(cancelled)return
      const unscaled=page.getViewport({scale:1})
      const scale=Math.min(2000/unscaled.width,3150/unscaled.height)
      const viewport=page.getViewport({scale})
      canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
      task=page.render({canvas,viewport,annotationMode:AnnotationMode.DISABLE})
      await task.promise
      if(cancelled)return
      return hasInk(canvas)?'ready' as const:'empty' as const
    }finally{page.cleanup()}
  }
  return {ready:draw(),cancel:()=>{cancelled=true;task?.cancel()}}
}
