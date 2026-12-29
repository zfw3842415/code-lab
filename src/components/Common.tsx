import {useMemo,useState,type ReactNode} from 'react'
import {Check,ChevronDown} from 'lucide-react'
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from './ui/select'
import {DropdownMenu as Root,DropdownMenuTrigger as Trigger,DropdownMenuContent as Menu,DropdownMenuItem as Item,DropdownMenuLabel as Label} from './ui/dropdown-menu'
import {Dialog,DialogContent,DialogTitle,DialogDescription} from './ui/dialog'
import {chapters,tracks,filterUnits,type Unit} from '../course'
import {pad} from '../site'
import {useProgress} from '../store'
export function SelectBox({value,options,onChange,name,cls=''}:{value:number;options:string[];onChange:(v:number)=>void;name:string;cls?:string}){
 return <Select value={String(value)} onValueChange={s=>onChange(Number(s))}>
  <SelectTrigger className={'picker '+cls} aria-label={name}><SelectValue/></SelectTrigger>
  <SelectContent position="popper" sideOffset={5} collisionPadding={10} className="picker-list">{options.map((s,i)=><SelectItem key={i} value={String(i)}>{s}</SelectItem>)}</SelectContent>
 </Select>
}
export function Modal({title,close,children,info='',cls=''}:{title:string;close:()=>void;children:ReactNode;info?:string;cls?:string}){
 return <Dialog open onOpenChange={b=>{if(!b)close()}}><DialogContent className={'dialog-frame '+cls}>
 <DialogTitle>{title}</DialogTitle><DialogDescription className={info?'modal-hint':'sr-only'}>{info||title}</DialogDescription>{children}</DialogContent></Dialog>
}
// Keep the active chapter in view even when the list is taller than the screen.
function revealChapter(link:HTMLAnchorElement|null){
 if(!link)return
 const ticket=requestAnimationFrame(()=>{
  const menu=link.closest<HTMLElement>('[role="menu"]')
  if(!menu||!link.isConnected)return
  const active=document.activeElement
  if(active===menu.querySelector('[role="menuitem"]')&&active?.matches(':focus-visible'))link.focus({preventScroll:true})
  const row=link.getBoundingClientRect(),bounds=menu.getBoundingClientRect()
  if(row.bottom>bounds.bottom-12||row.top<bounds.top+12){
   menu.scrollTop+=row.top-bounds.top-(bounds.height-row.height)/2
  }
 })
 return ()=>cancelAnimationFrame(ticket)
}
export function ChapterMenu({n,lab=false}:{n:number;lab?:boolean}){
 return <Root modal={false}><Trigger className="chapter-select" aria-label="切换章节" title={chapters[n-1].title}><span><b>第 {n} 章</b> <em>{chapters[n-1].title}</em></span><ChevronDown size={17}/></Trigger>
 <Menu className="fly chapters-popup" align="start" sideOffset={7} collisionPadding={12} aria-label="选择章节">
 {tracks.map((t,i)=><div key={t.title}><Label>{t.title}</Label>{chapters.filter(c=>c.track===i).map(c=><Item key={c.id} asChild><a ref={c.id===n?revealChapter:undefined} href={lab?'#/lab/'+c.id:'#/lesson/'+c.id+'.1'} aria-current={c.id===n?'true':undefined}>
 <small>{pad(c.id)}</small>{c.title}{n===c.id&&<Check/>}</a></Item>)}</div>)}</Menu></Root>
}
export function LessonList({list,close,quiz=false}:{list:Unit[];close?:()=>void;quiz?:boolean}){
 const p=useProgress()
 return <div className="result-list">{list.map(u=><a key={u.id} onClick={close} href={'#/'+(quiz?'quiz/':'lesson/')+u.id}>
 <b>{u.id}</b><div><strong>{u.title}</strong><small>{quiz?u.question:chapters[u.chapter-1].title+' · 第 '+u.page+' 页'}</small></div>{p.done.includes(u.id)&&<Check size={18} aria-label="已学完"/>}</a>)}</div>
}
export function SearchDialog({close}:{close:()=>void}){
 const [q,search]=useState('')
 const list=useMemo(()=>q.trim()?filterUnits(q):[],[q])
 return <Modal title="搜索课程" close={close} cls="search-frame">
  <input autoFocus className="entry" type="search" aria-label="搜索课程" value={q} placeholder="输入小节号、主题或术语" onChange={e=>search(e.target.value)} onKeyDown={e=>{if(!e.nativeEvent.isComposing&&e.key==='Enter'&&list.length){location.hash='/lesson/'+list[0].id;close()}}}/>
  {q.trim()?<div className="search-scroll"><p role="status" className="quiet">{list.length?'找到 '+list.length+' 个小节':'没有匹配项，试试「加法器」或「ASCII」。'}</p><LessonList list={list} close={close}/></div>:
  <div className="suggest"><p className="quiet">试试这些主题</p>{['莫尔斯码','盲文','逻辑门','补码','8080','浮点数','UTF-8'].map(s=><button className="sub-button" key={s} onClick={()=>search(s)}>{s}</button>)}</div>}
 </Modal>
}
