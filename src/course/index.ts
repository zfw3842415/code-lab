import signal from './signal'
import numbers from './numbers'
import gates from './gates'
import arithmetic from './arithmetic'
import memory from './memory'
import compute from './compute'
import inter from './interface'
import software from './software'
export {tracks} from './types'
export type {Chapter,Unit} from './types'
export const chapters=[...signal,...numbers,...gates,...arithmetic,...memory,...compute,...inter,...software]
export const units=chapters.flatMap(c=>c.units)
for(const [i,u] of units.entries())u.end=(units[i+1]?.page??421)-1
for(const ch of chapters)ch.end=ch.units.at(-1)!.end
export const byId=new Map(units.map(u=>[u.id,u]))
export const unitAt=(page:number)=>units.find(u=>u.page<=page&&u.end>=page)
export function filterUnits(q:string){
 const norm=(t:string)=>t.toLowerCase().normalize('NFKC').replace(/摩尔斯/g,'莫尔斯').replace(/盲字/g,'盲文').replace(/\s+/g,'').replace(/[-‑–]/g,'')
 const terms=q.trim().split(/\s+/).map(norm)
 return units.map(u=>{const c=chapters[u.chapter-1]
   const primary=norm([u.title,...u.tags].join(' ')), secondary=norm([c.title,c.lab,c.lead,u.hook,'第'+c.id+'章'].join(' '))
   const full=norm(u.body+u.detail+u.example)
   const scores=terms.map(t=>t===u.id?100:/^\d+\.\d+$/.test(t)?-1:primary.includes(t)?10:secondary.includes(t)?4:full.includes(t)?1:-1)
   return {u,score:scores.includes(-1)?-1:scores.reduce((a,b)=>a+b,0)}
 }).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score).map(x=>x.u)
}
