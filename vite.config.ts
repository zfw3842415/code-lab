import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'
import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({mode})=>{
 const offline=mode==='offline'
 return {
   base:'./',plugins:[react(),tailwind()],
   resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},
   server:{fs:{deny:['.env','.env.*','*.{crt,pem,key,pfx,pdf,zip}','**/.git/**','**/tmp/**','**/*.local.html']}},
   build:{outDir:offline?'tmp/standalone':'dist',target:'es2022',assetsInlineLimit:offline?380000:12000,cssCodeSplit:false,
    modulePreload:offline?false:{polyfill:false},chunkSizeWarningLimit:offline?6300:3000,
    rollupOptions:{output:offline?{inlineDynamicImports:true}:{manualChunks(id:string){
      if(id.includes('pdfjs-dist')||id.includes('.css')||id.includes('.woff'))return
      if(id.includes('/node_modules/'))return 'ui'
    }}}}
 }
})
