import type {PDFDocumentProxy,RenderTask} from 'pdfjs-dist/legacy/build/pdf.mjs'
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
      return true
    }finally{page.cleanup()}
  }
  return {ready:draw(),cancel:()=>{cancelled=true;task?.cancel()}}
}
