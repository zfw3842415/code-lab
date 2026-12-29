import {bin,copyAt,hex,type State,type Change} from './model'
import {SelectBox} from '../components/Common'

const examples:Record<number,{values:string[];note:string}>={
 1:{values:['SOS','E E','CODE'],note:'比较 EE 和 E E。多一个空格，灯要多熄灭几拍？'},
 20:{values:['A中','€','😀','e\u0301'],note:'换成表情或带组合重音的字母，比较码点、字节和 UTF-16 单元的数量。'},
 23:{values:['0.1','-0','1e-42','Infinity','NaN'],note:'先比较 0 与 −0，再看次正规数与无穷的指数字段。'},
 24:{values:['9-2*3','(9-2)*3','8-3-2'],note:'保持数字的顺序，改变括号的位置。观察第一条运算指令和最终结果。'}
}
export function Examples({n,s,change}:{n:number;s:State;change:Change}){
 const ex=examples[n]
 if(!ex)return null
 return <div className="samples full">
  <div aria-label="示例输入" role="group">{ex.values.map(v=>
    <button key={v} type="button" aria-pressed={s.text===v} onClick={()=>change({text:v})}>{v}</button>
  )}</div><p>{ex.note}</p>
 </div>
}

export function PixelRow({s,f,seek,change}:{s:State;f:number;seek:(v:number)=>void;change:Change}){
 const word=s.data[f]
 return <div className="pixel-row full">
  <div><SelectBox value={f} onChange={seek} name="编辑点阵行" options={s.data.map((_,i)=>'第 '+(i+1)+' 行')}/><output>{'0x'+hex(word)}</output></div>
  <div className="binary" aria-label="逐位编辑当前行" role="group">
    {[...bin(word)].map((v,i)=><button type="button" key={i} aria-label={'第 '+(f+1)+' 行第 '+(i+1)+' 列像素'} aria-pressed={v==='1'} onClick={()=>change({data:copyAt(s.data,f,word^(128>>i))})}>{v}</button>)}
  </div>
 </div>
}
