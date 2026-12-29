import {hex,bin,cpu,utf,chain,compile,f32,bit,copyAt,count} from './model'
import {accent,ink,muted,gold,seq,wire,panel,label,tap,type SceneFn} from './draw'
const machine:SceneFn=(s,f)=>{
 const {rows,list}=cpu(s),r=rows[f]
 return {steps:rows.length,title:r.phase+' · '+r.op,description:r.note,stats:[['PC',r.pc],['累加器',r.acc],['零标志',Number(r.zero)]],art:<>
 {label(84,19,'指令存储器','soft',15)}
 {list.map((v,i)=><g key={i}>{label(32,51+i*35,String(i).padStart(2,'0'),r.pc===i?'warm':'soft',15)}
 {panel(56,36+i*35,129,31,v,r.pc===i,15,6)}</g>)}
 {wire('M185 '+(51+r.pc*35)+'H204V62H229',true)}
 {panel(227,36,89,53,'PC '+r.pc,true,18)}
 {wire('M316 62H342',r.phase==='执行')}{label(397,19,'累加器','soft',15)}
 {panel(342,36,111,53,'A  '+r.acc,r.phase==='执行',20)}
 {label(268,117,'标志','soft',15)}{panel(230,136,79,43,'Z '+Number(r.zero),r.zero)}
 {wire('M397 89V136',r.out!==null)}{panel(339,136,116,43,r.out===null?'—':'0x'+hex(r.out),r.out!==null,20)}
 {label(397,197,'RAM [F0]','soft',14)}</>}
}
const chip:SceneFn=(s,f)=>{
 const n=s.a*s.b,per=1<<s.mode
 return {steps:s.a+1,title:f?'通过第 '+f+' 级逻辑':'输入就绪',description:f===s.a?'最长路径经过 '+s.a+' 级，用时 '+s.a*s.c+' ns。封装数按总门数除以每片门数向上取整。':'各行同时推进。这里忽略布线延迟，各级按设定的 '+s.c+' ns 估算。',
 stats:[['总门数',n],['封装',Math.ceil(n/per)+' 片'],['累计用时',f*s.c+' ns']],
 art:<>{seq(s.b).map(j=>{const y=100+(j-(s.b-1)/2)*54
 return <g key={j}>
 {seq(s.a).map(i=>{const x=90+(i+(5-s.a)/2)*75
 return <g key={i} transform={'translate('+x+' '+y+')'}>{wire('M-42 0H-23',f>=i,f===i)}{wire('M22 0H35',f>i,f===i+1)}
 <path d="M-22 -18H3a18 18 0 1 1 0 36H-22Z" stroke={f>i?accent:muted} fill={f>i?'var(--tone)':'var(--paper)'} strokeWidth="2"/>
 {label(0,0,i+1,f>i?'active':'soft',15)}</g>})}
 </g>})}
 {label(240,15,'平行支路 × '+s.b,'soft',14)}
 {seq(s.a).map(i=><g key={i}>{label(90+(i+(5-s.a)/2)*75,197,(i+1)*s.c+'ns',i<f?'active':'soft',14)}</g>)}</>}
}
const micro:SceneFn=(s,f)=>{
 const addr=hex(s.a)+hex(s.b),hi=hex(s.a),lo=hex(s.b)
 return {steps:4,title:['识别操作码','读第一个地址字节','拼出有效地址','从内存装入 A'][f],
 description:['两种指令的目的都是取一个字节，但各自的机器码不同。','8080 先读低字节 '+lo+'，6800 先读高字节 '+hi+'。','地址字段顺序相反，重组后都指向 0x'+addr+'。','两者读到同一个值 0x'+hex(s.c)+'。地址指向位置，内容由内存决定。'][f],
 stats:[['有效地址','0x'+addr],['该处字节','0x'+hex(s.c)],['装入 A',f===3?s.c:'等待']],
 art:<>{['操作码','地址 1','地址 2'].map((name,i)=><g key={i}>{label(119+i*72,26,name,'soft',14)}</g>)}
 {[['3A',lo,hi],['B6',hi,lo]].map((row,j)=><g key={j}>
 {label(44,69+89*j,j?'6800':'8080','strong',17)}
 {row.map((v,i)=><g key={i}>{panel(87+i*72,48+89*j,64,43,v,i===f,21)}</g>)}
 {wire('M295 '+(69+j*89)+'H320V113H351',f>=2)}
 </g>)}
 {wire('M191 91 L263 137 M263 91L191 137',f===1||f===2,false,1.8)}
 {label(405,61,'0x'+addr,'soft',16)}{panel(351,87,111,52,f<3?'RAM':'A ← '+hex(s.c),f>=2,18)}
 {label(188,201,'指令流按地址递增 →','soft',14)}</>}
}
const chars:SceneFn=(s,f)=>{
 const data=utf(s.text),c=data[f],error=c?undefined:'请至少输入一个字符。'
 return {steps:Math.max(1,data.length),title:c?'第 '+(f+1)+' 个码点':'输入文本',error,
 description:c?(c.cp<128?'当前字符位于 ASCII 范围，UTF-8 只需要一个字节。':'当前码点由 '+c.bytes.length+' 个字节表示。后续字节都以 10 开头。'):'请在输入区键入字符。',
 stats:[['码点数',data.length],['UTF-8 字节',data.flatMap(x=>x.bytes).length],['UTF-16 单元',s.text.length]],
 art:c?<>{data.map((d,i)=><g key={i}>{panel(220+(i-(data.length-1)/2)*53,13,40,39,d.char===' '?'␣':d.char,f===i,20)}</g>)}
 {wire('M'+(240+(f-(data.length-1)/2)*53)+' 52V67H240V83',true)}
 {panel(167,81,146,40,'U+'+hex(c.cp,4),true,19)}
 {c.bytes.map((v,i)=>{const x=240+(i-(c.bytes.length-1)/2)*113
 return <g key={i}>{wire('M240 121V136H'+x+'V149')}{panel(x-43,148,86,34,hex(v),false,20)}{label(x,202,bin(v),'soft',15)}</g>})}</>:null}
}
const bus:SceneFn=(s,f)=>{
 const names=['RAM','显存','键盘'],write=!!s.mode,blocked=write&&s.a===2
 const addr=['0','8','F'][s.a]+'00'+s.b,val=write?s.c:(s.a===0?s.data[s.b]:s.a===1?65+s.b:28+s.b)
 return {steps:4,title:['地址稳定','激活片选','数据传输','释放数据线'][f],
 description:['高位选出 '+names[s.a]+'，低三位给出示意窗口内偏移 '+s.b+'。','其他设备的数据端处于高阻态。图中模拟每个区域的前八个地址。',blocked?'键盘在这个模型中是只读端口，写入被忽略。':(write?'处理器向设备写出':'设备向处理器送来')+' 0x'+hex(val)+'。','传输完成，输出端回到高阻态。每次演示从示例存储内容开始。'][f],
 stats:[['地址','0x'+addr],['方向',write?'写':'读'],['数据线',f===2?'0x'+hex(val):'Z']],
 art:<>{panel(13,65,104,84,'CPU',f<3,21)}
 {seq(3).map(i=>{const y=45+64*i;return <g key={i}>{wire('M308 107V'+y+'H360',s.a===i&&f>=1&&f!==3)}
 {panel(357,y-22,111,44,names[i],s.a===i&&f>=1&&f!==3,17)}</g>})}
 {wire('M117 77H270V107H308',f===0||f===1)}{wire('M117 109H308',f===1||f===2)}
 {wire(write?'M117 143H287V111H308':'M308 111H287V143H117',f===2)}
 {label(196,55,'地址 '+addr,'soft',15)}{label(190,94,write?'写信号':'读信号','soft',14)}
 {label(195,164,f===2?(write?'→ ':'← ')+hex(val):'Z',f===2?'active':'soft',18)}
 {label(239,202,'Z 表示高阻态','soft',14)}</>}
}
const file:SceneFn=(s,f,set)=>{
 const {list,end,cycle,normal}=chain(s.data,s.a),v=list[f],last=f===list.length
 const note=normal?'遇到结束标记，文件读取完毕。':cycle?'下一簇 '+end+' 已经读过。检测到循环，停止读取。':'指针落入空闲区域，文件链不完整。'
 return {steps:list.length+1,title:last?normal?'正常结束':cycle?'发现循环':'空闲簇异常':'读取簇 '+v,
 description:last?note:'查表项 '+v+'，'+(s.data[v]===-1?'指向文件末尾。':s.data[v]===-2?'这里被标成空闲。':'下一簇是 '+s.data[v]+'。'),
 stats:[['起点',s.a],['已访问',Math.min(f+1,list.length)],['结构',normal?'完整':cycle?'成环':'异常']],
 art:<>{label(24,21,'点选簇号，再编辑它的后继','soft',15,'start')}
 {seq(6).map(i=>{const n=i+2,x=22+i*74,h=s.data[n]
 return <g key={i}>{tap('编辑簇 '+n,()=>set({b:n,c:h===-1?0:h===-2?7:h-1}),<>{panel(x,40,64,69,'',v===n)}{label(x+32,59,n,s.b===n?'warm':'strong',20)}{label(x+32,89,h===-1?'结束':h===-2?'空闲':'→ '+h,'soft',15)}</>,s.b===n)}
 {s.b===n&&<path d={'M'+(x+9)+' 116h46'} stroke={gold} strokeWidth="3" strokeLinecap="round"/>}</g>})}
 {label(24,139,'读取次序','soft',14,'start')}{list.map((n,i)=><g key={i}>{i>0&&wire('M'+(i*64-2)+' 179h25',i<=f)}{panel(22+i*64,159,42,40,i<=f?n:'·',i<=f,19)}</g>)}
 {label(442,179,last?(normal?'结束':'错误'):'…',normal?'active':'warm',16)}</>}
}
const float:SceneFn=(s,f)=>{
 const x=f32(Number(s.text)),bits=bin(x.word,32),exp=x.e===0?-126:x.e-127
 const ok=/^[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|Infinity)$|^NaN$/i.test(s.text.trim())&&(!Number.isNaN(Number(s.text))||s.text.trim()==='NaN')
 return {steps:4,title:['读取符号','取出指数字段','取出尾数字段','解读单精度结果'][f],error:!ok?'输入有效的十进制数、Infinity 或 NaN。':undefined,
 description:[x.sign?'符号位为 1，数值带负号。':'符号位为 0。',x.e===255?'指数全为 1，要结合尾数字段识别特殊值。':x.e===0?'指数域为 0，按零或次正规数解释。':'实际指数为 '+x.e+' − 127 = '+exp+'。','存入的尾数整数为 '+x.m+'。'+(x.e&&x.e<255?'有效数还有省略的前导 1。':'这里不使用规格化数的隐含 1。'),'将输入舍入为 binary32，得到 '+(Object.is(x.value,-0)?'−0':x.value)+'。'][f],
 stats:[['位模式',ok?'0x'+hex(x.word,8):'—'],['类别',ok?x.kind:'—'],['指数域',ok?x.e:'—']],
 art:ok?<>{label(240,28,'0x'+hex(x.word,8),'strong',25)}
 {[[12,0,1,'符号'],[91,1,9,'指数'],[250,9,32,'尾数']].map((row,j)=>{const [a,b,c,t]=row as [number,number,number,string],w=[69,149,217][j]
 const chars=bits.slice(b,c)
 return <g key={j}>{label(a+w/2,67,t+' · '+(c-b),j===f?'active':'soft',14)}
 {panel(a,85,w,71,'',f===j)}
 {label(a+w/2,j===2?107:120,j===2?chars.slice(0,12):chars,f===j?'active':'plain',j===0?24:16)}
 {j===2&&label(a+w/2,134,chars.slice(12),f===2?'active':'plain',16)}</g>})}
 {label(240,190,x.kind==='规格化数'?(x.sign?'−':'')+'(1 + '+x.m+' / 2²³) × 2 ^ '+exp:x.kind,'strong',17)}</>:null}
}
const code:SceneFn=(s,f)=>{
 const r=compile(s.text),v=r.rows[f]
 const start=Math.max(0,Math.min(f-2,r.rows.length-5)),stack=v?.stack??[]
 const top=188-34*(Math.min(5,stack.length)-1)
 return {steps:Math.max(1,r.rows.length),error:r.error,title:v?.op??'等待输入',description:v?.note??r.error,
 stats:[['指令数',r.rows.length],['栈深',stack.length],['结果',r.result??'—']],
 art:<>{label(105,18,'指令流','soft',15)}{label(372,18,'操作数栈','soft',15)}
 {r.rows.slice(start,start+5).map((row,i)=><g key={i}>{label(25,53+35*i,start+i,'soft',14)}{panel(44,37+i*35,156,31,row.op,f===i+start,16,6)}</g>)}
 {wire('M200 '+(53+(f-start)*35)+'H238V'+top+'H287',true)}
 <g className="glide" style={{transform:'translateY('+top+'px)'}}><path d="M280 -6L288 0L280 6" stroke={accent} fill="none" strokeWidth="2.5" strokeLinecap="round"/></g>
 <path d="M298 36V207H452V36" fill="none" stroke={muted} strokeWidth="2"/>
 {stack.slice(-5).reverse().map((n,i,ls)=><g key={ls.length-i} className="roll">{panel(304,172-34*(ls.length-i-1),142,31,n,!i,18,7)}</g>)}
 {stack.length>5&&label(264,204,'+'+(stack.length-5),'soft',15)}</>}
}
const paint:SceneFn=(s,f,set)=>{
 const row=s.data[f],runs=bin(row).match(/0+|1+/g)??[]
 return {steps:8,title:'读取第 '+(f+1)+' 行',description:'本行位串 '+bin(row)+'，首段是 '+(row>127?'亮':'暗')+'，各段长度为 '+runs.map(x=>x.length).join('、')+'。点按左侧画板即可改写对应字节。',
 stats:[['单色容量','8 B'],['亮点',s.data.reduce((n,r)=>n+count(r),0)+' / 64'],['游程',runs.length+' 段']],
 art:<>{s.data.map((v,i)=><g key={i}>{seq(8).map(j=>{const on=!!bit(v,7-j)
 return <g key={j}>{tap('第 '+(i+1)+' 行第 '+(j+1)+' 列',()=>set({data:copyAt(s.data,i,v^(128>>j))}),<rect x={28+j*25} y={11+i*25} width="24" height="24" rx="3" fill={on?accent:'var(--panel)'} stroke="var(--wire)" strokeWidth=".65"/>,on)}</g>})}
 {label(317,23+i*25,bin(v),i===f?'active':'soft',16)}
 {label(429,23+i*25,'0x'+hex(v),i===f?'warm':'plain',16)}</g>)}
 <g className="glide" pointerEvents="none" style={{transform:'translateY('+(f*25)+'px)'}}><rect x="25" y="10" width="205" height="26" rx="5" stroke={gold} strokeWidth="2.5" fill="none"/>
 <path d="M232 23h23l-6 -5m6 5 -6 5" stroke={gold} strokeWidth="2" fill="none"/></g>
 <path d="M382 10v199" stroke={ink} opacity={.2}/></>}
}
export default [machine,chip,micro,chars,bus,file,float,code,paint]
