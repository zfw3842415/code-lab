import test from 'node:test'
import assert from 'node:assert/strict'
import {defs} from '../src/sim/config'
import {scenes} from '../src/sim/scenes'
import {adder,braille,chain,compile,copyAt,count,cpu,f32,letter,logic,lookup,make,morse,pulses,signed,utf,type State} from '../src/sim/model'
import {chapters} from '../src/course'

test('36 个字母数字的点划码，可反查且间隔精确',()=>{
 assert.equal(new Set(morse).size,36)
 for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')assert.equal(lookup(pulses(c).code),c)
 assert.equal(lookup('-----'),'0')
 assert.equal(pulses('  E  E ').total,9)
 assert.equal(pulses('Ee').total,5)
 assert.equal(pulses('SOS').total,27)
 assert.deepEqual(pulses('a t').run.map(x=>x.delay),[1,1,3,7,3])
 assert.equal(pulses('CODE').code,'-.-. --- -.. .')
})
test('六点字母及相同点形的数字',()=>{
 assert.equal(new Set(braille).size,26)
 assert.equal(letter(9,0),'c')
 assert.equal(letter(17,2),'5')
 assert.equal(letter(26,2),'0')
 assert.equal(letter(5,2),'表外')
 assert.equal(letter(58,1),'W')
})
test('六种门的完整真值表，位翻转与奇偶检测',()=>{
 for(const [j,row] of ['0001','0111','0110','1110','1000','1100'].entries()){
  for(let i=0;i<4;i++)assert.equal(logic(j,i>>1,i&1),+row[i])
 }
 for(let i=0;i<256;i++){
  for(let k=0;k<8;k++)assert.notEqual(count(i^(1<<k))%2,count(i)%2)
  assert.equal(count(i^0xc0)%2,count(i)%2)
 }
})
test('穷举 131,072 组八位加减，逐一验证进借位与补码溢出',()=>{
 for(let a=0;a<256;a++)for(let b=0;b<256;b++)for(let minus=0;minus<2;minus++){
  const {carries,value,overflow}=adder(a,b,minus),r=signed(a)+(minus?-1:1)*signed(b)
  assert.equal(value,(a+(minus?-b:b))&255)
  assert.equal(carries[8],Number(minus?a>=b:a+b>=256))
  assert.equal(overflow,r< -128||r>127)
 }
})
test('三个小程序遍历全部输入，循环执行指定次数后停机',()=>{
 for(let a=1;a<=12;a++)for(let b=1;b<=15;b++)for(let mode=0;mode<3;mode++){
  const {rows}=cpu({...make(defs[16]),a,b,mode})
  assert.equal(rows.at(-1)?.phase,'停机')
  assert.equal(rows.at(-1)?.out,mode===2?0:mode?(a-b)&255:a+b)
  if(mode===2)assert.equal(rows.filter(r=>r.op.startsWith('JNZ')&&r.phase==='执行').length,a)
 }
})
test('ASCII、多字节、代理对和组合音标',()=>{
 assert.deepEqual(utf('Aé中😀').map(x=>x.bytes),[[65],[195,169],[228,184,173],[240,159,152,128]])
 assert.equal(utf('e\u0301').length,2)
})
test('浮点舍入、正负零、次正规、无穷与 NaN',()=>{
 assert.equal(f32(16777217).value,16777216)
 assert.equal(f32(-4).word,0xc0800000)
 assert.equal(f32(-0).word,0x80000000)
 assert.equal(f32(0).word,0)
 assert.equal(f32(2**-149).kind,'次正规数')
 assert.equal(f32(-Infinity).kind,'无穷')
 assert.equal(f32(NaN).kind,'NaN')
})
test('文件链识别正常结束、空闲项与环，写入保留其他表项',()=>{
 const d=make(defs[21]).data
 assert.deepEqual(chain(d,2).list,[2,5,3])
 assert(chain(d,2).normal)
 assert(chain(copyAt(d,3,5),2).cycle)
 assert.equal(chain(copyAt(d,5,-2),2).normal,false)
 assert.equal(d[3],-1)
 assert.equal(chain(copyAt(d,2,2),2).list.length,1)
})
test('栈机按优先级和左结合处理，拒绝不完整或不支持的表达式',()=>{
 assert.equal(compile('2+3*4').result,14)
 assert.equal(compile('8−2−1').result,5)
 assert.equal(compile(' (4 + 3) × 6 ').result,42)
 assert.deepEqual(compile('2+3*4').rows.map(r=>r.op),['PUSH 2','PUSH 3','PUSH 4','MUL','ADD'])
 assert.deepEqual(compile('5-(2-8)').rows.at(-1)?.stack,[11])
 for(const x of ['','+3','3/2','5**3','((1)','()2','2 2','1-','a','2(3)','1234567','99999*99','1)'])assert(compile(x).error,x)
})
const target:Partial<State>[]=[
 {text:'EE',a:1},{a:10,b:4},{a:17,mode:2},{a:3,b:12,c:1},{a:1,b:1,mode:1,c:6},{a:1,b:2,mode:1},
 {a:999},{a:64,mode:2},{b:3},{a:0,b:0,c:1,mode:2},{a:1,b:1,mode:3},{a:255,b:1},
 {a:7,b:8,mode:1},{mode:1,a:64},{a:165},{a:2,data:copyAt(make(defs[15]).data,6,65)},{a:5,mode:2},
 {a:3,b:3,mode:2},{a:32,b:0},{text:'é中'},{a:1,b:2,c:65,mode:1},{data:copyAt(copyAt(make(defs[21]).data,3,7),7,-1)},
 {text:'-4'},{text:'(4+3)*6'},{data:[128,64,32,16,8,4,2,1]}
]
for(const [i,c] of chapters.entries())test(c.id+' · '+c.lab+' 可达挑战，检查预设、输出及终帧',()=>{
 const d=defs[i],s=make(d)
 assert.equal(d.pass(s),false)
 assert.equal(new Set(d.presets.map(p=>p[0])).size,3)
 const final={...s,...target[i]}
 assert(d.pass(final))
 const init=scenes[i](final,0,()=>{})
 assert(!init.error&&init.steps>=1)
 const end=scenes[i](final,init.steps-1,()=>{})
 assert(end.title&&end.description&&end.stats.length===3)
 assert.equal(end.error||'', '')
})
test('输入不合法时暂停实验并提供反馈',()=>{
 for(const [i,t] of [[0,'A!'],[19,''],[22,''],[22,'0xff'],[23,'(4']] as const)assert(scenes[i]({...make(defs[i]),text:t},0,()=>{}).error)
})
