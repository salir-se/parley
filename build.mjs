import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {renderPages} from './pages/render.mjs'
// Card pictures are plain files next to the game code, which keeps the code small and quick to start.
const files={}
fs.mkdirSync('dist/assets',{recursive:true})
fs.writeFileSync('dist/assets/_headers','/*\n  Cache-Control: public, max-age=86400\n  X-Content-Type-Options: nosniff\n')
for(const name of fs.readdirSync('web')){
 if(/^(card-.*\.webp|share-.*\.jpg|icon\.png)$/.test(name)){fs.copyFileSync('web/'+name,'dist/assets/'+name);continue}
 const ext=name.split('.').pop(),binary=['webp','woff'].includes(ext)
 const mime={woff:'font/woff',webp:'image/webp',css:'text/css',html:'text/html',js:'text/javascript',txt:'text/plain'}[ext]
 files['/'+name]=[mime+(binary?'':'; charset=utf-8'),fs.readFileSync('web/'+name,binary?'base64':'utf8'),binary]
}
// Keep all entrypoints on the same release, even in caches that drop query parameters.
const revision='v'+createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0,12)
for(const name of ['/index.html','/ui.js']) files[name][1]=files[name][1].replaceAll('__PARLEY_BUILD__',revision)
for(const name of ['style','mandate','guide']) files['/'+name+'.css'][1]+='\n:root{--'+name+'-build:'+revision+'}'
// Put styles and scripts inside the page. Fetched separately, they can come from two different
// releases for a few minutes after a deploy. The single files stay available for older pages.
const inline=name=>files['/'+name][1].replaceAll('</script','<\\/script')
files['/index.html'][1]=files['/index.html'][1]
 .replace(/<link rel="stylesheet" href="([a-z]+\.css)">/g,(_,name)=>'<style data-from="'+name+'">'+inline(name)+'</style>')
 .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,name)=>'<script data-from="'+name+'">'+inline(name)+'</script>')
// Search pages, one start page per language, robots.txt, sitemap.xml and llms.txt.
const pages=renderPages(files['/index.html'][1])
for(const [path,[mime,text]] of Object.entries(pages))files[path]=[mime,text,false,true]
files['/index.html']=files['/en']
fs.mkdirSync('dist/server',{recursive:true})
fs.cpSync('drizzle','dist/drizzle',{recursive:true})
fs.cpSync('.openai/hosting.json','dist/.openai/hosting.json')
// Write then rename, so suites running in parallel never load a partial bundle.
const partial='dist/server/index.js.'+process.pid
fs.writeFileSync(partial,files['/cases.js'][1]+'\n'+files['/cards.js'][1]+'\n'+files['/game.js'][1]+'\n'+files['/mandate.js'][1]+'\n'+fs.readFileSync('archive.js','utf8')+'\n'+fs.readFileSync('results.js','utf8')+'\n'+fs.readFileSync('ai.js','utf8')+'\n'+fs.readFileSync('server.js','utf8')+'\nconst files='+JSON.stringify(files)+';\nexport default {fetch:handle};')
fs.renameSync(partial,'dist/server/index.js')
