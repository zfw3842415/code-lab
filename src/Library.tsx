import {useState} from 'react'
import {ArrowUpRight,ScrollText,BookOpen,ChevronDown,ChevronRight,Check,Circle,FlaskConical} from 'lucide-react'
import {chapters,tracks,units,byId,type Unit} from './course'
import {Artwork} from './Home'
import {Preview} from './sim/Bench'
import {useProgress} from './store'
import {LessonList,SelectBox} from './components/Common'
import {pad,readerLink} from './site'

function TrackPicker({track,target}:{track:number;target:string}){
 return <SelectBox cls="track-filter" name="筛选学习阶段" value={track} options={['全部阶段',...tracks.map(x=>x.title)]} onChange={i=>{location.hash='/'+target+(i?'/'+i:'')}}/>
}
export function Courses({track}:{track:number}){
 const [opened,open]=useState<number[]>([tracks[Math.max(0,track-1)].start])
 const p=useProgress(),visible=chapters.filter(c=>!track||c.track===track-1)
 const all=visible.every(c=>opened.includes(c.id))
 return <div className="wrap inner">
  <div className="page-title"><div><h1>课程目录</h1><p>按原书顺序学习 25 章，每章包含三个小节、一个交互实验和一组回顾题。</p></div>
  <a className="outline-btn" href="#/read/12"><BookOpen/>原书对读</a></div>
  <div className="line-filters"><TrackPicker track={track} target="course"/><button className="text-btn" onClick={()=>open(all?[]:visible.map(v=>v.id))}>{all?'全部收起':'全部展开'}<ChevronDown size={17}/></button></div>
  {tracks.map((t,i)=>track&&track!==i+1?null:<section className="chapter-group" key={i}>
   <div className="group-heading"><Artwork i={i}/><div><h2>{t.title}</h2><p>{t.lead}</p></div></div>
   <div className="chapter-tree">{chapters.filter(x=>x.track===i).map(c=>{
    const exp=opened.includes(c.id),done=c.units.filter(u=>p.done.includes(u.id)).length
    return <div key={c.id}>
     <button className="chapter-row" aria-expanded={exp} aria-controls={'c'+c.id} onClick={()=>open(exp?opened.filter(n=>n!==c.id):[...opened,c.id])}><b>{pad(c.id)}</b><strong>{c.title}</strong>
     <small>{done?done+' / 3 已学':'第 '+c.start+'–'+c.end+' 页'}</small><ChevronDown size={18}/></button>
     <div id={'c'+c.id} hidden={!exp} className="contents">
      {c.units.map(u=><a href={'#/lesson/'+u.id} key={u.id}><span>{u.id}</span>{u.title}{p.done.includes(u.id)?<Check aria-label="已完成"/>:<Circle aria-label="未完成"/>}</a>)}
      <div className="mini-actions"><a href={'#/lab/'+c.id}><FlaskConical/>实验</a><a href={'#/review/'+c.id}><ScrollText/>本章回顾</a><a href={readerLink(c.start)}><BookOpen/>对读</a></div>
     </div>
    </div>})}
   </div></section>)}
 </div>
}
export function Labs({track}:{track:number}){
 const p=useProgress(),list=chapters.filter(c=>!track||c.track===track-1)
 return <div className="wrap inner"><div className="page-title"><div><h1>实验室</h1><p>选择一个模型，改动参数或直接操作图中的元件，观察下一步。</p></div><TrackPicker track={track} target="labs"/></div>
 <div className="lab-grid">{list.map(c=><a className="exp" key={c.id} href={'#/lab/'+c.id}>
 <Preview n={c.id} part={c.id===12?2:1}/>
 <div><small>第 {c.id} 章 · {c.title}{p.labs.includes(c.id)&&' · 挑战通过'}</small><h3>{c.lab}<ArrowUpRight size={18}/></h3><p>{c.lead}</p></div></a>)}</div></div>
}

export function Practice({track}:{track:number}){
 const p=useProgress()
 const [mode,choose]=useState(0)
 const list=units.filter(u=>(!track||chapters[u.chapter-1].track===track-1)&&(!mode||(mode===1?p.answers[u.id]===undefined:p.answers[u.id]!==undefined&&p.answers[u.id]!==u.right)))
 const tested=units.filter(u=>u.id in p.answers)
 const wrong=tested.filter(u=>p.answers[u.id]!==u.right)
 return <div className="wrap inner"><div className="page-title"><div><h1>随堂练习</h1><p>已答 {tested.length} / 75　答对 {tested.length-wrong.length}　待复习 {wrong.length}</p></div>
 <TrackPicker track={track} target="practice"/></div>
 <div className="line-filters"><div className="tabs">{['全部题目','未作答','错题'].map((v,i)=><button aria-pressed={mode===i} key={v} onClick={()=>choose(i)}>{v}</button>)}</div>
 {list.length>0&&<a className="text-btn" href={'#/quiz/'+list[0].id}>开始作答<ChevronRight size={17}/></a>}</div>
 {!list.length?<Empty title="此范围内暂无题目" desc="选择全部题目，或切换到其他学习阶段。"/>:<div className="quiz-list">{list.map(u=><a href={'#/quiz/'+u.id} key={u.id}>
 <b>{u.id}</b><div><h3>{u.title}</h3><p>{u.question}</p></div><span>{p.answers[u.id]===undefined?'未作答':p.answers[u.id]===u.right?'✓ 正确':'待复习'}</span>
 </a>)}</div>}</div>
}
function Empty({title,desc}:{title:string;desc:string}){return <div className="empty"><BookOpen size={28}/><h2>{title}</h2><p>{desc}</p></div>}
export function Study(){
 const p=useProgress()
 const [tab,choose]=useState(0)
 const ids=[p.recent,p.saved,Object.keys(p.notes),p.done][tab]
 const list=ids.map(id=>byId.get(id)).filter((x):x is Unit=>!!x)
 const names=['最近学习','我的收藏','笔记','已完成']
 return <div className="wrap inner">
 <div className="page-title"><div><h1>我的学习</h1><p>进度和笔记保存在当前浏览器，可在同一浏览器的 CS Labs 书架继续学习。</p></div>
 <a className="primary" href={'#/lesson/'+(p.recent[0]??'1.1')}>{p.recent.length?'继续学习':'开始学习'}<ChevronRight size={20}/></a></div>
 <div className="totals">{[[p.done.length,75,'完成小节'],[p.labs.length,25,'实验挑战'],[units.filter(u=>p.answers[u.id]===u.right).length,75,'答对题目']].map(([v,n,name])=><div key={name}><span>{name}</span><strong>{v}<small> / {n}</small></strong><progress value={v} max={Number(n)} aria-label={String(name)}/></div>)}</div>
 <div className="tabs">{names.map((v,i)=><button aria-pressed={tab===i} key={v} onClick={()=>choose(i)}>{v}</button>)}</div>
 {!list.length?<Empty title={['还没开始学习','还没有收藏','还没有笔记','暂无已完成的小节'][tab]} desc={['打开任意小节后，这里会记住最近的学习位置。','阅读小节时点击书签，在这里快速找到它。','在小节里保存一段笔记，回顾时就能在这里看到。','读完一节后，点击「标记学完」记录进度。'][tab]}/>:
 tab===2?<div className="notes">{list.map(u=><a key={u.id} href={'#/lesson/'+u.id}><strong>{u.id}　{u.title}</strong><p>{p.notes[u.id]}</p></a>)}</div>:<LessonList list={list}/>}
 </div>
}
