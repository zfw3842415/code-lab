import {byId,chapters,tracks} from './course'
import {book} from './site'
const pages:Record<string,string>={home:'',course:'课程目录',lesson:'小节',lab:'实验',labs:'实验室',review:'本章回顾',quiz:'随堂练习',me:'我的学习',practice:'练习',read:'原书对读',missing:'找不到页面'}
export function parseRoute(hash:string){
 const parts=hash.replace(/^#\/?/,'').replace(/\/$/,'').split('/')
 let page=parts[0]||'home'
 const id=parts[1]??'',n=Number(id),u=byId.get(id),c=chapters[n-1]
 if(parts.length>2||!Object.hasOwn(pages,page))page='missing'
 else if(page==='lesson'||page==='quiz'){if(!u)page='missing'}
 else if(page==='course'||page==='practice'||page==='labs'){if(id&&(!/^\d+$/.test(id)||n<1||n>tracks.length))page='missing'}
 else if(page==='lab'||page==='review'){if(!/^\d+$/.test(id)||!c)page='missing'}
 else if(page==='read'){if(!/^\d+$/.test(id)||n<1||n>book.count)page='missing'}
 else if(id)page='missing'
 const title=page==='lab'?c.lab:page==='review'?c.title+' · 回顾':u&&page!=='missing'?u.title:pages[page]
 return {page,n,u,c,title}
}
