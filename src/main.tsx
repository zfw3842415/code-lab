import {createRoot} from 'react-dom/client'
import {StrictMode,useEffect,useLayoutEffect,useState} from 'react'
import './index.css'
import './styles/course-switcher.css'
import './styles/pages.css'
import './styles/reading-music.css'
import {Header,Footer} from './components/Shell'
import Home from './Home'
import {Courses,Labs,Practice,Study} from './Library'
import {Lab,Lesson,Review} from './Lesson'
import {parseRoute} from './routes'
import {Reader} from './reader/Reader'
import {visit} from './store'

function App(){
 const [hash,go]=useState(location.hash)
 const {page,n,u,c,title}=parseRoute(hash)
 useEffect(()=>{
   const sync=()=>go(location.hash)
   window.addEventListener('hashchange',sync)
   return()=>window.removeEventListener('hashchange',sync)
 },[])
 useLayoutEffect(()=>{
   document.title=(title?title+' · ':'')+'编码 · Code Lab'
   window.scrollTo(0,0)
   document.getElementById('main')?.focus({preventScroll:true})
   if(page==='lesson'&&u)visit(u.id)
 },[hash,page,u,title])
 return <>
  <Header page={page}/>
  <main id="main" tabIndex={-1}>{
  page==='home'?<Home/>:
  page==='course'?<Courses track={n} key={hash}/>:
  page==='labs'?<Labs track={n}/>:
  page==='practice'?<Practice track={n}/>:
  page==='me'?<Study/>:
  page==='read'?<Reader page={n}/>:
  page==='lab'&&c?<Lab c={c} key={hash}/>:
  page==='review'&&c?<Review c={c} key={hash}/>:
  (page==='lesson'||page==='quiz')&&u?<Lesson u={u} quiz={page==='quiz'} key={hash}/>:
  <div className="wrap narrow inner empty"><h1>没有找到这个页面</h1><p>可以从目录重新选择章节。</p><a className="primary" href="#/course">打开目录</a></div>}</main>
  <Footer/>
 </>
}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
