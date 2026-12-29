import {useEffect,useState} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,BookOpen,ArrowUpRight} from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import {chapters,tracks,byId,units} from './course'
import {pad} from './site'
import {useProgress} from './store'
import Telegraph from './components/Telegraph'
import {Preview} from './sim/Bench'

export function Artwork({i}:{i:number}){
 return <svg viewBox="0 0 74 60" className={'track-icon t'+i} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
 {i===0?<><path d="M12 18Q0 29 12 41m7 -17q-6 6 0 12M60 18q12 11 0 23m-7 -17q6 6 0 12M26 51l10 -21 10 21m-15 -7h10M36 27v8"/><circle cx="36" cy="24" r="6" fill="var(--icon-fill)"/></>:
 i===1?<><path d="M3 17h20M3 43h20M17 11h14a19 19 0 0 1 0 38H17Z" fill="var(--icon-fill)"/><path d="M56 30h14"/><circle cx="55" cy="30" r="5" fill="var(--paper)"/><circle cx="5" cy="17" r="3" fill="currentColor"/><path d="M8 42h7M8 17h7"/></>:
 i===2?<><path d="M21 17h43v30H21z" fill="var(--icon-fill)"/><path d="M16 41h-5V11h44v2M28 26h9m-4.5 -4.5v9M49 26h8M30 38h24"/><path d="M28 47v6m10 -6v6m10 -6v6m10 -6v6"/></>:
 i===3?<><rect x="18" y="11" width="38" height="38" rx="5" fill="var(--icon-fill)"/><rect x="28" y="21" width="18" height="18" rx="2"/>{[0,90,180,270].map(r=><path key={r} transform={'rotate('+r+' 37 30)'} d="M27 5v6m10 -6v6m10 -6v6"/>)}</>:
 <><rect x="9" y="9" width="55" height="36" rx="4" fill="var(--icon-fill)"/><path d="M25 52h21m-10 0v-7M9 17h55M16 13h.5m5 0h.5M26 24l8 6 -8 6m13 0h10"/></>}
 </svg>
}
function Highlights(){
 const [ref,api]=useEmblaCarousel({loop:true,duration:27,watchDrag:()=>!document.documentElement.classList.contains('reduce')})
 const ids=[12,3,17,23,25]
 const [i,at]=useState(0)
 useEffect(()=>{if(!api)return
  const act=()=>at(api.selectedScrollSnap())
  act();api.on('select',act)
  return()=>{api.off('select',act)}
 },[api])
 const jump=()=>!!matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce')
 return <section className="highlights">
 <div className="section-line"><h2>交互实验</h2><div className="tools"><button className="icon" aria-label="上一个实验" onClick={()=>api?.scrollPrev(jump())}><ChevronLeft/></button><button className="icon" aria-label="下一个实验" onClick={()=>api?.scrollNext(jump())}><ChevronRight/></button></div></div>
 <div className="roller" ref={ref}><div>{ids.map((id,j)=>{
 const c=chapters[id-1]
 return <a href={'#/lab/'+id} key={id} aria-hidden={j!==i} tabIndex={j===i?0:-1} className="featured">
  <Preview n={id} part={j===0?2:1}/>
  <div><small>第 {id} 章 · {c.title}</small><h3>{c.lab}<ArrowUpRight size={21}/></h3><p>{c.lead}</p></div>
 </a>})}</div></div>
 <div className="carousel-foot"><div className="indicators">{ids.map((n,k)=><button aria-label={'显示'+chapters[n-1].lab} key={n} onClick={()=>api?.scrollTo(k,jump())} aria-current={i===k}/>)}</div>
 <a className="text-btn" href="#/labs">全部实验 <ArrowRight size={16}/></a></div>
 </section>
}
export default function Home(){
 const p=useProgress(),recent=byId.get(p.recent[0])
 return <div className="wrap homepage">
 <section className="hero">
  <div className="hero-copy">
   <div className="byline">Charles Petzold <span>著</span></div>
   <h1>编码</h1>
   <h2>隐匿在计算机软硬件背后的语言</h2>
   <p>试试红色电键，短按发点，长按发划。从一盏灯开始，搭出逻辑门、加法器和存储器。</p>
   <div className="actions"><a className="primary" href={'#/lesson/'+(recent?.id??'1.1')}>{recent?'继续学习':'开始学习'}<ArrowRight/></a>
   <a className="outline-btn" href="#/course"><BookOpen/>课程目录</a></div>
   {recent&&<a className="last" href={'#/lesson/'+recent.id}>上次学到　{recent.id}　{recent.title}</a>}
  </div>
  <Telegraph/>
 </section>
 <div className="home-content">
  <section><div className="section-line"><h2>学习路径</h2><span>{chapters.length} 章　{units.length} 小节</span></div>
   <div className="path-list">{tracks.map((t,i)=>{
    const list=units.filter(u=>chapters[u.chapter-1].track===i),done=list.filter(u=>p.done.includes(u.id)).length
    return <a key={i} href={'#/course/'+(i+1)}><Artwork i={i}/>
    <div><small>第 {pad(t.start)} – {pad(t.end)} 章</small><h3>{t.title}</h3></div>
    <p>{t.lead}</p>
    {done>0&&<b>{done}/{list.length}</b>}<ChevronRight size={20}/></a>})}</div>
  </section><Highlights/>
 </div></div>
}
