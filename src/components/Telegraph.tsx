import {useEffect,useState,useRef} from 'react'
import {Pause,Play,RotateCcw} from 'lucide-react'
import {pulses,lookup} from '../sim/model'
import './telegraph.css'

function Screw({x,y,angle=25}:{x:number;y:number;angle?:number}){
 return <g transform={'translate('+x+' '+y+') scale(1 .72)'}>
  <circle cy={2} r="6" fill="#063c36" opacity=".6"/>
  <circle r="5.5" fill="url(#brass)" stroke="#775123" strokeWidth=".7"/>
  <path d="M-4 0h8" transform={'rotate('+angle+')'} stroke="#714429" strokeWidth="1.6"/>
 </g>
}
function Post({x,y}:{x:number;y:number}){
 return <g transform={'translate('+x+' '+y+')'}>
 <ellipse rx="14" ry="8" cy="4" fill="#103834" opacity=".5"/>
 <path d="M-12 -16v17a12 6 0 0 0 24 0v-17" fill="url(#brass)"/>
 <ellipse rx="12" ry="6" cy="-16" fill="#ffe3a0" stroke="#a16922"/>
 <path d="M-11 -13a12 6 0 0 0 22 0M-11 -8a12 6 0 0 0 22 0" fill="none" stroke="#a96f2c" opacity=".7"/>
 <Screw x={0} y={-17} angle={-27}/></g>
}
function Base({x,y,w,h,light=false}:{x:number;y:number;w:number;h:number;light?:boolean}){
 const mat='matrix(.93 .30 -.69 .54 '+x+' '+y+')'
 return <g>
  <rect transform={'translate(-3 36) '+mat} width={w} height={h} rx={19} fill="#163b34" filter="url(#cast)" opacity=".4"/>
  {Array.from({length:13},(_,i)=><rect key={i} transform={'translate(0 '+(27-2*i)+') '+mat} width={w} height={h} rx={18} fill={light?'url(#ivory)':'url(#green-edge)'}/>)}
  <g transform={mat}>
   <rect width={w} height={h} rx="18" fill={light?'url(#porcelain)':'url(#green-top)'} stroke={light?'#fffcee':'#81c6ad'} strokeWidth="1.4"/>
   <rect x="6" y="6" width={w-12} height={h-12} rx="13" fill="none" stroke={light?'#9e977e':'#b7ecda'} strokeWidth=".9" opacity=".62"/>
  </g>
 </g>
}
function Lamp({on}:{on:boolean}){
 return <g className={'glass-light'+(on?' on':'')} transform="translate(478 159)">
   <ellipse cy="29" rx="67" ry="36" fill="#775424" opacity=".26" filter="url(#cast)"/>
   <path d="M-61 16v12a61 30 0 0 0 122 0v-12" fill="url(#ivory)"/>
   <ellipse cy="16" rx="61" ry="31" fill="url(#porcelain)" stroke="#d5d0bb"/>
   <path d="M-40 -13Q-39 2 -53 13C-53 41 53 41 53 13Q39 2 40 -13" fill="url(#socket)"/>
   <ellipse cy="-13" rx="40" ry="19" fill="#a6a491"/>
   <ellipse cy="-13" rx="34" ry="15" fill="#4d483c"/>
   {Array.from({length:5},(_,i)=><g transform={'translate(0 '+(-17-i*6)+')'} key={i}>
    <path d="M-31 -6v6a31 15 0 0 0 62 -2v-6" fill="url(#brass)" stroke="#866033" strokeWidth=".8"/>
    <ellipse cy="-7" rx="31" ry="14" fill="#795734"/></g>)}
   <path className="bulb" d="M-31 -44C-30 -73 -62 -77 -62 -123A62 60 0 1 1 62 -123C62 -77 30 -73 31 -44C29 -23 -29 -23 -31 -44Z" transform="translate(0 5)"/>
   <path d="M-15 -30L-19 -83M15 -30L19 -83" stroke="#8a6733" fill="none" strokeWidth="3.7" strokeLinecap="round"/>
   <path d="M-19 -81l-8 -23M19 -81l8 -23" stroke="#7d4b26" fill="none" strokeWidth="2.5"/>
   <path d="M-27 -104l9 7 6 -11 8 11 8 -11 8 11 6 -11 9 4" fill="none" stroke="#965018" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5"/>
   <path className="filament" d="M-27 -104l9 7 6 -11 8 11 8 -11 8 11 6 -11 9 4" fill="none" stroke="#fffceb" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"/>
   <path d="M-47 -110Q-55 -145 -23 -159" stroke="white" strokeOpacity=".84" strokeWidth="9" strokeLinecap="round" fill="none"/>
   <path d="M48 -131q7 19 -9 42" stroke="#fffce4" strokeOpacity=".68" strokeWidth="4" strokeLinecap="round" fill="none"/>
   <g className="rays" stroke="#d78305" strokeWidth="4.5" strokeLinecap="round" fill="none">
    <path d="M-88 -146l-17 -7M-90 -108l-17 4M-77 -72l-15 10M88 -146l17 -7M90 -108l17 4M77 -72l15 10"/>
   </g>
 </g>
}
function Key({pressed}:{pressed:boolean}){
 return <g>
  <path d="M147 200L238 166L320 193L202 246L126 223Z" fill="#063d37" opacity=".55" filter="url(#cast)"/>
  <Post x={112} y={199}/><Post x={145} y={184}/>
  <path d="M146 195l125 38 23 -14 -126 -39z" fill="#81501c"/>
  <path d="M146 188l125 38 23 -14 -126 -39z" fill="url(#flatgold)" stroke="#9a671d"/>
  <g transform="translate(266 210)"><path d="M-14 -10v11a14 8 0 0 0 28 0v-11" fill="url(#brass)"/><ellipse cy="-10" rx="14" ry="7" fill="#fff4c8"/></g>
  <path d="M160 170v-40q17 -18 33 0v43l-15 9z" fill="url(#brass)"/>
  <path d="M186 188l70 21" stroke="#203638" strokeWidth="19"/>
  <path d="M186 188l70 21" stroke="#816034" strokeWidth="12"/>
  {Array.from({length:6},(_,i)=><ellipse key={i} cx="222" cy={199-i*5} rx="14" ry="7" fill="none" stroke="url(#brass)" strokeWidth="3.6"/>)}
  <g className={'key-arm'+(pressed?' down':'')}>
   <path d="M118 133L293 174L310 163V176L293 188L118 146Z" fill="url(#flatgold)" stroke="#855021"/>
   <path d="M118 133l20 -11 172 41 -17 11Z" fill="#ffdf93" stroke="#ba8539" strokeWidth=".9"/>
   <path d="M271 161v-20h24v27z" fill="url(#brass)"/>
   <path d="M231 118v20a53 27 0 0 0 106 0v-20" fill="url(#rededge)" stroke="#853f1c"/>
   <ellipse cx="284" cy="118" rx="53" ry="27" fill="url(#red)" stroke="#b34822" strokeWidth="1.4"/>
   <path d="M239 114Q252 94 291 96" fill="none" stroke="#ffb08a" strokeWidth="3" strokeLinecap="round"/>
   <path d="M277 115l7 6 7 -6m-14 8 7 6 7 -6" stroke="#fff7e0" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </g>
  <g transform="translate(155 151)">
   <path d="M-14 38V1a15 15 0 0 1 30 0v45z" fill="url(#brass)" stroke="#7f591b"/>
   <ellipse cy="2" rx="12" ry="13" fill="#9c6324"/>
   <ellipse cx="-3" rx="9" ry="11" stroke="#ffe9ad" strokeWidth="2" fill="#be883f"/>
   <path d="M-7 -4l8 8" stroke="#81501c" strokeWidth="2.5"/>
  </g>
 </g>
}
const colors:Record<string,string[]>={
 brass:['#795228','#f1bd63','#fff0b1','#d49d45','#986021','#70441c','#eaaf52'],
 flatgold:['#fbe8a2','#cf8a35','#ffd36c','#90571f'],ivory:['#dbd5b8','#c4bea5','#ebe6cc','#aba891'],
 porcelain:['#f3f4e6','#fffef5','#dddcc8'],socket:['#ccc5a4','#fffdf2','#e2dfca','#989681'],
 'green-edge':['#07433f','#1a6458','#0f524a','#072e30','#0c4946'],
 'green-top':['#5fac98','#35917c','#1a7969'],rededge:['#a3311a','#c5411f','#b63015','#842e1a'],red:['#ff9362','#f96437','#ea471e']
}
const message=pulses('CODE')
export default function Telegraph(){
 const [f,frame]=useState(-1),[playing,play]=useState(false),[down,press]=useState(false)
 const held=useRef(0),[manual,record]=useState('')
 const pulse=message.run[f]
 const active=down||!!pulse?.on
 const decoded=lookup(manual.replaceAll('·','.').replaceAll('−','-'))
 useEffect(()=>{
  if(!playing||!pulse)return
  const handle=setTimeout(()=>{if(f+1===message.run.length)play(false);frame(f+1)},pulse.delay*160)
  return ()=>clearTimeout(handle)
 },[f,playing,pulse])
 useEffect(()=>{
  const pause=()=>{if(document.hidden){play(false);press(false);held.current=0}}
  document.addEventListener('visibilitychange',pause)
  return()=>document.removeEventListener('visibilitychange',pause)
 },[])
 const begin=()=>{if(held.current)return;play(false);frame(-1);press(true);held.current=performance.now()}
 const stop=()=>{if(!held.current)return;const mark=performance.now()-held.current>310?'−':'·';record(t=>t.length>=5?mark:t+mark);press(false);held.current=0}
 return <div className="telegraph">
   <svg viewBox="0 -38 621 370" className="device" aria-label="发报电键连接信号灯" role="img">
    <defs>
    {Object.entries(colors).map(([id,cols])=><linearGradient key={id} id={id} x1="0%" y1="0%" x2="100%" y2={['porcelain','red','green-top'].includes(id)?'100%':'0%'}>{cols.map((c,i)=><stop key={i} offset={i/(cols.length-1)} stopColor={c}/>)}</linearGradient>)}
    <radialGradient id="gold-glass" cx=".45" cy=".52" r=".59">
     <stop stopColor="#fff9ca"/><stop offset=".6" stopColor="#ffda6c"/><stop offset=".88" stopColor="#ffbe32"/><stop offset="1" stopColor="#fb9f17"/>
    </radialGradient>
    <linearGradient id="glass" x2="1" y2=".6"><stop stopColor="#d5ede8"/><stop offset=".52" stopColor="#f5faf4" stopOpacity=".83"/><stop offset="1" stopColor="#90b4aa"/></linearGradient>
    <filter id="cast" x="-50%" y="-80%" width="200%" height="290%"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <g fill="none" strokeWidth="8" strokeLinecap="round">
     {['M110 176C9 132 58 39 149 43S257 137 406 146','M145 167C41 82 189 9 295 66S327 122 434 122'].map((d,i)=><g key={i}>
     <path d={d} transform="translate(-2 7)" opacity=".29" stroke="#345e53" filter="url(#cast)"/>
     <path d={d} stroke={i?'#21423c':'#ad402a'}/><path d={d} transform="translate(0 -2)" stroke={i?'#385850':'#e95a35'} strokeWidth="5"/>
     </g>)}
    </g>
    <Base x={463} y={98} w={154} h={158} light/><Screw x={397} y={178}/><Screw x={558} y={161} angle={-50}/><Screw x={490} y={220}/>
    <Post x={432} y={138}/><Post x={405} y={154}/>
    <Lamp on={active}/>
    <Base x={153} y={134} w={236} h={136}/>
    <Screw x={158} y={149}/><Screw x={345} y={208}/><Screw x={278} y={262} angle={-30}/><Screw x={89} y={205} angle={-50}/>
    <Key pressed={active&&f!==-1||down}/>
   </svg>
   <button className="key-hit" aria-label="手动发报，短按发点，长按发划" title="短按发点，长按发划"
    onPointerDown={e=>{if(e.button===0){e.currentTarget.setPointerCapture(e.pointerId);begin()}}} onPointerUp={stop} onPointerCancel={stop}
    onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();begin()}}} onKeyUp={stop} onBlur={stop}/>
   <div className="tape"><button aria-label={playing?'暂停发报':'播放 CODE 电码'} title={playing?'暂停':'发送 CODE'} onClick={()=>{
     if(f<0||f>=message.run.length)frame(0)
     record('');play(!playing)
    }}>{playing?<Pause/>:<Play/>}</button>
    {manual?<><strong className="manual" aria-live="polite">{manual}　{decoded}</strong><button aria-label="清空手动电码" onClick={()=>record('')}><RotateCcw/></button></>:<div className="tape-groups">{['C','O','D','E'].map((k,i)=><div key={k} className={pulse?.char===k?'is-sending':''}>
    <b>{k}</b><span>{[...message.code.split(' ')[i]].map((v,j)=><i key={j} className={v==='.'?'dot':'dash'}/>)}</span></div>)}</div>}
   </div>
 </div>
}
