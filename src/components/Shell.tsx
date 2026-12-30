import {ReadingMusic} from './ReadingMusic'
import {useEffect,useState} from 'react'
import {Menu as Hamburger,Search,BookOpen,Home,FlaskConical,Bookmark,PenLine,Monitor,Sun,Moon,SlidersHorizontal,Check,Download,BookText, Github,ArrowUpRight,Settings2} from 'lucide-react'
import {Toaster} from 'sonner'
import {DropdownMenu as Root,DropdownMenuTrigger as Trigger,DropdownMenuContent as Menu,DropdownMenuItem as Item,DropdownMenuLabel as Label,DropdownMenuSeparator as Divider,DropdownMenuRadioItem as Radio,DropdownMenuRadioGroup as Group} from './ui/dropdown-menu'
import {Slider} from './ui/slider'
import {Switch} from './ui/switch'
import {CourseSwitcher, ShelfLink, shelfUrl} from './CourseSwitcher'
import {get,put} from '../store'
import {author,project} from '../site'
import {Modal,SearchDialog} from './Common'

const nav=[['首页','home',Home],['课程目录','course',BookOpen],['实验室','labs',FlaskConical],['练习','practice',PenLine],['我的学习','me',Bookmark]] as const
function Logo(){
 return <a href="#/home" className="brand" aria-label="Code Lab 首页">
 <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
 <rect width="40" height="40" rx="11" fill="#006c55"/><circle cx="12" cy="13" r="4" fill="white"/><rect x="19" y="9" width="14" height="8" rx="4" fill="#ffe48b"/><circle cx="28" cy="27" r="4" fill="white"/><rect x="7" y="23" width="14" height="8" rx="4" fill="white"/></svg>
 <span>Code Lab</span></a>
}
const themes=[['light','浅色',Sun],['dark','深色',Moon],['auto','跟随系统',Monitor]] as const
const themeKey='code-lab.theme'
const setting=(id:string)=>'code-lab.'+id
export const isOffline=()=>typeof document!=='undefined'&&!!document.querySelector('[name=course-edition]')
export function Header({page}:{page:string}){
 const [show,display]=useState(''),[theme,choose]=useState(get(themeKey)||'light')
 const [reduce,reduceMotion]=useState(get(setting('reduce'))==='true'),[size,setSize]=useState(Math.max(15,Math.min(23,Number(get(setting('size')))||17)))
 const [night,setNight]=useState(theme==='dark')
 const here=['lesson','review','course','read'].includes(page)?'course':page==='lab'?'labs':page==='quiz'?'practice':page
 useEffect(()=>{
  const media=matchMedia('(prefers-color-scheme: dark)')
  const apply=()=>{const dark=theme==='dark'||theme==='auto'&&media.matches;setNight(dark)
    document.documentElement.classList.toggle('dark',dark)
    document.querySelector('[name=theme-color]')?.setAttribute('content',dark?'#101715':'#fcfdfb')
  }
  apply();media.addEventListener('change',apply)
  return()=>media.removeEventListener('change',apply)
 },[theme])
 useEffect(()=>{
  document.documentElement.style.setProperty('--reading',size+'px')
  document.documentElement.classList.toggle('reduce',reduce)
 },[reduce,size])
 useEffect(()=>{
  function handler(e:KeyboardEvent){
   if(e.defaultPrevented||document.querySelector('[role=dialog],[data-state=open][role=menu]')||(e.target as HTMLElement)?.closest('input,textarea,[contenteditable]'))return
   if(e.key==='/'||e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();display('search')}
  }
  const hide=()=>display('')
  window.addEventListener('keydown',handler);window.addEventListener('hashchange',hide)
  return()=>{window.removeEventListener('keydown',handler);window.removeEventListener('hashchange',hide)}
 },[])
 const close=()=>display('')
 function switchTheme(t:string){choose(t);put(themeKey,t)}
 return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>跳到正文</a>
 <header className="top"><div className="top-in">
  <div className="cs-trail"><ShelfLink/><Logo/></div>
  <nav aria-label="主导航">{nav.map(([name,key])=><a key={key} href={'#/'+key} aria-current={here===key?'page':undefined}>{name}</a>)}</nav>
  <div className="tools">
   <ReadingMusic/>
   <CourseSwitcher current="code-lab"/>
   <button className="icon" title="搜索课程  /" aria-label="搜索课程" onClick={()=>display('search')}><Search/></button>
   <Root modal={false}>
    <Trigger className="icon theme-toggle" aria-label="切换外观" title="切换外观">{night?<Moon/>:<Sun/>}</Trigger>
    <Menu className="fly appearance" align="end" collisionPadding={10} sideOffset={7}>
     <Label>页面外观</Label><Group value={theme} onValueChange={switchTheme}>{themes.map(([v,t,I])=><Radio value={v} key={v}><I/>{t}</Radio>)}</Group>
    </Menu>
   </Root>
   <Root modal={false}><Trigger className="icon" aria-label="更多选项" title="更多选项"><SlidersHorizontal className="wide-only"/><Hamburger className="narrow-only"/></Trigger>
    <Menu align="end" className="fly extra" collisionPadding={10} sideOffset={7}>
     <div className="mobile-links">{nav.map(([name,key,I])=><Item key={key} asChild><a href={'#/'+key} aria-current={here===key?'page':undefined}><I/>{name}{here===key&&<Check/>}</a></Item>)}<Divider/></div>
     <Item onSelect={()=>requestAnimationFrame(()=>display('settings'))}><Settings2/>阅读设置</Item>
     <Item asChild><a href="#/read/12"><BookText/>原书对读</a></Item>
     {!isOffline()&&<Item asChild><a href="./offline.html" download="编码-交互课程.html"><Download/>下载离线版</a></Item>}
     <Divider/><Item asChild><a href={project} target="_blank" rel="noreferrer"><Github/>项目源码<ArrowUpRight/></a></Item>
    </Menu></Root>
  </div>
 </div></header>
 {show==='search'&&<SearchDialog close={close}/>}
 {show==='settings'&&<Modal title="阅读设置" close={close} cls="prefs">
  <div className="theme-buttons">{themes.map(([v,t,I])=><button key={v} aria-pressed={theme===v} onClick={()=>switchTheme(v)}><I size={18}/>{t}</button>)}</div>
  <label>正文字号 <output>{size} px</output></label><Slider min={15} max={23} step={1} value={[size]} aria-label="正文字号" onValueChange={v=>{setSize(v[0]);put(setting('size'),String(v[0]))}}/>
  <div className="sample">短亮一拍，长亮三拍，这是两个人共同约定的信号。</div>
  <label htmlFor="reduce">减弱动态效果<Switch id="reduce" checked={reduce} onCheckedChange={v=>{reduceMotion(v);put(setting('reduce'),String(v))}}/></label>
  <button className="primary" onClick={close}><Check/>完成</button>
 </Modal>}
 <Toaster theme={night?'dark':'light'} position="bottom-center" duration={2300}/></>
}
export function Footer(){
 return <footer className="wrap"><div><a href={author} target="_blank" rel="noreferrer">课程制作　George · @zfw3842415</a><small>原著 Charles Petzold　《编码》中文第 1 版</small></div>
 <nav><a href={shelfUrl()}>返回书架</a><a href="#/read/12">原书对读</a>{!isOffline()&&<a href="./offline.html" download="编码-交互课程.html">离线版</a>}<a href={project} target="_blank" rel="noreferrer"><Github size={16}/>项目源码</a></nav></footer>
}
