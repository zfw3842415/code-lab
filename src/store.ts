import {useSyncExternalStore} from 'react'
import {toast} from 'sonner'
import {byId,chapters} from './course'
export const storageKey='code-lab.study.v1'
type Progress={done:string[];saved:string[];recent:string[];notes:Record<string,string>;answers:Record<string,number>;labs:number[]}
const clean=():Progress=>({done:[],saved:[],recent:[],answers:{},notes:{},labs:[]})
export function parse(raw:string|null){
 const p=clean()
 if(!raw)return p
 try{
  const x=JSON.parse(raw)
  for(const key of ['done','saved','recent'] as const)if(Array.isArray(x[key]))p[key]=[...new Set<string>(x[key].filter((s:unknown)=>typeof s==='string'&&byId.has(s)))]
  for(const [id,n] of Object.entries(x.notes??{}))if(byId.has(id)&&typeof n==='string'&&n.trim())p.notes[id]=n.slice(0,5000)
  for(const [id,k] of Object.entries(x.answers??{}))if(byId.has(id)&&typeof k==='number'&&[0,1,2].includes(k))p.answers[id]=k
  if(Array.isArray(x.labs))p.labs=Array.from(new Set<number>(x.labs.filter((n:unknown)=>typeof n==='number'&&Number.isInteger(n)&&!!chapters[n-1])))
 }catch{return clean()}
 return p
}
export function get(k:string){try{return localStorage.getItem(k)}catch{return null}}
let warned=false
export function put(k:string,v:string){try{localStorage.setItem(k,v);return true}catch{if(!warned){toast('无法写入本机存储，本次进度仅暂时保留');warned=true}return false}}
let p=parse(get(storageKey))
const listeners=new Set<()=>void>()
function notify(){listeners.forEach(fn=>fn())}
const subscribe=(fn:()=>void)=>{listeners.add(fn);return ()=>{listeners.delete(fn)}}
export function useProgress(){return useSyncExternalStore(subscribe,()=>p,()=>p)}
function save(value:Partial<Progress>){p={...p,...value};const ok=put(storageKey,JSON.stringify(p));notify();return ok}
export function visit(id:string){if(p.recent[0]!==id)save({recent:[id,...p.recent.filter(s=>s!==id)].slice(0,30)})}
export function toggle(key:'saved'|'done',id:string){
 const on=!p[key].includes(id)
 const kept=save({[key]:on?[id,...p[key]]:p[key].filter(s=>s!==id)})
 if(kept)toast(key==='saved'?(on?'已加入收藏':'已移出收藏'):(on?'已标记为学完':'已取消完成标记'),{duration:1600})
}
export function note(id:string,text:string){
 const notes={...p.notes}
 if(!text.trim())delete notes[id];else notes[id]=text
 if(save({notes}))toast(!text.trim()?'已移除笔记':'笔记已保存在此浏览器')
}
export function answer(id:string,i:number){
 const answers={...p.answers}
 if(i===-1)delete answers[id];else answers[id]=i
 save({answers})
}
export function passed(n:number){if(!p.labs.includes(n))save({labs:[...p.labs,n]})}
if(typeof window!=='undefined')window.addEventListener('storage',e=>{if(e.key===storageKey||!e.key){p=parse(get(storageKey));notify()}})
