export type State={a:number;b:number;c:number;mode:number;text:string;data:number[]}
export type Field='a'|'b'|'c'|'mode'
export type Change=(patch:Partial<State>)=>void
export type Control={type:'number'|'bits'|'choose';key:Field;name:string;min:number;max:number;list?:string[];suffix?:string;step?:number}
  |{type:'text';name:string;max:number}
  |{type:'action';name:string;patch:(s:State)=>Partial<State>}
export type Definition={
  presets:[string,Partial<State>][]
  controls:(s:State)=>Control[]
  task:string;hint:string
  pass:(s:State)=>boolean
}
export const make=(d:Definition,idx=0):State=>({a:0,b:0,c:0,mode:0,text:'',...d.presets[idx][1],data:[...(d.presets[idx][1].data??[])]})
export const number=(key:Field,name:string,min:number,max:number,suffix='',step=1):Control=>({type:'number',key,name,min,max,suffix,step})
export const bits=(key:Field,name:string,width=8):Control=>({type:'bits',key,name,min:0,max:width})
export const choose=(key:Field,name:string,list:string[]):Control=>({type:'choose',key,name,list,min:0,max:list.length-1})
export const text=(name:string,max:number):Control=>({type:'text',name,max})
export const action=(name:string,patch:(s:State)=>Partial<State>):Control=>({type:'action',name,patch})
export const bin=(v:number,w=8)=>(v>>>0).toString(2).padStart(w,'0').slice(-w)
export const hex=(v:number,w=2)=>v.toString(16).toUpperCase().padStart(w,'0')
export const signed=(v:number)=>(v&255)-(v&128?256:0)
export const bit=(n:number,i:number)=>(n>>>i)&1
export const count=(n:number)=>bin(n,32).split('1').length-1
export const format=(v:number,n=3)=>Number(v.toFixed(n)).toString()
export const morse=['.-','-...','-.-.','-..','.','..-.','--.','....','..','.---','-.-','.-..','--','-.','---','.--.','--.-','.-.','...','-','..-','...-','.--','-..-','-.--','--..','-----','.----','..---','...--','....-','.....','-....','--...','---..','----.']
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
export const lookup=(path:string)=>alpha[morse.indexOf(path)]??'—'
export function pulses(t:string){
 const msg=t.toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().replace(/ +/g,' ')
 const run:{char:string;delay:number;on:boolean;at:number;reason:string}[]=[]
 let at=0
 const push=(char:string,delay:number,on:boolean,reason:string)=>{run.push({char,delay,on,at,reason});at+=delay}
 for(let i=0;i<msg.length;i++){
   const ch=msg[i]
   if(ch===' '){push('',7,false,'单词之间');continue}
   if(i&&msg[i-1]!==' ')push('',3,false,'字母之间')
   for(const [j,s] of [...morse[alpha.indexOf(ch)]].entries()){
    if(j)push(ch,1,false,'字母内部')
    push(ch,s==='.'?1:3,true,s==='.'?'点':'划')
   }
 }
 return {run,msg,total:at,code:[...msg].map(c=>c===' '?'/':morse[alpha.indexOf(c)]).join(' ')}
}
export const braille=[1,3,9,25,17,11,27,19,10,26,5,7,13,29,21,15,31,23,14,30,37,39,58,45,61,53]
export const letter=(v:number,kind:number)=>{
 const i=braille.indexOf(v)
 if(!v)return '空格'
 if(i<0||kind===2&&i>=10)return '表外'
 return kind===2?String((i+1)%10):kind===1?alpha[i]:alpha[i].toLowerCase()
}
export function adder(a:number,b:number,sub:number){
 const m=sub?255-b:b
 const carries=[sub]
 for(let i=0;i<8;i++)carries.push((bit(a,i)+bit(m,i)+carries[i])>>1)
 const value=(a+m+sub)&255
 const overflow=carries[7]!==carries[8]
 return {m,carries,value,overflow}
}
export const gates=['AND','OR','XOR','NAND','NOR','NOT A']
export function logic(i:number,a:number,b:number){return [a&b,a|b,a^b,1-(a&b),1-(a|b),1-a][i]}
export const copyAt=(array:number[],i:number,v:number)=>array.map((x,j)=>i===j?v:x)
export const valueOfByte=(x:number)=>bin(x).split('').map(Number)
export function cpu(s:State){
 const loop=s.mode===2
 const list=loop?['LOAD  '+s.a,'SUB   1','JNZ   01','STORE [F0]','HALT']:['LOAD  '+s.a,(s.mode?'SUB   ':'ADD   ')+s.b,'STORE [F0]','HALT']
 const rows:{pc:number;acc:number;zero:boolean;out:number|null;op:string;phase:string;note:string}[]=[]
 let pc=0,acc=0,out=null,zero=false
 for(let t=0;t<40;t++){
  const op=list[pc]
  rows.push({pc,acc,zero,out,op,phase:'取指',note:'PC 指向第 '+(pc+1)+' 条指令，取出 '+op+'。'})
  let next=pc+1,note=''
  if(op==='HALT'){
    rows.push({pc,acc,zero,out,op,phase:'停机',note:'控制器停止取指。地址 F0 的内容为 '+out+'。'})
    break
  }else if(!pc){acc=s.a;note='装入立即数 '+acc+'，覆盖累加器的旧值。'}
  else if(op.startsWith('JNZ')){if(!zero)next=1;note=zero?'Z = 1，循环结束，顺序执行写回。':'Z = 0，下一次回到 PC = 01。'}
  else if(op.startsWith('STORE')){out=acc;note='将 A 的值 '+acc+' 写到地址 F0，累加器保持不变。'}
  else {const calc=acc+(loop?-1:s.mode?-s.b:s.b);acc=calc&255;zero=!acc;note='结果 '+calc+' 的低八位是 '+acc+'，零标志 Z = '+Number(zero)+'。'}
  rows.push({pc,acc,zero,out,op,phase:'执行',note})
  pc=next
 }
 return {rows,list}
}
export const utf=(t:string)=>[...t].map(char=>({char,cp:char.codePointAt(0)!,bytes:[...new TextEncoder().encode(char)]}))
export function chain(d:number[],start:number){
 const list:number[]=[]
 let at=start
 while(at>=0&&at<d.length&&!list.includes(at)){list.push(at);at=d[at]}
 return {list,end:at,normal:at===-1,cycle:list.includes(at)}
}
export const f32=(value:number)=>{
 const f=new DataView(new ArrayBuffer(4));f.setFloat32(0,value)
 const word=f.getUint32(0),sign=word>>>31,e=word>>>23&255,m=word&8388607
 return {word,sign,e,m,value:f.getFloat32(0),kind:e===255?(m?'NaN':'无穷'):!e?(m?'次正规数':'零'):'规格化数'}
}
export function compile(t:string){
 const rows:{op:string;stack:number[];note:string}[]=[]
 const ops:string[]=[],stack:number[]=[]
 const fail=(why:string)=>({rows:[],error:why,result:null})
 const expr=t.replaceAll('×','*').replaceAll('−','-')
 const tokens=expr.match(/[0-9]+|[^\s]/g)??[]
 const priority=(ch:string)=>ch==='*'?2:ch==='('?0:1
 function reduce(){
   const op=ops.pop()!,b=stack.pop()!,a=stack.pop()!
   const r=op==='+'?a+b:op==='-'?a-b:a*b
   stack.push(r)
   rows.push({op:op==='+'?'ADD':op==='-'?'SUB':'MUL',stack:[...stack],note:'先弹出 '+b+'，再弹出 '+a+'。将 '+a+' '+op+' '+b+' = '+r+' 压回栈顶。'})
 }
 let need=true
 for(const part of tokens){
   if(/^\d+$/.test(part)&&need){need=false;stack.push(+part);rows.push({op:'PUSH '+Number(part),stack:[...stack],note:'读到常数 '+part+'，把它放到栈顶。'})}
   else if(part==='('&&need)ops.push(part)
   else if(part===')'&&!need){
     if(!ops.includes('('))return fail('右括号前缺少左括号')
     while(ops.at(-1)!=='(')reduce()
     ops.pop()
   }else if('+-*'.includes(part)&&!need){while(ops.length&&priority(ops.at(-1)!)>=priority(part))reduce();ops.push(part);need=true}
   else return fail('请输入非负整数、加减乘号和成对括号，如 2+3*4')
 }
 if(need||ops.includes('('))return fail('请补全数字或括号')
 while(ops.length)reduce()
 if(rows.some(r=>r.stack.some(n=>!Number.isSafeInteger(n)||Math.abs(n)>999999)))return fail('请把中间结果限制在六位数以内')
 return {rows,error:'',result:stack[0]}
}
