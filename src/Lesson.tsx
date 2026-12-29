import {useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,ChevronLeft,ChevronRight,FlaskConical,Check,Bookmark,NotebookPen,ArrowUpRight,ScrollText,RotateCcw,Link2} from 'lucide-react'
import {chapters,type Chapter,type Unit,units} from './course'
import {readerLink} from './site'
import {useProgress,answer,toggle,note} from './store'
import {Bench} from './sim/Bench'
import {ChapterMenu,LessonList,Modal} from './components/Common'
import {toast} from 'sonner'

export function Quiz({u}:{u:Unit}){
 const p=useProgress(),value=p.answers[u.id],solved=value!=null,right=u.right===value
 return <section className="question">
  <div className="small-heading"><span>{u.id}　随堂练习</span>{solved&&<button className="text-btn" onClick={()=>answer(u.id,-1)}><RotateCcw size={15}/>重做</button>}</div>
  <h3>{u.question}</h3>
  <div role="group" aria-label={u.question}>{u.answers.map((ans,i)=>{
    const ok=solved&&u.right===i,wrong=solved&&!right&&value===i
    return <button key={i} className={'ans'+(ok?' ok':wrong?' wrong':'')} aria-pressed={value===i} disabled={solved} onClick={()=>answer(u.id,i)}>
     <span>{'ABC'[i]}</span><span>{ans}</span>{ok?<b>✓ 正确</b>:wrong?<b>你的选择</b>:null}
    </button>})}</div>
  {solved&&<div className="feedback" role="status"><b>{right?'答对了':'正确答案为 '+'ABC'[u.right]}</b><p>{u.why}</p></div>}
 </section>
}
function EndLinks({idx,quiz=false}:{idx:number;quiz?:boolean}){
 const prefix=quiz?'#/quiz/':'#/lesson/'
 const prev=units[idx-1],next=units[idx+1]
 return <nav className="pager" aria-label="前后导航">
  {prev?<a href={prefix+prev.id}><ChevronLeft/><div><small>{quiz?'上一题':'上一节'}</small>{prev.title}</div></a>:<a href={quiz?'#/practice':'#/course'}><ChevronLeft/>{quiz?'全部练习':'课程目录'}</a>}
  {next?<a href={prefix+next.id}><div><small>{quiz?'下一题':'下一节'}</small>{next.title}</div><ChevronRight/></a>:<a href="#/me">查看学习记录<ChevronRight/></a>}
 </nav>
}
function Notes({u,close}:{u:Unit;close:()=>void}){
 const p=useProgress()
 const [text,write]=useState(p.notes[u.id]??'')
 return <Modal title="小节笔记" info={u.id+'　'+u.title} close={close}><textarea className="entry" aria-label="笔记内容" rows={7} value={text} maxLength={5000} onChange={e=>write(e.target.value)} placeholder="记下一个问题、一个算式，或刚才观察到的变化。"/>
 <div className="line-filters"><span className="quiet">{text.length} / 5000</span><button className="primary" onClick={()=>{note(u.id,text);close()}} disabled={!text.trim()&&!p.notes[u.id]}>{text.trim()?'保存笔记':'移除笔记'}</button></div></Modal>
}
export function Lesson({u,quiz=false}:{u:Unit;quiz?:boolean}){
 const [notes,show]=useState(false),p=useProgress()
 const c=chapters[u.chapter-1],saved=p.saved.includes(u.id),done=p.done.includes(u.id)
 const idx=units.indexOf(u)
 if(quiz)return <div className="wrap inner narrow">
  <a className="text-btn" href="#/practice"><ArrowLeft size={17}/>全部练习</a>
  <h1>{u.title}</h1><Quiz u={u}/>
  <a className="text-btn" href={'#/lesson/'+u.id}><BookOpen size={16}/>回到本节讲解</a>
  <EndLinks idx={idx} quiz/></div>
 return <div className="wrap desk lesson">
  <div className="local-nav">
    <a className="icon" title="目录" aria-label="返回课程目录" href={'#/course/'+(c.track+1)}><ArrowLeft/></a>
    <ChapterMenu n={c.id}/>
    <div className="tools">
      <a className="icon" title="打开对应原书页" aria-label="打开对应原书页" href={readerLink(u.page)}><BookOpen/></a>
      <button className="icon" title="笔记" aria-label="笔记" aria-pressed={!!p.notes[u.id]} onClick={()=>show(true)}><NotebookPen/></button>
      <button className="icon" aria-label={saved?'取消收藏':'收藏本节'} title={saved?'取消收藏':'收藏本节'} aria-pressed={saved} onClick={()=>toggle('saved',u.id)}><Bookmark fill={saved?'currentColor':'none'}/></button>
    </div>
  </div>
  <div className="unit-intro">
   <h1><span>{u.id}</span>{u.title}</h1><p>{u.hook}</p>
  </div>
  <Bench n={c.id} part={u.part-1}/>
  <div className="reading-layout">
   <article className="copy">
    <h2>原理讲解</h2>
    <p>{u.body}</p><p>{u.detail}</p>
    <div className="example"><h3>算一算，试一试</h3><p>{u.example}</p></div>
    <div className="text-row"><a href={readerLink(u.page)} className="text-btn"><BookOpen size={17}/>原书第 {u.page}–{u.end} 页</a>
    <a className="text-btn" href={'#/lab/'+c.id}><FlaskConical size={17}/>单独打开实验</a></div>
    <Quiz u={u}/>
    {p.notes[u.id]&&<button className="my-note" onClick={()=>show(true)}><b>我的笔记 · 编辑</b><p>{p.notes[u.id]}</p></button>}
    <div className="text-row">
    <button className={done?'outline-btn':'primary'} onClick={()=>toggle('done',u.id)} aria-pressed={done}><Check/>{done?'已学完':'标记学完'}</button>
    <a className="text-btn" href={'#/review/'+c.id}>本章回顾 <ArrowRight size={17}/></a></div>
   </article>
   <aside className="related">
    <h3>本章小节</h3>
    {c.units.map(v=><a key={v.id} href={'#/lesson/'+v.id} aria-current={v.id===u.id?'page':undefined}><span>{v.id}</span>{v.title}{p.done.includes(v.id)&&<Check size={15}/>}</a>)}
    <h3>相关概念</h3><div>{u.tags.map(t=><span key={t}>{t}</span>)}</div>
    <button className="text-btn" onClick={async()=>{try{await navigator.clipboard.writeText('https://zfw3842415.github.io/code-lab/#/lesson/'+u.id);toast.success('已复制本节链接')}catch{toast('当前浏览器无法复制，请从地址栏复制链接')}}}><Link2 size={16}/>复制本节链接</button>
   </aside>
  </div>
  <EndLinks idx={idx}/>
  {notes&&<Notes u={u} close={()=>show(false)}/>}
 </div>
}
export function Lab({c}:{c:Chapter}){
 return <div className="wrap desk">
  <div className="local-nav"><a href="#/labs" className="icon" aria-label="返回实验室"><ArrowLeft/></a><ChapterMenu n={c.id} lab/></div>
  <Bench n={c.id} standalone/>
  <div className="lab-after"><div className="section-line"><h2>关联讲解</h2><a className="text-btn" href={'#/review/'+c.id}>本章回顾<ScrollText size={17}/></a></div><LessonList list={c.units}/></div>
  <nav className="pager">{c.id>1?<a href={'#/lab/'+(c.id-1)}><ChevronLeft/>上一个实验</a>:<a href="#/labs">全部实验</a>}
  {c.id<25?<a href={'#/lab/'+(c.id+1)}>下一个实验<ChevronRight/></a>:<a href="#/me">我的学习<ChevronRight/></a>}</nav>
 </div>
}
export function Review({c}:{c:Chapter}){
 const p=useProgress()
 return <div className="wrap inner narrow"><a className="text-btn" href={'#/course/'+(c.track+1)}><ArrowLeft size={17}/>课程目录</a>
 <h1>第 {c.id} 章　{c.title}</h1><p className="lede">{c.lead}</p>
 <div className="recap">{c.units.map(u=><a key={u.id} href={'#/lesson/'+u.id}><h3>{u.id}　{u.title}<ArrowUpRight size={17}/></h3><p>{u.example}</p></a>)}</div>
 <a className="sub-button" href={'#/lab/'+c.id}><FlaskConical size={17}/>{c.lab}</a>
 <div className="section-line"><h2>本章回顾</h2><span>答对 {c.units.filter(u=>p.answers[u.id]===u.right).length} / 3</span></div>
 {c.units.map(u=><Quiz u={u} key={u.id}/>)}
 <div className="text-row"><a className="outline-btn" href={'#/lesson/'+c.id+'.1'}>重新阅读</a><a className="primary" href={c.id<25?'#/lesson/'+(c.id+1)+'.1':'#/me'}>{c.id<25?'下一章':'我的学习'}<ArrowRight/></a></div></div>
}
