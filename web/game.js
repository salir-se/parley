// Canonical rules. Both the Worker and the browser run the same engine.
const prices=deals.map(x=>x[0]),goals=deals.map(x=>x[1])
const initial=(c=0,limit=5)=>({c,limit,meeting:3+Math.floor(Math.random()*Math.min(limit-3,4)),variant:Math.floor(Math.random()*2),log:[],pending:null})
const discount=s=>s.log.at(-1)?.d||0
const price=(s,d=discount(s))=>prices[s.c]*(100-d)/100
const end=s=>s.log.at(-1)?.o===0?1:s.log.at(-1)?.o===3?2:s.log.length>=cap(s)?3:0
const nextCut=s=>Math.min(15,discount(s)+5)
const flags=s=>({known:s.log.some(e=>e.b===0),proof:s.log.some(e=>e.m===2),value:s.log.some(e=>e.m===1),wins:s.log.filter(e=>e.o===1).length})
// Matrix entries add points to progress (or to signature when the buyer commits).
// Rows = seller tactics, columns = buyer responses.
const grid=[[30,2,6,-6,-10],[9,27,0,4,8],[12,10,32,1,16],[1,6,-9,30,18],[-8,-10,-15,2,32]]
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
function pairing(s,m,b,d,pack=pkg(s),sv=s.pending?.sv??face(s,0,m),bv=s.pending?.bv??face(s,1,b)){
 const tone=exchange(s,m,b,sv,bv)
 const {known,proof,value,wins}=flags(s), prior=s.log.at(-1)
 const repeat=Number(prior?.m===m)+Number(prior?.b===b)
 const effective=m===3?d:discount(s)
 const boost=grid[m][b]
 const aligned=known&&(proof||value)
 const pressure=m===4&&!aligned
 const fit=effective>0&&pack===deals[s.c][2]?7:0
 const moment=judgment(s)
 const blocked=s.meeting&&s.log.length+1<s.meeting
 const context=tone.total+moment+fit+(known?7:0)+(proof?10:0)+(value?6:0)+Math.min(wins*4,24)+(s.c>0&&m===2?6:0)+(prior?.b===2&&m===2?9:0)+(prior?.b===3&&m===3?9:0)+(m===3?(effective-discount(s)):0)-8*repeat-(pressure?15:0)
 const risk=blocked?0:clamp(Math.round(-tone.total/3)+(moment<0?8:0)+Math.round(6*5/cap(s))+1+Math.floor(15*s.log.length/cap(s))+repeat*5+(pressure?15:0)+(b===3?4:0)-(m===2?3:0)-(boost>=20?4:0)-Math.min(wins*3,12),cap(s)>10?1:2,42)
 const sign=b===4&&!blocked&&wins>=hurdle(s)?clamp(18+boost+context+effective,3,96-risk):0
 const progress=b===4&&!blocked&&wins>=hurdle(s)?Math.floor((100-risk-sign)*.6):clamp(35+(b===4?-12:boost)+context,5,96-risk)
 return {tone,fit,locked:b===4&&(blocked||wins<hurdle(s)),p:[sign,progress,100-sign-progress-risk,risk],boost,context,pressure,repeat,d:effective}
}
// Buyer policy weights information, proof, savings and willingness to sign.
function policy(s,m,d,sv=s.pending?.sv??face(s,0,m)){
 const {known,proof,value,wins}=flags(s), last=s.log.at(-1),cut=m===3?d:discount(s),ready=(proof||m===2)&&(known||value||wins>0)
 const w=[known?2:m===0?64:20,value?4:m===1?44:15,proof?3:s.c===0?20:34,cut>=goals[s.c]?4:25,ready?30+12*s.log.length+cut+(m===4?50:0):5]
 if(s.log.length===cap(s)-1)w[4]+=100
 if(m===3&&cut>=goals[s.c])w[4]+=22
 const signal=delivery(s,0,m,sv)
 if(signal<0){w[3]-=signal*2;w[0]*=.55;w[4]*=.65}
 if(signal>0){w[m===0?0:4]+=signal;w[3]*=.8}
 if(wins<hurdle(s)||s.log.length+1<s.meeting)w[4]=0
 if(last&&last.b!==4)w[last.b]*=.45
 return percent(w)
}
function percent(values){
 const total=values.reduce((a,b)=>a+b,0),raw=values.map(n=>n*100/total),p=raw.map(Math.floor)
 const order=raw.map((x,i)=>[i,x-p[i]]).sort((a,b)=>b[1]-a[1])
 for(let i=0,left=100-p.reduce((a,b)=>a+b);i<left;i++)p[order[i][0]]++
 return p
}
function forecast(s,m,d,pack=pkg(s),sv=s.pending?.sv??face(s,0,m)){
 const weights=policy(s,m,d,sv)
 return percent([0,1,2,3].map(i=>weights.reduce((sum,w,b)=>sum+w*pairing(s,m,b,d,pack,sv,face(s,1,b)).p[i],0)))
}
const roll=()=>Math.floor(Math.random()*100)
function sample(p,r){let total=0;return p.findIndex(x=>(total+=x)>r)}
function sellerAI(s){
 const {known,proof,value}=flags(s),last=s.log.at(-1)
 const d=discount(s)||goals[s.c],pack=deals[s.c][2]
 const scores=[0,1,2,3,4].map(m=>{
  const [sign,advance,,loss]=forecast(s,m,d,m===3?pack:pkg(s))
  const plan=[known?0:38,value?0:8,proof?0:known||last?.b===2?42:16,last?.b===3&&discount(s)===0?38:0,known&&proof?30:0][m]
  return sign*(s.log.length===cap(s)-1?4:1)+(s.log.length===cap(s)-1?0:advance*.45+plan)-loss-(m===3?d:0)-(m===last?.m?15:0)
 })
 const m=scores.indexOf(Math.max(...scores))
 return {m,d,pack:m===3?pack:pkg(s)}
}
function meetingNow(s){return s.log.length+1===s.meeting&&!s.pending}
function judgment(s){return s.pending?.bonus??s.log.find(e=>e.bonus)?.bonus??0}
function clues(s){return s.log.flatMap(e=>e.hints||[])}
function infer(s){
 const notes=clues(s),sponsor=notes.find(x=>x<2),need=notes.find(x=>x>1)
 return 2*(sponsor??(roll()%2))+((need??(roll()%2))%2)
}
function play(s,i,d,r=roll(),force=null,pack=pkg(s),pitch=null){
 const side=+!!s.pending
 if(!dealt(s,side).includes(i))throw Error("card")
 const v=cardForm(s,side,i)
 i=category(side,i)
 if(end(s)||!Number.isInteger(i)||i<0||i>4)throw Error('move')
 if(!s.pending){
   if(i===3&&(!Number.isInteger(pack)||pack<0||pack>9||![5,10,15].includes(d)||d<discount(s)))throw Error('terms')
   let choice={}
   if(meetingNow(s)){
     if(!Number.isInteger(pitch)||pitch<0||pitch>3)throw Error('pitch')
     const answer=infer(s)
     const bonus=answer===pitch?20:(answer%2===pitch%2||Math.floor(answer/2)===Math.floor(pitch/2))?-6:-18
     choice={pitch,answer,bonus}
   }
   return {...s,pending:{...choice,sv:v,sd:v>=5?face(s,0,i):refill(s,0,i),m:i,pack:i===3?pack:pkg(s),d:i===3?d:discount(s)}}
 }
 const {m,d:cut}=s.pending, {p}=pairing(s,m,i,cut,pkg(s),s.pending.sv,v)
 const o=force??sample(p,r)
 if(!p[o])throw Error('outcome')
 const hints=[]
 if(s.log.length+1<s.meeting){
  const found=clues(s)
  if(!found.some(n=>n<2)&&(m===0||i===0||s.log.length+2===s.meeting))hints.push(roll()%2)
  if(!found.some(n=>n>=2)&&(m===1||m===2||i===1||i===2||s.log.length>0&&i===0))hints.push(2+roll()%2)
 }
 return {...s,pending:null,log:s.log.concat({...s.pending,bv:v,bd:v>=5?face(s,1,i):refill(s,1,i),b:i,o,hints,forced:force!=null})}
}
function rewind(s,k){return {...s,pending:null,log:s.log.slice(0,k)}}
function randomCase(exclude){
 const available=deals.map((_,i)=>i).filter(i=>i!==exclude)
 return available[Math.floor(Math.random()*available.length)]
}

