import type {ReactNode} from 'react'
import type {State,Change} from './model'
export interface Scene {
 steps:number
 art: ReactNode
 title:string
 description:string
 stats:[string,string|number][]
 duration?:number
 error?:string
}
export type SceneFn=(s:State,f:number,set:Change)=>Scene
export const seq=(n:number)=>Array.from({length:n},(_,i)=>i)
export const accent='var(--accent)',ink='var(--ink)',muted='var(--muted)',gold='var(--warm)',dull='var(--wire)'
export function label(x:number,y:number,t:ReactNode,style:'strong'|'plain'|'soft'|'active'|'warm'='plain',size=16,anchor:'middle'|'start'|'end'='middle'){
 return <text x={x} y={y} fill={{strong:ink,plain:ink,soft:muted,active:accent,warm:gold}[style]} fontWeight={style==='plain'||style==='soft'?470:680} textAnchor={anchor} fontSize={size} dominantBaseline="central">{t}</text>
}
export function panel(x:number,y:number,w:number,h:number,t:ReactNode,active=false,size=16,round=10){
 return <g className="sim-node"><rect x={x} y={y} width={w} height={h} rx={round} stroke={active?accent:'var(--line)'} strokeWidth={active?1.7:1.15} fill={active?'var(--tone)':'var(--paper)'}/>{label(x+w/2,y+h/2,t,active?'active':'plain',size)}</g>
}
export function wire(d:string,active=true,flow=true,width=2.5){
 return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
 <path d={d} stroke={active?accent:dull} strokeWidth={width}/>
 {active&&flow&&<path className="current" d={d} pathLength={100} stroke="var(--lit)" strokeWidth={width} strokeDasharray="3 14"/>}
 </g>
}
export function node(x:number,y:number,on:boolean,r=4){return <circle cx={x} cy={y} r={r} fill={on?accent:muted}/>}
export function tap(name:string,fn:()=>void,body:ReactNode,pressed?:boolean){
 return <g role="button" tabIndex={0} focusable="true" className="svg-tap" aria-label={name} aria-pressed={pressed} onClick={fn} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();fn()}}}>{body}</g>
}
export function lamp(x:number,y:number,on:boolean,r=25){
 return <g transform={'translate('+x+' '+y+') scale('+r/25+')'} className={on?'lamp active':'lamp'}>
 {on&&<path d="M0 -32V-40 M-23 -23l-6 -6 M23 -23l6 -6 M-32 0h-8 M32 0h8" stroke={gold} strokeWidth={3} strokeLinecap="round"/>}
 <circle r="25" fill={on?'#ffe395':'var(--paper)'} stroke={on?'#ad6604':muted} strokeWidth="2.5"/>
 <path d="M-11 -11L11 11M11 -11L-11 11" strokeWidth={3} stroke={on?'#934600':muted} strokeLinecap="round"/></g>
}
export function lever(x:number,y:number,closed:boolean,fn:()=>void,name:string){
 return <g transform={'translate('+x+' '+y+')'}>{tap(name,fn,<><rect fill="transparent" x="-36" y="-41" width="79" height="62"/>{node(-26,0,closed,5)}{node(26,0,closed,5)}
 <path d="M-26 0H26" style={{transformOrigin:'-26px 0px',transform:closed?'rotate(0deg)':'rotate(-29deg)'}} stroke={closed?accent:gold} strokeLinecap="round" strokeWidth="4"/></>,closed)}</g>
}
export function bitsRow(v:number,y:number,k:number|undefined,fn?: (n:number)=>void,focus=-1){
 return seq(8).map(i=>{
 const x=69+50*i,b=(v>>(7-i))&1
 const el=panel(x,y,42,36,k!=null&&i<k?'·':b,!!b&&(k==null||i>=k),19,8)
 return <g key={i}>{fn?tap('位 '+(7-i)+'，当前 '+b,()=>fn(v^(1<<(7-i))),el,!!b):el}{focus===i&&<rect x={x-2} y={y-2} width="46" height="40" rx="10" stroke={gold} fill="none" strokeWidth="2.5"/>}</g>
 })
}
export function ticks(n:number,i:number,labels:string[],v:number=185){
 const w=432/n
 return <g>{seq(n).map(j=><g key={j}>
 {j>0&&wire('M'+(24+w*(j-.5))+' '+(v-13)+'h'+w,j<=i,false)}
 {node(24+w*(j+.5),v-13,j<=i,j===i?7:4)}
 {label(24+w*(j+.5),v+10,labels[j],j===i?'active':'soft',14)}
 </g>)}</g>
}
