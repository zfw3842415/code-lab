import test from 'node:test'
import assert from 'node:assert/strict'
import {Children,isValidElement,type ReactNode} from 'react'
import {Examples,PixelRow} from '../src/sim/Examples'
import {defs} from '../src/sim/config'
import {scenes} from '../src/sim/scenes'
import {make,type State} from '../src/sim/model'

type ElementProps={
 children?:ReactNode
 role?:string
 tabIndex?:number
 'aria-label'?:string
 'aria-pressed'?:boolean
 onClick?:()=>void
 onKeyDown?:(e:{key:string;preventDefault:()=>void;stopPropagation:()=>void})=>void
}
function buttons(tree:ReactNode){
 const result:ElementProps[]=[]
 Children.forEach(tree,node=>{
  if(!isValidElement<ElementProps>(node))return
  if(node.type==='button'||node.props.role==='button')result.push(node.props)
  else result.push(...buttons(node.props.children))
 })
 return result
}

test('四种文本实验的快捷输入能逐个送进当前实验，且不越过输入长度限制',()=>{
 let count=0
 for(const n of [1,20,23,24]){
  const s=make(defs[n-1])
  const input=defs[n-1].controls(s).find(c=>c.type==='text')
  assert(input)
  let patch:Partial<State>={}
  const keys=buttons(Examples({n,s,change:v=>{patch=v}}))
  for(const k of keys){
   k.onClick!()
   assert.equal(patch.text,k.children)
   assert(patch.text&&patch.text.length<=input.max)
   const next={...s,...patch}
   const sc=scenes[n-1](next,0,()=>{})
   assert(!sc.error,'第 '+n+' 章示例 '+patch.text)
   if(n===24)assert.equal(sc.stats[2][1],patch.text.includes('(')?21:3)
   assert(sc.steps>0)
   const active=buttons(Examples({n,s:next,change:()=>{}})).filter(b=>b['aria-pressed'])
   assert.equal(active.length,1)
   count++
  }
 }
 assert.equal(count,15)
})

test('行编辑与画板上的 64 个触点逐个对应，第一列是最高位，且保留撤销所需的原数组',()=>{
 const initial=make(defs[24]),original=[...initial.data]
 let byRow:Partial<State>={},byDot:Partial<State>={}
 const dots=buttons(scenes[24](initial,0,v=>{byDot=v}).art)
 assert.equal(dots.length,64)
 for(let row=0;row<8;row++){
  const bits=buttons(PixelRow({s:initial,f:row,seek:()=>{},change:v=>{byRow=v}}))
  assert.equal(bits.length,8)
  for(let col=0;col<8;col++){
   const b=bits[col]
   assert.equal(b['aria-pressed'],!!(original[row]&(128>>col)))
   b.onClick!()
   dots[8*row+col].onClick!()
   assert.deepEqual(byRow,byDot)
   assert.deepEqual(byRow.data,original.map((word,i)=>row===i?word^(128>>col):word))
   assert.deepEqual(initial.data,original)
  }
 }
})

test('RAM 的八个行触点能直接寻址，末行的下一行回到首行',()=>{
 let patch:Partial<State>={}
 const s={...make(defs[15]),a:7}
 const keys=buttons(scenes[15](s,0,v=>{patch=v}).art)
 for(let a=0;a<8;a++){
  const btn=keys.find(k=>k['aria-label']==='选择地址 '+a)
  assert(btn)
  assert.equal(btn['aria-pressed'],a===7)
  btn.onClick!()
  assert.deepEqual(patch,{a})
 }
 keys.find(k=>k['aria-label']==='选择下一行')!.onClick!()
 assert.deepEqual(patch,{a:0})
})

test('各预设中的 SVG 触点响应 Enter 和空格，方向键不误触发',()=>{
 let tested=0
 for(const [i,scene] of scenes.entries())for(let preset=0;preset<3;preset++){
  const state=make(defs[i],preset),changes:Partial<State>[]=[]
  for(const btn of buttons(scene(state,0,p=>changes.push(p)).art)){
   assert.equal(btn.tabIndex,0)
   assert(btn['aria-label'])
   assert(btn.onClick&&btn.onKeyDown)
   changes.length=0
   btn.onClick()
   assert.equal(changes.length,1)
   for(const key of ['Enter',' ','ArrowRight']){
    let cancel=0,stop=0
    btn.onKeyDown({key,preventDefault:()=>cancel++,stopPropagation:()=>stop++})
    assert.equal(cancel,key==='ArrowRight'?0:1)
    assert.equal(stop,cancel)
   }
   assert.equal(changes.length,3)
   assert.deepEqual(changes[0],changes[1])
   assert.deepEqual(changes[0],changes[2])
   tested++
  }
 }
 assert(tested>=200)
})