// Wording is distinct from intent. Index zero keeps the original scenario dialogue.
function formsFor(side,card){return !side&&card===0?[0,1,2,3,4]:[0,1,2]}
function delivery(s,side,j,v,m=s.pending?.m){
 if(!v)return 0
 if(v===5)return side?(m===2?18:10):16
 if(v===6)return side?(m===3?19:11):s.log.length+1>=s.meeting&&flags(s).proof?21:6
 const f=flags(s),last=s.log.at(-1),trust=f.known||f.wins>0,proof=f.proof||m===2&&side
 const ready=s.log.length+1>=s.meeting&&f.wins>=hurdle(s)
 if((side?last?.b:last?.m)===j&&(side?last?.bv:last?.sv)===v)return -10
 if(!side){
  if(j===0)return [0,!f.known&&last?.b!==3?9:-6,last?.b===3?14:trust?4:-13,clues(s).length||f.known?11:-8,last?.b===1?6:-14][v]
  if(j===1)return v===1?trust?12:-5:proof?10:-12
  if(j===2)return v===1?last?.b===2||trust?13:-4:f.value?9:-8
  if(j===3)return v===1?last?.b===3||trust&&f.proof?11:-9:ready&&f.proof?8:-15
  return v===1?ready&&proof?-4:10:ready&&proof?13:-16
 }
 if(j===0)return v===1?m===0?13:-4:proof?7:-9
 if(j===1)return v===1?m===1||f.value?12:-4:proof?7:-10
 if(j===2)return v===1?proof?10:4:m===4&&!proof?8:-11
 if(j===3)return v===1?m===3||trust?12:-5:m===3&&proof?7:-15
 return v===1?proof?11:-8:ready&&f.value&&proof?12:-16
}
function exchange(s,m,b,sv,bv){
 const seller=delivery(s,0,m,sv),buyer=delivery(s,1,b,bv,m)
 const friction=sv===2&&bv===2?-12:sv===1&&bv===1&&m===b?6:0
 return {seller,buyer,friction,total:seller+buyer+friction}
}

