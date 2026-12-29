import {checkMusic,musicFiles} from './music.mjs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,lstatSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'

const audioBytes=checkMusic()
const root=fileURLToPath(new URL('../',import.meta.url))
const dist=resolve(root,'dist')
const files=readdirSync(dist,{recursive:true}).map(p=>p.replaceAll('\\','/')).filter(f=>!lstatSync(resolve(dist,f)).isDirectory())
const required=[...musicFiles,'index.html','.nojekyll','offline.html','THIRD_PARTY_NOTICES.txt']
const checked=(path,limit)=>{
 assert.ok(!lstatSync(path).isSymbolicLink(),path)
 const bytes=readFileSync(path)
 assert(bytes.length<limit,'Unexpected file size '+path)
 const content=bytes.toString('utf8')
 if(path.endsWith('.html'))assert(!/<script\s+id="local-book"/i.test(content),'Embedded document in '+path)
 const privateData=/JVBERi0xLj[A-Za-z0-9+/]{64}|[A-Z]:[\\/]+Users[\\/]+Administrator|BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY|github_pat_[\w]{36,}|gh[pousr]_[\w]{36}/i
 assert(!privateData.test(content),'Unexpected private content in '+path)
 return content
}
for(const file of required)assert(files.includes(file),file)
for(const f of files){
 assert(required.includes(f)||/^assets\/[\w.-]+\.(js|css|woff2)$/.test(f),f)
 checked(resolve(dist,f),4200000+(f==='offline.html'?audioBytes:0))
}
const html=readFileSync(resolve(dist,'index.html'),'utf8')
let bytes=0
for(const [,f] of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)){
 assert(files.includes(f),f)
 assert(!/^(assets\/)?(pdf|decoder)-/.test(f),'Reader should load on demand')
 bytes+=gzipSync(readFileSync(resolve(dist,f))).length
}
assert(bytes>1000&&bytes<330000,'Startup transfer '+bytes)
const offline=readFileSync(resolve(dist,'offline.html'),'utf8')
const readerFile=files.find(f=>/^assets\/decoder-[\w-]+\.js$/.test(f))
assert(readerFile,'Missing on-demand PDF decoder')
const reader=readFileSync(resolve(dist,readerFile),'utf8')
for(const name of ['jbig2.wasm','openjpeg.wasm']){
 const wasm=readFileSync(resolve(root,'node_modules/pdfjs-dist/wasm',name)).toString('base64')
 for(const [edition,content] of [['online',reader],['offline',offline]]){
  assert(content.includes('wasmUrl/'+name)&&content.includes(wasm),'Missing '+name+' in '+edition+' reader')
 }
}
assert(offline.includes('name="course-edition" content="offline"'))
assert(!/<script\s+[^>]*\bsrc=|<link\s+[^>]*(?:stylesheet|modulepreload)/i.test(offline.slice(0,offline.indexOf('<script type="module">'))))
for(const slug of ['cs-labs','kernel-lab','csapp-lab','dragon-book-lab','container-lab','code-lab'])assert(offline.includes(slug),slug)
assert(offline.includes('https://github.com/zfw3842415/code-lab'))
const source=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean)
for(const f of ['src/main.tsx','src/course/index.ts','src/sim/config.ts','AGENTS.md','README.md','SOURCES.md'])assert(source.includes(f),f)
for(const f of source){
 assert(!/^(tmp|dist|node_modules|coverage)\/|\.(pdf|log|zip|exe|key|pem|local\.html)$|^\.env/i.test(f),f)
 checked(resolve(root,f),1500000)
}
console.log(source.length,'source files,',files.length,'public files,',bytes,'bytes compressed entry assets, PDF-free release.')
