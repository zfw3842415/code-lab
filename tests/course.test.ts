import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,units,byId,unitAt,tracks,filterUnits} from '../src/course'
import {book,readerLink} from '../src/site'
import {parseRoute} from '../src/routes'
import {parse} from '../src/store'
import {Volume,decodePayload,deferOpen} from '../src/reader/volume'

test('章节起点与目录一致，正文 420 页无重叠、无缺口',()=>{
 assert.deepEqual(chapters.map(x=>x.start),[1,7,13,21,32,40,47,55,71,90,108,135,147,160,186,197,215,252,276,307,325,346,365,381,398])
 assert.equal(units.length,75)
 assert.equal(byId.size,75)
 assert.equal(tracks.length,5)
 for(let page=1;page<=420;page++){
  assert.equal(units.filter(u=>u.page<=page&&u.end>=page).length,1)
  assert.equal(parseRoute(readerLink(page)).n,page+book.offset)
 }
 assert.equal(unitAt(421),undefined)
 for(const [i,c] of chapters.entries()){
  assert.equal(c.id,i+1)
  assert.equal(c.units.length,3)
  assert(c.id>=tracks[c.track].start&&c.id<=tracks[c.track].end)
  assert.equal(c.units[0].page,c.start)
  assert.equal(c.units[2].end,c.end)
  assert(c.lead&&c.lab)
  for(const [j,u] of c.units.entries()){
   assert.equal(u.id,c.id+'.'+(j+1))
   assert(u.page<=u.end)
   assert.deepEqual(unitAt(u.page),u)
   assert(u.hook&&u.body&&u.detail&&u.example&&u.question&&u.why&&u.tags.length,u.id)
   assert(u.answers[u.right]&&u.answers.every(a=>a&&!a.startsWith('*')))
   assert.equal(new Set(u.answers).size,3)
  }
 }
 assert.deepEqual([0,1,2].map(k=>units.filter(u=>k===u.right).length),[25,25,25])
})
test('搜索支持变体、全角、编号及组合关键字',()=>{
 for(const [q,id] of [['摩尔斯码','1.2'],['UTF-8','20.3'],['ＵＴＦ８','20.3'],['第13章 补码','13.2'],['盲字','3.1'],['22.2','22.2']])assert.equal(filterUnits(q)[0]?.id,id)
 assert.equal(filterUnits('99.1').length,0)
 assert.equal(filterUnits('20.1').length,1)
})
test('课程、实验、章节回顾和对读深链校验',()=>{
 for(const c of chapters){
  for(const k of ['review','lab'])assert.equal(parseRoute('#/'+k+'/'+c.id).c,c)
  for(const u of c.units)for(const k of ['lesson','quiz'])assert.equal(parseRoute('#/'+k+'/'+u.id).u,u)
 }
 for(const url of ['read/0','read/439','lesson/2.4','quiz/0.1','course/6','lab/26','review/2.4','me/3','home/x','constructor','lab/1/x','practice/1.1','labs/0','lab/3e0'])assert.equal(parseRoute('#/'+url).page,'missing',url)
 for(const url of ['home','course','labs','me','practice','read/1','read/438','lab/25','lesson/25.3','course/4'])assert.equal(parseRoute('#/'+url).page,url.split('/')[0])
})
test('进度仅恢复合法章节，逐项去重，笔记长度有上限',()=>{
 assert.deepEqual(parse('broken'),parse(null))
 const p=parse(JSON.stringify({done:['1.2','1.2','0.4',2],saved:['25.3'],recent:['1.1','26.2'],notes:{'1.1':'x'.repeat(5600),'1.2':'   '},answers:{'25.1':2,'1.1':3,'1.3':'2'},labs:[0,25,26,1,1,'2']}))
 assert.deepEqual(p.done,['1.2']);assert.deepEqual(p.saved,['25.3']);assert.deepEqual(p.recent,['1.1'])
 assert.equal(p.notes['1.1'].length,5000)
 assert.equal(p.notes['1.2'],undefined)
 assert.deepEqual(p.answers,{'25.1':2})
 assert.deepEqual(p.labs,[25,1])
})
const file=(value:string,name='demo.pdf')=>({name,size:value.length,arrayBuffer:async()=>new TextEncoder().encode(value).buffer})
test('阅读器拒绝错误格式、超限文件、页数不匹配的文件，保留已打开的版本',async()=>{
 let pages=438,disposed=0
 const v=new Volume(()=>({ready:Promise.resolve({numPages:pages}),dispose(){disposed++}}),()=>null)
 await v.attach(file('broken','.txt'))
 assert.match(v.snapshot().error,/扩展名/)
 await v.attach(file('not pdf'))
 assert.match(v.snapshot().error,/文件头/)
 await v.attach({...file('%PDF-1.4'),size:120000001})
 assert.match(v.snapshot().error,/120 MB/)
 await v.attach(file('%PDF-1.4'))
 assert.equal(v.snapshot().pdf?.numPages,438)
 pages=397
 await v.attach(file('%PDF-1.4'))
 assert.match(v.snapshot().error,/397/)
 assert.equal(v.snapshot().pdf?.numPages,438)
 v.detach()
 assert.equal(v.snapshot().pdf,null)
 assert.equal(disposed,2)
})
test('解码跨块，可在延迟加载时取消，不启动已放弃的作业',async()=>{
 const b=Buffer.alloc(312001,99),s=b.toString('base64')
 assert.deepEqual(await decodePayload(s),new Uint8Array(b))
 assert.equal(await decodePayload(s,()=>true),null)
 await assert.rejects(()=>decodePayload('bad'))
 let started=false
 const job=deferOpen(async()=>()=>{started=true;return {ready:Promise.resolve(null),dispose(){}}},b,()=>{})
 job.dispose()
 assert.equal(await job.ready,null)
 assert.equal(started,false)
})