// Reconstruct hands from the opening deal and draw log, including on rewind.
// No future cards are stored in the room. Sample from those still in the stack.
function dealHands(s){
 return {...s,opening:[0,1].map(i=>[0,1,2,3,4].map(j=>Math.floor(Math.random()*formsFor(i,j).length)))}
}
function face(s,i,j){
 const event=s.log.findLast(e=>(i?e.b:e.m)===j)
 return (i?event?.bd:event?.sd)??s.opening?.[i]?.[j]??0
}
function remaining(s,i,j){
 const pile=formsFor(i,j),used=s.log.filter(e=>(i?e.b:e.m)===j&&(i?e.bv:e.sv)<5)
 const spent=used.slice(used.length-used.length%pile.length).map(e=>i?e.bv:e.sv)
 return pile.filter(v=>!spent.includes(v))
}
function refill(s,i,j,rng=Math.random){
 if(!s.opening)return 0
 const current=face(s,i,j),pile=remaining(s,i,j).filter(v=>v!==current)
 const choices=pile.length?pile:formsFor(i,j).filter(v=>v!==current)
 return choices[Math.floor(rng()*choices.length)]
}

const category=(side,id)=>id<5?id:[[0,4],[1,3]][side][id-5]
function earned(s,i){
 const seen=clues(s),events=s.pending?s.log.concat(s.pending):s.log
 const unlocked=i?[events.some(e=>e.m===2),events.some(e=>e.m===3)]:[seen.some(x=>x<2),seen.some(x=>x>=2)]
 return [5,6].filter(id=>unlocked[id-5]&&!events.some(e=>(i?e.bv:e.sv)===id))
}
function cardForm(s,i,id){return id>=5?id:face(s,i,id)}
function dealt(s,i){return [0,1,2,3,4,...earned(s,i)]}
