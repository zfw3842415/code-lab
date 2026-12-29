import {bin,format,letter,lookup,pulses,bit} from './model'
import {accent,muted,gold,ink,dull,panel,seq,wire,lever,label,lamp,tap,type SceneFn} from './draw'

const flash:SceneFn=(s,f)=>{
 const r=pulses(s.text),u=r.run[f],scope=440/Math.max(1,r.total)
 return {steps:r.run.length+1,duration:(u?u.delay:2)*s.a*100,
 error:!r.msg||/[^a-zA-Z0-9 ]/.test(s.text)?'请输入英文字母、数字或空格。':undefined,
 title:u?(u.char?u.char+' · ':'')+u.reason:'发送完毕',
 description:u?(u.on?'亮灯 ':'保持熄灭 ')+u.delay+' 拍，共 '+u.delay*s.a*100+' 毫秒。'+(u.on?'观察波形中这一段的宽度。':'在接收端用这段停顿判断边界。'):'整条电文共 '+r.total+' 拍。接收方按暗区的长度分开字母和单词。',
 stats:[['电文',r.msg],['总拍数',r.total],['总用时',format(r.total*s.a/10)+' s']],
 art:<>{label(22,24,'发送端','soft',15,'start')}{label(405,24,'接收端','soft',15)}
 {label(22,61,r.msg,'strong',29,'start')}{label(22,95,r.code.length>27?r.code.slice(0,27)+'…':r.code,'active',r.code.length>18?18:24,'start')}
 {lamp(406,80,!!u?.on,30)}
 <path d="M20 164H460" stroke={dull} strokeWidth="2"/>
 {r.run.map(({at,delay,on},i)=><g key={i}><rect x={20+scope*at} y="124" width={delay*scope} height="64" rx="4" fill={f===i?'var(--tone)':'none'}/>
 {on&&<path d={'M'+(20+scope*at)+' 164v-29h'+delay*scope+'v29'} fill="none" stroke={i===f?gold:i<f?accent:muted} strokeWidth={2.5}/>}</g>)}
 <g className="glide" style={{transform:'translateX('+(20+scope*(u?.at??r.total))+'px)'}}><path d="M0 118V177" stroke={gold} strokeWidth="2"/><path d="M-5 115h10l-5 7z" fill={gold}/></g>
 {label(20,202,'0','soft',14,'start')}{label(460,202,r.total+' 拍','soft',14,'end')}</>}
}
const tree:SceneFn=(s,f)=>{
 const chars=bin(s.a,s.b).replaceAll('0','.').replaceAll('1','-')
 const path=chars.slice(0,f)
 const route=Array.from({length:s.b+1},(_,i)=>lookup(chars.slice(0,i)))
 return {steps:s.b+1,title:f?'抵达 '+(route[f]==='—'?'未分配节点':route[f]):'从根出发',description:f?'已读取 '+path+'。'+(f<s.b?'暂时保留节点，下一次点划还可能延长路径。':'码字在此结束。横线占位表示基础字母与数字表没有为它分配字符。'):'遇到点走上枝，遇到划走下枝。图中保留当前路径与每一层旁边的另一个选择。',
 stats:[['完整码字',chars],['当前层',f+' / '+s.b],['本层容量',2**f]],
 art:<>{seq(s.b+1).map(i=>{
 const x=37+i*81, high=i&&chars[i-1]==='.', y=!i?110:high?54:163
 const prev=i<2?110:chars[i-2]==='.'?54:163
 return <g key={i}>{i>0&&[54,163].map((yy,k)=><g key={k}>{wire('M'+(x-60)+' '+prev+' C'+(x-37)+' '+prev+' '+(x-44)+' '+yy+' '+(x-21)+' '+yy,yy===y&&i<=f,i===f)}
 {panel(x-21,yy-21,42,42,lookup(chars.slice(0,i-1)+(k?'-':'.')),yy===y&&i<=f,20,21)}
 {label(x,yy+(k?36:-36),k?'划':'点',i===f&&yy===y?'warm':'soft',14)}</g>)}
 {!i&&panel(16,89,42,42,'根',true,16,21)}</g>
 })}{!f&&label(27,27,'起点','soft',13)}</>}
}
const touch:SceneFn=(s,f,set)=>{
 const prefix=[0,32,60][s.mode]
 const shape=(x:number,n:number,active:boolean)=>seq(6).map(i=>{
 const a=x+Math.floor(i/3)*59,b=56+i%3*55,val=!!bit(n,i)
 const body=<><circle cx={a} cy={b} r={23} stroke={val?accent:dull} strokeWidth="2" fill={val?accent:'var(--paper)'}/><text x={a} y={b} fill={val?'var(--on)':'var(--muted)'} fontSize={16} fontWeight="580" dominantBaseline="central" textAnchor="middle">{i+1}</text></>
 return <g key={i}>{active?tap('点 '+(i+1),()=>set({a:s.a^(1<<i)}),body,val):body}</g>
 })
 return {steps:3,title:['确认前缀','读取六个位置','按状态查表'][f],description:['先检查左边一格。没有前缀时按基础小写字母解释。','点按中间的圆点，比较左列与右列。每个凸点对应一位 1。','同样的图样在不同环境中可能读成不同字符。这里只收录基础英文字母和十个数字。'][f],stats:[['六位串',bin(s.a,6)],['图样编号',s.a],['读作',letter(s.a,s.mode)]],
 art:<><rect className="glide" style={{transform:'translateX('+[17,180,334][f]+'px)'}} width="143" y="26" height="168" rx="16" fill="var(--tone)"/>{label(89,15,'前缀',!f?'active':'soft',14)}{label(252,15,'点按切换','active',14)}{label(405,15,'读作','soft',14)}
 {prefix?shape(60,prefix,false):panel(38,36,103,152,'无',f===0)}
 {shape(223,s.a,true)}{wire('M317 111H351',f===2)}
 {panel(354,64,101,95,letter(s.a,s.mode),f===2,letter(s.a,s.mode).length===1?40:22,16)}
 {label(88,207,['普通','大写','数字'][s.mode],'soft',15)}{label(251,207,bin(s.a,6),'strong',17)}</>}
}
const battery:SceneFn=(s,f,set)=>{
 const on=!!s.c,i=on?s.a/s.b:0
 return {steps:4,title:['读取电源','判断通路','经过负载','回到电源'][f],description:['两条长短不同的线标记电池。电压为 '+s.a+' V。',on?'开关闭合，电流有完整返回路径。':'触点间有间隙。点按开关，比较电流是否恢复。',on?'电流 = '+s.a+' ÷ '+s.b+' ≈ '+format(i)+' A，负载功率约 '+format(i*s.a)+' W。':'开路时灯丝里没有持续电流。','逐步查看的是回路各部分。此处只算稳态，灯丝采用恒定电阻模型。'][f],
 stats:[['电源',s.a+' V'],['电流',format(i)+' A'],['功率',format(i*s.a)+' W']],
 art:<><rect className="glide" x={[40,188,310,116][f]} y={[78,22,54,159][f]} width={[76,86,131,233][f]} height={[66,77,108,34][f]} rx={13} fill="var(--tone)"/>{wire('M76 98V60H204',on)}{wire('M256 60H390V109',on)}{wire('M390 109V177H76V125',on)}
 <path d="M47 99H105M60 122H92" stroke={ink} strokeWidth="5" strokeLinecap="round"/>
 {label(31,98,'+','active')}{label(31,122,'−','soft')}
 {label(125,110,s.a+' V',f===0?'warm':'plain',18,'start')}
 {lever(230,60,on,()=>set({c:1-s.c}),'切换电源开关')}{label(230,83,on?'闭合':'断开',f===1?'warm':'plain')}
 {lamp(390,111,on)}{label(332,114,s.b+' Ω',f===2?'warm':'plain',17,'end')}
 {label(231,200,'返回路径',f===3?'warm':'soft',15)}
 {on&&<path d="M144 53l12 7 -12 7 M253 170l-12 7 12 7" stroke={accent} strokeWidth="3" fill="none"/>}</>}
}
const house:SceneFn=(s,f,set)=>{
 const v=s.mode===2?0:18/(6+s.c),a=!!(s.a&&v),b=!!(s.b&&v)
 return {steps:3,title:['沿甲的线路到乙','沿乙的线路到甲','检查返回路径'][f],description:[a?'甲按下开关，乙的灯亮。':'甲到乙这一路没有持续电流。',b?'乙按下开关，甲的灯亮。':'乙到甲这一路没有持续电流。',['两条支路各有自己的回线。',a&&b?'两路的电流大小相同、方向相反，理想公共回线中的净电流为零。':'两条支路共用理想回线，去程分别计入所设线阻。','回线断开，即使信号开关闭合，灯也没有电流。'][s.mode]][f],
 stats:[['甲灯',format(b?v:0)+' V'],['乙灯',format(a?v:0)+' V'],['每路电源','3 V']],
 art:<>{label(56,21,'甲端','strong')}{label(424,21,'乙端','strong')}
 {wire('M55 109V72H112',a)}{wire('M164 72H425V111',a,!f)}
 {wire('M425 111V151H363',b)}{wire('M311 151H55V109',b,f===1)}
 {lever(138,72,!!s.a,()=>set({a:1-s.a}),'甲端开关')}{lever(337,151,!!s.b,()=>set({b:1-s.b}),'乙端开关')}
 {lamp(381,72,a,20)}{lamp(97,151,b,20)}
 {s.mode===0?<>{wire('M425 102H55',a,f===2)}{wire('M55 118H425',b,f===2)}</>:wire(s.mode===2?'M55 110H212M268 110H425':a&&!b?'M425 110H55':'M55 110H425',a||b,f===2&&a!==b)}
 {label(236,49,'甲 → 乙',!f?'active':'soft')}{label(236,175,'甲 ← 乙',f===1?'active':'soft')}{label(240,203,['两条独立回线','共用理想回线','回线已断开'][s.mode],f===2?'warm':'soft',14)}
 {panel(30,91,51,39,'甲',b)}{panel(399,91,51,39,'乙',a)}</>}
}
const relay:SceneFn=(s,f,set)=>{
 const last=s.a^(s.mode*(s.b%2)),done=f>s.b
 return {steps:s.b+2,title:!f?'输入端':done?'末端响应':'第 '+f+' 级切换',
 description:!f?'输入电平为 '+s.a+'。每一站用自己的电源驱动下一段。':done?'稳定输出为 '+last+'。每级增加一个示意延迟，虚线位置表示尚未判定。':(s.mode?'线圈控制常闭触点，这一级把输入反相。':'常开触点跟随输入，用本地电源重建电平。'),
 stats:[['输入',s.a],['延迟',s.b+' 级'],['稳定输出',last]],
 art:<>{label(42,52,'输入','soft')}{label(437,52,'灯泡','soft')}{tap('改变输入',()=>set({a:1-s.a}),panel(16,89,48,46,s.a,true,21))}
 {seq(s.b).map(i=>{const gap=331/s.b,x=72+(i+.5)*gap,energized=s.a^(s.mode*(i%2)),out=energized^s.mode
 return <g key={i}>{wire('M'+(x-gap/2-9)+' 112H'+(x-30),f>=i&&!!energized,f===i)}
 {wire('M'+(x+30)+' 112H'+(x+gap/2),f>i&&!!out,f===i+1)}
 {panel(x-30,80,60,64,f>i?out:'·',f>i&&!!out,25)}
 <path d={'M'+(x-22)+' 63q5 -14 11 0t11 0t11 0t11 0'} fill="none" stroke={f>=i&&energized?accent:muted} strokeWidth="2.4"/>
 {label(x,165,'K'+(i+1),f===i+1?'warm':'soft',15)}</g>})}
 {wire('M403 112H430',done&&!!last)}{lamp(437,112,done&&!!last,20)}
 {label(240,198,s.mode?'每级反相':'逐级传递','soft',15)}</>}
}
export default [flash,tree,touch,battery,house,relay]
