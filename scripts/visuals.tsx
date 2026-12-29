import {renderToStaticMarkup} from 'react-dom/server'
import {scenes} from '../src/sim/scenes'
import {make} from '../src/sim/model'
import {defs} from '../src/sim/config'
import {chapters} from '../src/course'
import assert from 'node:assert/strict'
let total=0,changes=0
for(const [i,chapter] of chapters.entries()){
 const config=defs[i]
 assert.equal(config.presets.length,3)
 for(const p of [0,1,2]){
  const s=make(config,p)
  const check=(state:typeof s,all=false)=>{
   const init=scenes[i](state,0,()=>{})
   assert(!init.error,chapter.lab+' '+init.error)
   assert(init.steps>0&&init.steps<150,chapter.lab)
   for(let f=0;f<init.steps;f++){
    if(!all&&f>0&&f<init.steps-1)continue
    const sc=scenes[i](state,f,()=>{})
    assert(sc.title&&sc.description&&sc.stats.length===3&&sc.steps===init.steps,chapter.lab)
    const html=renderToStaticMarkup(<svg>{sc.art}</svg>)
    assert(!/NaN|undefined|Infinity/.test(html)&&html.includes('text'),chapter.lab+' '+f)
    total++
   }
  }
  check(s,true)
  for(const c of config.controls(s)){
   if(c.type==='text')continue
   if(c.type==='action'){check({...s,...c.patch(s)});changes++;continue}
   for (const v of c.type==='bits'?[0,2**c.max-1]:c.type==='choose'?c.list!.map((_,j)=>j):[c.min,c.max]){check({...s,[c.key]:v});changes++}
  }
 }
}
console.log(chapters.length,'labs,',total,'rendered frames,',changes,'control checks')
