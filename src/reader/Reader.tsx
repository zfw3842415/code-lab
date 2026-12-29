import {useRef,useEffect,useState,useSyncExternalStore} from 'react'
import {ArrowLeft,BookOpen,FileUp,ChevronLeft,ChevronRight,ZoomIn,ZoomOut,Unplug} from 'lucide-react'
import {volume} from './localPdf'
import {paintPage} from './paint'
import {chapters,unitAt} from '../course'
import {book} from '../site'
import {SelectBox} from '../components/Common'
export function Reader({page}:{page:number}){
 const snap=useSyncExternalStore(volume.subscribe,volume.snapshot)
 const ref=useRef<HTMLCanvasElement>(null),file=useRef<HTMLInputElement>(null)
 const [failed,fail]=useState(false),[ready,done]=useState(false),[zoom,set]=useState(1)
 const u=unitAt(page-book.offset),pages=[1,4,12,...chapters.map(c=>c.start+book.offset),438]
 useEffect(volume.mount,[])
 useEffect(()=>{
  const cv=ref.current
  if(!snap.pdf||!cv)return
  let current=true
  done(false);fail(false)
  const job=paintPage(snap.pdf,page,cv)
  job.ready.then(()=>{if(current)done(true)}).catch(()=>{if(current)fail(true)})
  return()=>{current=false;job.cancel()}
 },[snap.pdf,page])
 const go=(v:number)=>{if(Number.isInteger(v)&&v>0&&v<=book.count)location.hash='/read/'+v}
 return <div className="wrap reader inner">
 <div className="line-filters"><a className="text-btn" href={u?'#/lesson/'+u.id:'#/course'}><ArrowLeft size={18}/>{u?'回到 '+u.id:'课程目录'}</a>
 {snap.pdf&&<button className="text-btn" onClick={volume.detach}><Unplug size={17}/>关闭原书</button>}</div>
 <h1>原书对读</h1>
 <div className="book-options">
  <SelectBox value={pages.filter(n=>n<=page).length-1} options={['封面','前言','目录',...chapters.map(c=>c.id+'　'+c.title),'封底']} onChange={i=>go(pages[i])} name="原书章节"/>
  <div className="tools">
  <button className="icon" aria-label="上一页" disabled={page===1} onClick={()=>go(page-1)}><ChevronLeft/></button>
  <form onSubmit={e=>{e.preventDefault();go(Number(new FormData(e.currentTarget).get('page')))}}><input key={page} name="page" type="number" min={1} max={book.count} required defaultValue={page} aria-label="PDF 页码"/> / {book.count}</form>
  <button className="icon" aria-label="下一页" disabled={page===438} onClick={()=>go(page+1)}><ChevronRight/></button>
  {snap.pdf&&<><button className="icon" aria-label="缩小" disabled={zoom===1} onClick={()=>set(zoom-.25)}><ZoomOut/></button><button className="icon" aria-label="放大" disabled={zoom===3} onClick={()=>set(zoom+.25)}><ZoomIn/></button></>}
  </div>
 </div>
 <p className="quiet">{u?'原书第 '+(page-book.offset)+' 页 · '+u.title:'PDF 第 '+page+' 页'}</p>
 <input type="file" accept="application/pdf,.pdf" hidden ref={file} onChange={e=>{const v=e.target.files?.[0];if(v)void volume.attach(v);e.target.value=''}}/>
 {snap.error&&<p className="error" role="alert">{snap.error}</p>}
 {snap.pdf?<div className="paper-view">
  {failed?<p role="alert">当前页无法显示，请翻页或重新选择文件。</p>:!ready?<p role="status">正在绘制这一页…</p>:null}
  <canvas ref={ref} aria-label={'本地原书第 '+page+' 页'} style={{width:zoom*100+'%',visibility:ready?'visible':'hidden'}}/>
 </div>:
 <div className="book-empty"><BookOpen size={38}/><h2>在本机打开原书</h2><p>《{book.title}》<br/>电子工业出版社，2012 年中文第 1 版，PDF 共 438 页。</p>
  {snap.opening?<button className="outline-btn" onClick={volume.cancel}>正在打开 · 取消</button>:<button className="primary" onClick={()=>file.current?.click()}><FileUp/>选择本机 PDF</button>}
  <small>文件仅在本机解码，刷新后需重新选择。可直接使用课程中的全部实验和讲解。</small>
 </div>}
 {snap.pdf&&<div className="line-filters"><button className="text-btn" disabled={page===1} onClick={()=>go(page-1)}>上一页</button><button className="text-btn" disabled={page===438} onClick={()=>go(page+1)}>下一页</button></div>}
 </div>
}
