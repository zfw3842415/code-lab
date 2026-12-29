import {useEffect,useRef,useState,type ReactNode} from 'react'
import {ChevronLeft,ChevronRight,RotateCcw,Maximize,Minimize,Pause,Play,CheckCircle2,Lightbulb,SlidersHorizontal,Undo2} from 'lucide-react'
import {Slider} from '../components/ui/slider'
import {Modal,SelectBox} from '../components/Common'
import {passed,useProgress} from '../store'
import {chapters} from '../course'
import {defs} from './config'
import {scenes} from './scenes'
import {bin,make,type Change,type Control,type State} from './model'
import {toast} from 'sonner'
import {Examples,PixelRow} from './Examples'
import './bench.css'

function Input({c,s,change}:{c:Control;s:State;change:Change}){
 if(c.type==='text')return <label className="adjust"><b>{c.name}</b><input value={s.text} className="entry" maxLength={c.max} onChange={e=>change({text:e.target.value})} spellCheck="false"/></label>
 if(c.type==='action')return <button className="sub-button" onClick={()=>change(c.patch(s))}>{c.name}</button>
 const v=s[c.key],update=(k:number)=>change({[c.key]:k})
 if(c.type==='choose')return <div className="adjust"><b>{c.name}</b><SelectBox value={v} options={c.list!} onChange={update} name={c.name}/></div>
 if(c.type==='bits')return <div className="adjust full"><b>{c.name}<output>{v&((1<<c.max)-1)}</output></b>
 <div className="binary" role="group" aria-label={c.name}>{[...bin(v,c.max)].map((n,i)=><button key={i} aria-label={c.name+' · 第 '+(c.max-i-1)+' 位'} aria-pressed={n==='1'} onClick={()=>update(v^(1<<(c.max-1-i)))}>{n}</button>)}</div></div>
 return <div className="adjust"><b>{c.name}<output>{v}{c.suffix}</output></b><Slider min={c.min} max={c.max} step={c.step??1} value={[v]} aria-label={c.name} onValueChange={a=>update(a[0])}/></div>
}
export function Preview({n,part=1}:{n:number;part?:number}){
 const s=make(defs[n-1],part),start=scenes[n-1](s,0,()=>{}),sc=scenes[n-1](s,Math.floor(start.steps/2),()=>{})
 return <div className="preview" inert aria-hidden="true"><svg className="scheme" viewBox="0 0 480 220">{sc.art}</svg></div>
}
function Big({children,active,close,name}:{active:boolean;children:ReactNode;close:()=>void;name:string}){
 return active?<Modal title={name} close={close} cls="focus-frame">{children}</Modal>:<>{children}</>
}
export function Bench({n,part=0,standalone=false}:{n:number;part?:number;standalone?:boolean}){
 const chapter=chapters[n-1],def=defs[n-1],scene=scenes[n-1],p=useProgress()
 const [preset,select]=useState(part)
 const [s,write]=useState(()=>make(def,preset)),[f,seek]=useState(0),[auto,play]=useState(false),[big,expand]=useState(false)
 const [rate,speed]=useState(1),[feedback,mark]=useState(''),[hint,hints]=useState(false)
 const [history,remember]=useState<State[]>([])
 const area=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null)
 const change:Change=patch=>{
  const newState={...s,...patch}
  if(n===2)newState.a&=(1<<newState.b)-1
  if(n===10&&newState.mode!==2)newState.c=0
  if(n===22&&patch.b!=null){const v=s.data[patch.b];newState.c=v===-1?0:v===-2?7:v-1}
  remember(list=>[...list.slice(-19),s]);write(newState);mark('');play(false)
  if(n===25&&patch.data){const row=patch.data.findIndex((v,i)=>v!==s.data[i]); if(row>=0&&patch.data.filter((v,i)=>v!==s.data[i]).length===1)seek(row)}else seek(0)
 }
 function reset(i:number){play(false);write(make(def,i));seek(0);select(i);mark('');hints(false);remember([])}
 const sc=scene(s,f,change),last=sc.steps-1,end=f>=last,err=!!sc.error
 function start(){if(!auto&&end)seek(0);play(!auto)}
 function go(step:number){play(false);seek(Math.max(0,Math.min(last,step)))}
 function exit(){play(false);expand(false);requestAnimationFrame(()=>toggle.current?.focus({preventScroll:true}))}
 useEffect(()=>{
   if(!auto)return
   if(end||err){play(false);return}
   const handle=setTimeout(()=>seek(t=>Math.min(last,t+1)),Math.max(50,(sc.duration??1450)/rate))
   return ()=>clearTimeout(handle)
 },[auto,f,rate,last,end,err,sc.duration])
 useEffect(()=>{
   const pause=()=>{if(document.hidden)play(false)}
   window.addEventListener('pagehide',pause);document.addEventListener('visibilitychange',pause)
   const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)play(false)})
   if(area.current)io.observe(area.current)
   return()=>{window.removeEventListener('pagehide',pause);document.removeEventListener('visibilitychange',pause);io.disconnect()}
 },[big])
 function check(){
  const ok=def.pass(s)&&!sc.error
  if(ok){passed(n);mark('挑战通过');toast.success('挑战通过 · '+chapter.lab)}
  else mark('还差一点，请对照目标调整输入。')
 }
 return <Big active={big} close={exit} name={chapter.lab}>
 <div ref={area} className={'bench'+(big?' enlarged':'')+(standalone?' single':'')} onKeyDown={e=>{
   if((e.target as HTMLElement).closest('input,textarea,button,[role=slider],[role=button],[role=option],[role=combobox]'))return
   if(e.key===' '){e.preventDefault();if(last&&!err)start()}
   if(e.key==='ArrowRight')go(f+1)
   if(e.key==='ArrowLeft')go(f-1)
 }}>
  <header className="bench-head">
   <h3>{chapter.lab}</h3>
   <div className="tools">
    <SelectBox value={preset} name="实验预设" options={def.presets.map(a=>a[0])} onChange={reset} cls="preset"/>
    <button className="icon" onClick={()=>reset(preset)} aria-label="重置实验" title="重置实验"><RotateCcw/></button>
    <button ref={toggle} className="icon" aria-label={big?'退出全屏':'全屏实验'} title={big?'退出全屏':'全屏实验'} onClick={()=>{if(big)exit();else{play(false);expand(true)}}}>{big?<Minimize/>:<Maximize/>}</button>
   </div>
  </header>
  <div className="work-grid">
   <div className="board">
    <div className="artboard" tabIndex={0} role="group" aria-label={chapter.lab+'，空格播放，左右方向键切换步骤'}>
      {err?<div role="alert" className="invalid">{sc.error}</div>:<svg className="scheme" viewBox="0 0 480 220" aria-label={sc.title} role="group">{sc.art}</svg>}
    </div>
    <div className="meters">{sc.stats.map(([k,v])=><div key={k}><span>{k}</span><b>{err?'—':v}</b></div>)}</div>
    <div className="play-bar">
      <button className="icon" aria-label="上一步" disabled={!f||err} onClick={()=>go(f-1)}><ChevronLeft/></button>
      <button className="round" aria-label={auto?'暂停':end?'重播':'播放'} disabled={!last||err} onClick={start}>{auto?<Pause/>:end?<RotateCcw/>:<Play/>}</button>
      <button className="icon" aria-label="下一步" disabled={end||err} onClick={()=>go(f+1)}><ChevronRight/></button>
      <Slider min={0} max={Math.max(1,last)} step={1} aria-label="实验进度" value={[f]} disabled={!last||err} onValueChange={v=>go(v[0])}/>
      <output>{f+1} / {last+1}</output>
      <SelectBox name="播放速度" cls="speed" options={['0.5×','1×','1.5×','2×']} value={[.5,1,1.5,2].indexOf(rate)} onChange={v=>speed([.5,1,1.5,2][v])}/>
    </div>
    <div className="guide" aria-live={auto?'off':'polite'}><strong>{err?'等待有效输入':sc.title}</strong><p>{err?sc.error:sc.description}</p></div>
   </div>
   <aside className="parameters" aria-label="调节实验">
    <h4><SlidersHorizontal size={17}/>实验参数<button disabled={!history.length} onClick={()=>{go(n===25?f:0);write(history.at(-1)!);remember(history.slice(0,-1));mark('')}} aria-label="撤销上次调整" title="撤销上次调整"><Undo2 size={17}/></button></h4>
    <div className="controls">
     {n===25&&<PixelRow s={s} f={f} seek={go} change={change}/>}
     {def.controls(s).filter(c=>n!==10||c.type!=='choose'||c.key!=='c'||s.mode===2).map((c,i)=><Input key={i+c.name} c={c} s={s} change={change}/>)}
     <Examples n={n} s={s} change={change}/>
    </div>
    <div className="task"><b>{p.labs.includes(n)?<><CheckCircle2 size={17}/>已通过挑战</>:'动手挑战'}</b><p>{def.task}</p>
     <div><button className="sub-button" onClick={check}>检查结果</button><button className="text-btn" onClick={()=>hints(!hint)} aria-expanded={hint}><Lightbulb size={16}/>{hint?'收起':'提示'}</button></div>
     {hint&&<p className="tip">{def.hint}</p>}<span role="status">{feedback}</span>
    </div>
   </aside>
  </div>
 </div></Big>
}
