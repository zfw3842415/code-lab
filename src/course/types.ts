export type Unit={
 id:string; chapter:number; part:number; title:string; page:number; end:number
 tags:string[];hook:string; body:string; detail:string; example:string; question:string; answers:string[]; right:number; why:string
}
export type Chapter={id:number;title:string;start:number;end:number;lead:string;lab:string;units:Unit[];track:number}
export const tracks=[
 {title:'信号与通信',short:'通信',start:1,end:6,lead:'用明暗、触点和电流把一句话送到另一端。'},
 {title:'数制与逻辑',short:'逻辑',start:7,end:11,lead:'从十进制计数走到开关和逻辑门。'},
 {title:'运算与记忆',short:'运算',start:12,end:16,lead:'让电路能加减、记住一位，再按地址读写。'},
 {title:'一台计算机',short:'机器',start:17,end:21,lead:'让程序接管开关，看处理器如何访问外设。'},
 {title:'软件与图形',short:'软件',start:22,end:25,lead:'从文件与语言出发，追踪像素如何出现在屏幕上。'},
]
// Stable ordering keeps saved answer indices valid between visits.
const positions=Array.from({length:75},(_,i)=>i%3)
let seed=325
for(let i=positions.length-1;i>0;i--){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 const j=seed%(i+1)
 ;[positions[i],positions[j]]=[positions[j],positions[i]]
}
export function chapter(n:number,title:string,lead:string,lab:string,lessons:string):Chapter{
 const units=lessons.trim().split(/\n\s*\n/).map((s,idx)=>{
   const [head,hook,body,detail,example,quiz,why]=s.trim().split('\n').map(s=>s.trim())
   const [page,name,...tags]=head.split('|')
   const [question,...options]=quiz.split('|')
   const pos=options.findIndex(o=>o.startsWith('*')),right=positions[(n-1)*3+idx]
   if(!why||options.length!==3||pos<0||options.filter(o=>o.startsWith('*')).length!==1||!Number(page)||tags.length<1)throw Error('课程字段有误 '+n+'.'+(idx+1))
   options.splice(right,0,...options.splice(pos,1))
   return {id:n+'.'+(idx+1),chapter:n,part:idx+1,title:name,page:Number(page),end:0,tags,hook,body,detail,example,question,answers:options.map(o=>o.replace(/^\*/,'')),right,why}
 })
 if(units.length!==3)throw Error('请检查章节 '+n)
 return {id:n,title,lead,lab,units,start:units[0].page,end:0,track:tracks.findIndex(x=>n>=x.start&&n<=x.end)}
}
