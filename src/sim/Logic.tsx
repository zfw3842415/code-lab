import {bin,count,hex,logic,gates,bit,adder,signed} from './model'
import {accent,gold,ink,muted,seq,bitsRow,label,lamp,lever,panel,wire,tap,type SceneFn} from './draw'

const decimal:SceneFn=(s,f)=>{
 const v=s.a+1,shown=String(f?Math.trunc(s.a/10**f)*10**f+v%10**f:s.a).padStart(3,'0')
 const carry=f>0&&v%10**f===0
 return {steps:4,title:!f?'读取原数':['','个位加一','处理十位','处理百位'][f],
 description:!f?'先看每一位对总数的贡献，再将个位增加一。':carry?(f===3?'超出三位范围，最左侧还有一个 1。':'这一列从 9 回到 0，向左边一列送出 1。'):'这一列处理完毕，没有新的进位。更高的数位保持原样。',
 stats:[['加数',s.a+' + 1'],['三位显示',shown],['向外进位',Number(v===1000&&f===3)]],
 art:<>{seq(3).map(i=>{const x=124+i*116,j=3-i,active=f===j
 return <g key={i}>{label(x,22,['百位','十位','个位'][i],active?'active':'soft')}
 {panel(x-47,45,94,110,'',active,18,18)}<g className="roll" key={shown[i]}>{label(x,100,shown[i],active?'active':'strong',52)}</g>
 {label(x,181,shown[i]+' × '+10**(j-1),'soft',15)}{active&&carry&&label(x-57,32,'← 1','warm',16)}</g>})}
 {label(439,104,'+ 1','warm',22)}{f===3&&carry&&label(47,100,'1','warm',37)}</>}
}
const bases:SceneFn=(s,f)=>{
 const base=[2,4,8,16][s.mode],digits=s.a.toString(base).toUpperCase(),idx=digits.length-1-f
 const n=Math.trunc(s.a/(base**f)),r=n%base
 return {steps:digits.length+1,title:idx<0?'反读全部余数':'取第 '+(f+1)+' 个余数',
 description:idx<0?'从最后取得的余数向前读，得到 '+digits+'。试着换一个基数，十进制数量保持不变。':'本次余数 '+r+' 乘以位权 '+base**f+'，贡献 '+r*base**f+'。商进入下一轮。',stats:[['十进制',s.a],['基数',base],['转换结果',digits]],
 art:<>{label(240,28,idx<0?'按位权展开':'商与余数','soft',15)}
 {idx>=0?<>{panel(42,52,99,59,n,true,24)}{label(184,81,'÷ '+base,'strong',23)}{label(237,81,'=','soft',22)}{panel(264,52,78,59,Math.trunc(n/base),false,24)}{label(364,81,'余','soft')}{panel(386,52,58,59,r.toString(base).toUpperCase(),true,24)}</>:label(240,83,digits+'（'+base+' 进制） = '+s.a+'（十进制）','strong',18)}
 {[...digits].map((d,i)=>{const x=240+(i-(digits.length-1)/2)*53;return <g key={i}>{panel(x-22,139,44,43,i<idx?'·':d,i===idx||idx<0,21)}{label(x,201,base**(digits.length-i-1),'soft',13)}</g>})}</>}
}
const parity:SceneFn=(s,f,set)=>{
 const right=s.a^s.b,p=count(s.a)%2,ok=(count(right)+p)%2===0
 return {steps:3,title:['发送字节和校验位','传输中翻转指定位置','检查接收端的奇偶性'][f],description:['原数据有 '+count(s.a)+' 个 1，补上 '+p+' 后为偶数。','掩码中的 1 共 '+count(s.b)+' 个，这些位置的状态会翻转。',ok?(s.b?'虽然通过了偶校验，接收值却已改变。':'字节与发送值一致，偶校验通过。'):'数据和校验位中的 1 总数为奇数，发现错误。'][f],
 stats:[['原始值',s.a],['接收值',right],['校验',ok?'通过':'异常']],
 art:<><rect className="glide" style={{transform:'translateY('+(f*52)+'px)'}} x={12} y={37} width={455} height={44} fill="var(--tone)" rx={10}/>{label(21,20,'发送端 · 校验位 '+p,'soft',15,'start')}{label(35,59,'原','soft')}{bitsRow(s.a,41,undefined,v=>set({a:v}))}
 {label(35,111,'翻','soft')}{bitsRow(s.b,93,undefined,v=>set({b:v}))}
 {label(35,163,'收','soft')}{bitsRow(right,145,f<2?8:0)}
 {label(239,203,f<2?'点按掩码改变出错的位置':(count(right)+p)+' 个 1  ·  '+(ok?'偶数':'奇数'),ok?'active':'warm',16)}</>}
}
const switches:SceneFn=(s,f,set)=>{
 const a=!!s.a,b=!!s.b,c=!!s.c,closed=s.mode===0?a&&b:s.mode===1?a||b:a&&b||c
 const para=s.mode===1,extra=s.mode===2
 const y=s.mode?72:112
 const focus=[[10,80,54,63],[74,41,309,151],[392,63,80,112]][f]
 return {steps:3,title:['判断开关状态','查找完整路径','读出结果'][f],description:['点按 A 或 B 上方的触点，改变支路状态。',s.mode===0?'两只开关必须同时闭合。':para?'上、下支路只需一条闭合。':'C 单独构成一条旁路。串联支路要求 A 与 B 同时闭合。',closed?'至少存在一条从左到右的通路，灯亮。':'没有完整通路，灯灭。'][f],stats:[['A / B',s.a+' / '+s.b],['C',extra?s.c:'未接入'],['输出',Number(closed)]],
 art:<><rect className="glide" x={focus[0]} y={focus[1]} width={focus[2]} height={focus[3]} rx={13} fill="var(--tone)"/>{label(240,19,['A AND B','A OR B','(A AND B) OR C'][s.mode],'strong',17)}
 {panel(14,93,46,38,'1',true,19)}{wire('M60 112H92V'+y+'H'+(para?203:136),true)}
 {lever(para?229:162,y,a,()=>set({a:1-s.a}),'切换 A')}{label(para?229:162,y+23,'A')}
 {para?<>{wire('M255 72H368V112',a)}{wire('M92 112V161H203')}{lever(229,161,b,()=>set({b:1-s.b}),'切换 B')}{label(229,186,'B')}{wire('M255 161H368V112',b)}</>:<>
 {wire('M188 '+y+'H273',a)}{lever(299,y,b,()=>set({b:1-s.b}),'切换 B')}{label(299,y+23,'B')}{wire('M325 '+y+'H368V112',a&&b)}
 {extra&&<>{wire('M92 112V161H203')}{lever(229,161,c,()=>set({c:1-s.c}),'切换 C')}{label(229,186,'C')}{wire('M255 161H368V112',c)}</>}</>}
 {wire('M368 112H413',closed)}{lamp(432,112,closed,22)}{label(431,154,closed?'亮':'灭',closed?'active':'soft')}</>}
}
const gate:SceneFn=(s,f,set)=>{
 const m=s.mode,out=logic(m,s.a,s.b),not=m===5
 return {steps:3,title:['设置逻辑电平','通过 '+gates[m],'核对真值表'][f],description:['点按左侧输入。右边可以直接选择一行真值组合。', ['全部为 1 才输出 1。','至少一个输入为 1 就输出 1。','两个值不同才输出 1。','只有两者同为 1 才输出 0。','两者都为 0 才输出 1。','反转输入 A 的状态。'][m],'高亮行对应当前输入，输出为 '+out+'。'][f],
 stats:[['门型',gates[m]],['输入',not?s.a:s.a+' / '+s.b],['输出',out]],
 art:<><rect className="glide" x={[5,103,315][f]} y={[33,34,3][f]} width={[80,147,157][f]} height={[148,144,211][f]} fill="var(--tone)" rx={12}/>{seq(not?1:2).map(i=>{const v=i?s.b:s.a,y=not?106:69+i*74
 return <g key={i}>{wire('M70 '+y+'H144',!!v)}{tap('切换 '+(i?'B':'A'),()=>set(i?{b:1-v}:{a:1-v}),panel(12,y-20,66,40,(i?'B ':'A ')+v,!!v,18))}</g>})}
 {wire('M213 106H265',!!out)}
 <path d={not?'M138 56L220 106 138 156Z':[0,3].includes(m)?'M136 51H173A55 55 0 0 1 173 161H136Z':'M120 51Q200 51 232 106Q196 161 120 161Q157 106 120 51Z'} stroke={out?accent:ink} strokeWidth="2.6" fill={out?'var(--tone)':'var(--paper)'}/>
 {m===2&&<path d="M109 51Q146 106 109 161" fill="none" stroke={ink} strokeWidth="2.6"/>}
 {m>=3&&<circle cx={not?227:m===3?235:239} cy="106" r="7" fill="var(--paper)" stroke={ink} strokeWidth="2"/>}
 {label(173,106,['AND','OR','XOR','AND','OR','1'][m],'strong',16)}
 {panel(259,86,43,40,out,!!out,22)}
 {label(393,19,not?'A     Q':'A    B    Q','soft',16)}
 {seq(not?2:4).map(i=>{const a=not?i:i>>1,b=i&1,v=logic(m,a,b),selected=s.a===a&&(not||s.b===b)
 return <g key={i}>{tap('选用输入 '+(not?a:a+'、'+b),()=>set({a,b}),panel(323,37+43*i,141,38,not?a+'     '+v:a+'    '+b+'    '+v,selected,17,7),selected)}</g>})}</>}
}
function add(isSub:boolean):SceneFn{return (s,f,set)=>{
 const u=isSub?s.mode:0,{value,carries,m,overflow}=adder(s.a,s.b,u),i=7-f
 const calc=f<8?bit(s.a,f)+bit(m,f)+carries[f]:0
 return {steps:9,title:f===8?'读出八位结果':'处理位 '+f+' · 权重 '+(1<<f),
 description:f===8?(isSub?'按补码解读为 '+signed(value)+'，'+(overflow?'发生有符号溢出。':'没有有符号溢出。'):'低八位为 '+value+'，最高进位为 '+carries[8]+'。'):(f===0&&u?'B 先取反，初始进位设为 1。':'')+bit(s.a,f)+' + '+bit(m,f)+' + '+carries[f]+' = '+calc+'，写 '+calc%2+'，向左进 '+carries[f+1]+'。',
 stats:[['低八位',value],[u?'借位':'进位',u?1-carries[8]:carries[8]],['补码溢出',overflow?'有':'无']],
 art:<>{label(34,26,'进位','soft',14)}{carries.slice(0,8).map((v,j)=><g key={j}>{label(440-j*50,26,j<=f?v:'·',v&&j<=f?'warm':'soft',17)}</g>)}{f===8&&label(34,203,'C₈ = '+carries[8],carries[8]?'warm':'soft',14)}
 {label(34,68,'A','strong')}{bitsRow(s.a,50,undefined,a=>set({a}),i)}
 {label(34,114,u?'~B':'+ B','strong')}{bitsRow(m,96,undefined,b=>set({b:u?255-b:b}),i)}
 <path d="M67 143H463" stroke={muted} strokeWidth="1.5"/>
 {label(34,173,'和','strong')}{bitsRow(value,155,i,undefined,i)}
 {f<8&&<g className="glide" style={{transform:'translateX('+(440-f*50)+'px)'}}><path d="M4 44h-47l7 -6m-7 6 7 6" fill="none" stroke={gold} strokeWidth="2.3" strokeLinecap="round"/></g>}</>}
}}
const clock:SceneFn=(s,f,set)=>{
 const samples=seq(8).map(i=>bit(s.a,7-i))
 const clk=[0,1,1,0,0,1,1,0], edges=[1,5]
 const q:number[]=[]
 for(const [i,c] of clk.entries()){
   const prev=i?q[i-1]:0
   q.push(s.mode===2?edges.includes(i)?1-prev:prev:s.mode?edges.includes(i)?samples[i]:prev:c?samples[i]:prev)
 }
 const lines=[clk,samples,q]
 return {steps:8,title:edges.includes(f)?'时钟上升沿':'时刻 '+f,
 description:s.mode===2?'每次上升沿输出翻转，其他时刻保持。D 端由 Q 的反相反馈驱动。':s.mode===1?(edges.includes(f)?'在上升沿锁存 D = '+samples[f]+'。':'没有新的上升沿，保留上次采样。'):(clk[f]?'使能为 1，Q 跟随 D。':'使能为 0，Q 保持不动。'),
 stats:[['CLK',clk[f]],['D',s.mode===2?1-q[f]:samples[f]],['Q',q[f]]],
 art:<><rect className="glide" style={{transform:'translateX('+(73+48*f)+'px)'}} y={9} width="48" height="198" rx="8" fill="var(--tone)"/>
 {seq(8).map(i=><g key={i}><path d={'M'+(73+i*48)+' 24v156'} stroke="var(--line)" strokeDasharray="4 5"/>{label(97+48*i,193,i,f===i?'active':'soft',14)}</g>)}
 {lines.map((vals,k)=>{const arr=k===1&&s.mode===2?q.map(v=>1-v):vals
 const y=56+57*k
 return <g key={k}>{label(35,y-14,['CLK','D','Q'][k],'strong',17)}
 <path d={arr.map((v,i)=>(i?'V':'M73 ')+(y-29*v)+'h48').join(' ')} stroke={[muted,gold,accent][k]} fill="none" strokeWidth="3" strokeLinejoin="round"/>
 {k===1&&s.mode!==2&&arr.map((v,i)=><g key={i}>{tap('改变时刻 '+i+' 的 D',()=>set({a:s.a^(128>>i)}),<rect x={73+i*48} y={y-38} width="48" height="46" fill="transparent"/>,!!v)}</g>)}</g>})}</>}
}
const byte:SceneFn=(s,f,set)=>{
 const h=s.a>>4,l=s.a&15
 return {steps:3,title:['分成高低两组','先读高四位','合并一个字节'][f],description:['每组各有十六种状态，从最高位往最低位按权展开。','高四位为 '+h+'，对整个字节贡献 '+h*16+'。',h>9||l>9?'至少有一个半字节超过 9，无法表示普通两位 BCD。':'作为十六进制是 0x'+hex(s.a)+'，作为压缩 BCD 是十进制数字 '+h+l+'。'][f],
 stats:[['二进制',bin(s.a)],['十六进制','0x'+hex(s.a)],['十进制',s.a]],
 art:<g transform="translate(-25 0)">{seq(8).map(i=><g key={i}>{label(90+i*50,28,128>>i,'soft',15)}</g>)}
 {bitsRow(s.a,49,undefined,a=>set({a}))}
 {wire('M74 94V106H256V94M165 106V125',f>=1)}{wire('M274 94V106H456V94M365 106V125',f>=2)}
 {panel(74,125,182,46,hex(h,1)+' × 16 = '+h*16,f>=1,18)}{panel(274,125,182,46,hex(l,1)+' × 1 = '+l,f>=2,18)}
 {label(265,198,h*16+' + '+l+' = '+s.a,'strong',19)}</g>}
}
const ram:SceneFn=(s,f,set)=>{
 return {steps:3,title:['提供地址','译码选中一行','数据输出'][f],description:['三位地址 '+bin(s.a,3)+' 选择第 '+s.a+' 行，编号从 0 开始。','每次只选通一行。修改输入后按“写入选中行”，其他行不会改变。','当前输出 0x'+hex(s.data[s.a])+' 来自存储阵列，不取决于尚未写入的数据。'][f],
 stats:[['地址',bin(s.a,3)],['输入','0x'+hex(s.b)],['读回','0x'+hex(s.data[s.a])]],
 art:<>{label(64,38,'地址','soft')}{panel(12,54,105,48,bin(s.a,3),!f,22)}{label(64,136,'待写入','soft')}{panel(12,150,105,43,'0x'+hex(s.b),false,20)}
 {wire('M117 78H131V'+(20+s.a*26)+'H169',true)}
 {wire('M306 '+(20+s.a*26)+'H338V108H368',f>0)}
 {s.data.map((v,i)=><g key={i}>{s.a===i&&<circle cx={150} cy={20+i*26} r={10.5} stroke={gold} fill="var(--paper)" strokeWidth={1.5}/>}{label(150,20+i*26,i,s.a===i?'warm':'soft',15)}
 {tap('选择地址 '+i,()=>set({a:i}),panel(169,8+i*26,137,24,bin(v),s.a===i,16,5),s.a===i)}</g>)}
 {label(407,65,'读回','soft')}{tap('选择下一行',()=>set({a:(s.a+1)%8}),panel(358,82,103,51,'0x'+hex(s.data[s.a]),f===2,21))}
 {label(407,159,'地址 '+s.a,'soft',15)}</>}
}
export default [decimal,bases,parity,switches,gate,add(false),add(true),clock,byte,ram]
