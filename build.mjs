import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {renderPages} from './pages/render.mjs'
// Pictures and fonts are plain files next to the game code, which keeps the code small and quick to start.
// Addresses inside the game carry a version, so browsers can keep a file for a year and still get a new one.
const files={},hash=x=>createHash('sha256').update(x).digest('hex').slice(0,8)
// Test suites build at the same time, so leave files alone that are already right and never show half of one.
function put(to,data){
 if(fs.existsSync(to)&&fs.readFileSync(to).equals(data))return
 fs.writeFileSync(to+'.'+process.pid,data)
 fs.renameSync(to+'.'+process.pid,to)
}
const static_=/\.(avif|webp|woff|jpg|png)$/,year='public, max-age=31536000, immutable',day='public, max-age=86400'
fs.mkdirSync('dist/assets',{recursive:true})
fs.writeFileSync('dist/assets/_headers','/*\n  X-Content-Type-Options: nosniff\n'+[['avif',year],['webp',year],['woff',year],['jpg',day],['png',day]].map(([ext,keep])=>'/*.'+ext+'\n  Cache-Control: '+keep+'\n').join(''))
const names=fs.readdirSync('web').sort(),version={}
for(const name of names.filter(n=>static_.test(n))){
 const from='web/'+name,to='dist/assets/'+name,data=fs.readFileSync(from)
 version[name]=hash(data)
 put(to,data)
}
for(const name of fs.readdirSync('dist/assets'))if(static_.test(name)&&!version[name])fs.rmSync('dist/assets/'+name,{force:true})
const cards=hash(names.filter(n=>/^card-/.test(n)).map(n=>version[n]).join())
const versioned=text=>text.replace(/url\((\/?)([\w-]+\.(?:avif|webp|woff))\)/g,(_,root,name)=>{
 if(!version[name])throw Error('No such file: '+name)
 return 'url('+root+name+'?v='+version[name]+')'
}).replaceAll('__CARDS__',cards)
for(const name of names.filter(n=>!static_.test(n))){
 const mime={css:'text/css',html:'text/html',js:'text/javascript',txt:'text/plain'}[name.split('.').pop()]
 files['/'+name]=[mime+'; charset=utf-8',versioned(fs.readFileSync('web/'+name,'utf8'))]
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
for(const [path,[mime,text]] of Object.entries(pages)){
 const body=versioned(text)
 files[path]=[mime,body,'W/"'+hash(body)+'"']
}
files['/index.html']=files['/en']
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/drizzle',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
for(const name of [...fs.readdirSync('drizzle').map(n=>'drizzle/'+n),'.openai/hosting.json'])put('dist/'+name,fs.readFileSync(name))
// Write then rename, so suites running in parallel never load a partial bundle.
const partial='dist/server/index.js.'+process.pid
fs.writeFileSync(partial,files['/cases.js'][1]+'\n'+files['/cards.js'][1]+'\n'+files['/game.js'][1]+'\n'+files['/mandate.js'][1]+'\n'+fs.readFileSync('archive.js','utf8')+'\n'+fs.readFileSync('results.js','utf8')+'\n'+fs.readFileSync('ai.js','utf8')+'\n'+fs.readFileSync('server.js','utf8')+'\nconst files='+JSON.stringify(files)+';\nexport default {fetch:handle};')
fs.renameSync(partial,'dist/server/index.js')
