// Shared by the browser and the room Worker. Only redacted state may leave a live room.
const suits=[0,1,2,3,4],which=id=>Math.floor(id/10)
function shuffle(a,r=Math.random){
 a=a.slice()
 for(let n=a.length;n>1;n--){const j=Math.floor(r()*n);[a[n-1],a[j]]=[a[j],a[n-1]]}
 return a
}
// Ten cards a stack. Matches recorded before that keep their six.
const DECK=10
function dossier(i,r=Math.random,x=PLAIN,size=DECK){
 const draw=suits.map(j=>shuffle([...Array(size).keys()].map(x=>10*j+x),r))
 const hand=draw.map(p=>p.splice(0,3+Math.floor(r()*3)))
 return {hand,draw,bonus:[],earned:[],stars:[],intel:[],reveals:[],money:oneOf(x.money[i],r),risk:oneOf(x.riskMax[i],r),trust:oneOf(x.trustMin[i],r),priority:Math.floor(r()*2)}
}
const oneOf=(a,r)=>a[Math.floor(r()*a.length)]
// The bonus round is random, but a buyer in a rush wants it early.
const bonusBy=(limit,r,x)=>Math.min(limit,x.latest,3+Math.floor(r()*Math.min(limit-2,5)))
// Recordings made before stories had their own rules have no story mark and use the plain ones.
function mission(c,limit=10,r=Math.random,plain=false){
 const x=plain?PLAIN:storyRules(c),size=plain?6:DECK,secret=[dossier(0,r,x,size),dossier(1,r,x,size)]
 for(const p of secret)p.by=bonusBy(limit,r,x)
 return {edition:3,...(plain?{}:{story:1,cards:1}),c,limit,secret,openingHands:structuredClone(secret),rollTape:[],turn:0,log:[],risk:[...x.risk],trust:[...x.trust],crisis:[false,false],rate:100,term:0,seen:[false,false,false,false,false],signed:false,over:'',event:0,
 surprise:{when:3+Math.floor(r()*3),type:oneOf(x.events,r)},count:[0,0]}
}
function visible(s,i){
 if(!s.edition)return s
 // A match ID claims a leaderboard entry, so each seat only ever receives its own.
 if(s.matchid)s={...s,matchid:s.matchid.map((id,j)=>j===i?id:null)}
 if(s.over)return s
 const q=s.secret[1-i]
 const facts=[q?.money,q?.priority,q?.risk,q?.by].map((x,n)=>s.secret[i].intel.includes(n)?(x??s.secret[i].facts?.[n]):null)
 return {...s,openingHands:null,rollTape:null,canAccept:s.canAccept??(s.log.at(-1)?.kind===4&&!gates(s).length),secret:s.secret.map((p,j)=>j===i?{...p,facts,draw:p.draw.map(a=>a.slice().sort((x,y)=>x-y))}:null),surprise:null}
}
const cash=(s,x=s.rate)=>Math.round(prices[s.c]*x/100)
const catalog=p=>p.hand.flat().concat(p.bonus)
function gates(s){
 const blockers=[]
 for(let i=0;i<2;i++){
  const p=s.secret[i]
  if(!p)continue
  if(i?s.rate>p.money:s.rate<p.money)blockers.push(i?'budget':'floor')
  if(s.risk[i]>p.risk)blockers.push(i?'security':'delivery')
  if(s.trust[i]<p.trust)blockers.push('trust')
 }
 if(!s.seen[2])blockers.push('proof')
 if(!s.seen[3])blockers.push('offer')
 return blockers
}
// Good negotiators ask before they talk price. Each side earns this on its own turns.
function askedFirst(s,i){
 const own=s.log.filter(e=>e.i===i),q=own.findIndex(e=>isQuestion(i,e.id)),p=own.findIndex(e=>e.kind===3)
 return q>=0&&(p<0||q<p)
}
// Leaving is a good result when no price could have worked. Points reward finding out first.
const goodWalk=s=>s.over==='walk'&&!!s.story&&!!s.secret?.[0]&&!!s.secret[1]&&!canAgree(s.secret[0].money,s.secret[1].money)
function walkPoints(s){
 const by=s.log.at(-1).i,knew=s.secret[by].intel.includes(0)
 return Math.round((knew?55:15)+(askedFirst(s,by)?20:0)+25*Math.min(s.trust[0],s.trust[1])/100)
}
function scoreDeal(s){
 if(goodWalk(s))return {share:[0,0],gain:[0,0],total:0,points:walkPoints(s)}
 if(!s.signed)return {share:[0,0],gain:[0,0],total:0,points:0}
 const [a,b]=s.secret
 const gain=[s.rate-a.money,b.money-s.rate].map((x,i)=>cash(s,x+2+(s.term===s.secret[i].priority?5:0)+(s.seen[1]?3:0)+(s.trust[i]>=65?2:0)+(s.log.length<=2*s.secret[i].by?3:0)))
 const total=gain[0]+gain[1],seller=Math.round(100*gain[0]/total)
 const points=Math.round(20*[0,1].filter(i=>askedFirst(s,i)).length+25*total/cash(s,b.money-a.money+30)+20*(1-Math.abs(50-seller)/50)+5*Math.min(1,8/Math.max(1,s.count[0]+s.count[1]))+10*(s.trust[0]+s.trust[1])/200)
 return {share:[seller,100-seller],gain,total,points:Math.max(0,points-TRICK_COST*tricks(s).length)}
}
const tricks=s=>s.cards?s.log.filter(e=>e.id<50&&isTrick(e.i,e.id)):[]
function outcomeState(s){
 const {trust,risk,rate,term,crisis,count,seen,over}=s
 return {trust:[...trust],risk:[...risk],rate,term,crisis:[...crisis],count:[...count],seen:[...seen],over}
}
// Offering a discount (seller card 4) is not a real question.
const isQuestion=(i,id)=>id<20&&!(i===0&&(id===4||isTrick(i,id)))
// The one rule that makes each situation different. It is part of the numbers on the card,
// so a player always sees it before playing.
function storyTwist(s,i,id,rx,term,rate){
 if(!s.story)return null
 const kind=stories[s.c][0],j=which(id),said=k=>s.log.some(e=>e.i===i&&(k===0?isQuestion(i,e.id):e.kind===k&&!(s.cards&&ruleOf(i,e.id)?.weak)))
 if(kind===STRETCHED)return i===0&&rx===0?{mine:8}:null
 if(i!==0)return null
 const asksForSomething=j===3||j===4
 if(kind===BURNED&&asksForSomething&&!said(0))return {trust:-12}
 if(kind===BARGAIN&&j===3&&!s.log.some(e=>e.i===0&&(isQuestion(0,e.id))))return {trust:-9,mine:6}
 if(kind===WORRIED&&asksForSomething&&!said(2))return {other:14}
 if(kind===RIVAL&&asksForSomething&&!said(1))return {trust:-11}
 // A promise is not money. A discount needs something real today: payment up front.
 if(kind===PROMISE&&j===3&&rate<100&&term===1)return {mine:14}
 if(kind===OVERCHARGED){
  if(rx===0)return {trust:-12}
  if(asksForSomething&&rx!==1&&!s.log.some(e=>e.i===0&&e.rx===1))return {trust:-10}
 }
 if(kind===MIDDLEMAN&&asksForSomething&&!said(0))return j===3?{mine:12}:{trust:-14}
 if(kind===CASHBACK&&j===3&&!said(2))return {mine:13}
 if(kind===AGAIN&&j===3&&rate<100&&!said(1))return {mine:10,trust:-5}
 const heard=s.log.at(-1)
 if(kind===SILENT&&asksForSomething&&heard?.i===1&&heard.id===60)return {trust:-13}
 if(kind===RUSHED&&j<2&&s.log.length>=4)return {other:12}
 return null
}
function intentEffect(s,i,id,rx,term=s.term,rate=s.rate){
 const j=which(id),v=id%10,prev=s.log.at(-1),repeat=s.log.at(-2)?.kind===j
 const support=s.seen[2]||j===2, aggressive=rx===0
 const combo=aggressive&&j===2||rx===2&&j===2||rx===1&&j===0
 const pressure=aggressive&&!support||rx===2&&j===4||j===4&&!support
 let trust=[3,3,4,1,0,0][j]+(rx===1?2:rx===2?1:0)+(combo?4:0)-(pressure?12:0)-(repeat?6:0)
 let mine=rx===2?-12:rx===0?6:0,other=(rx===0&&support?-6:rx===2?3:0)
 const own=s.cards?cardFx(s,i,id,rate):null
 if(own){trust+=own.trust;mine+=own.mine;other+=own.other}
 if(!own&&j===0&&v===2)trust+=prev?.kind===3?6:-7
 if(!own&&j===0&&v===4)trust+=s.seen[1]?3:-5
 if(j===1){other-=4;trust+=s.seen[0]?4:-2}
 if(j===2){mine+=i?-8:3;other+=i?2:-12}
 if(j===2&&rx===2)mine-=6
 if(j===3){mine+=4+(term?(i?-6:5):(i?3:-4));other+=-3+(term?(i?5:-6):(i?-4:3))}
 if(j===4&&!s.seen[3])trust-=6
 if(!own&&id<50&&v===5){mine+=3;trust+=3}
 if(!own&&id<50&&v===3){mine-=4;trust-=2}
 if(!own&&id>=50&&id<60){mine-=10;other-=8;trust+=8}
 if(id===60){trust=rx===1?1:-2}
 const twist=storyTwist(s,i,id,rx,term,rate)
 if(twist){mine+=twist.mine||0;other+=twist.other||0;trust+=twist.trust||0}
 return {mine,other,trust,combo,pressure,twist:!!twist,...(own?{hit:own.hit}:{})}
}
function moveDeal(s,action,r=Math.random){
 if(s.over)throw Error('finished')
 const i=s.turn,o=1-i,p=s.secret[i],q=s.secret[o],prev=s.log.at(-1)
 const {id,rx,rate,term}=action
 const accept=id===70,pass=id===60,walk=id===80
 if(accept&&(prev?.kind!==4||gates(s).length))throw Error('blocked')
 if(!accept&&!walk){
  if(prev?![0,1,2].includes(rx):rx!==-1)throw Error('reaction')
  if(pass?(!prev||prev.id===60):!catalog(p).includes(id))throw Error('card')
  if(which(id)===3&&(![80,85,90,95,100].includes(rate)||![0,1].includes(term)))throw Error('terms')
 }
 const samples=[]
 const sampleDraw=()=>{const v=r();samples.push(v);return v}
 const next={...s,...outcomeState(s),secret:s.secret.map(v=>({...v,hand:v.hand.map(h=>h.slice()),draw:v.draw.map(h=>h.slice()),intel:v.intel.slice(),reveals:v.reveals.slice(),bonus:v.bonus.slice(),earned:v.earned.slice(),stars:v.stars?.slice()||[]}))}
 const me=next.secret[i],them=next.secret[o],j=which(id),k=s.log.length+1
 const e={i,id,kind:j,rx:accept||walk?-1:rx,event:0,before:outcomeState(s)}
 function gift(w,x){
  if(w.earned.includes(x))return
  w.earned.push(x)
  if(!s.cards){w.bonus.push(x);return}
  // Which luck card you win is a surprise, and nobody gets the same one twice.
  const left=[50,51,52,53,54,55].filter(c=>!w.stars.includes(c)),card=left[Math.floor(sampleDraw()*left.length)]
  w.stars.push(card);w.bonus.push(card)
 }
 const add=(z,fx)=>{next.trust[1-z]+=fx.trust||0;next.risk[z]+=fx.mine||0;next.risk[1-z]+=fx.other||0}
 const learn=(w,from,first)=>{const x=[first,...from].find(n=>n!=null&&!w.intel.includes(n));if(x!=null)w.intel.push(x);return x}
 if(s.cards){
  // A trick comes back at the start of your next turn, or when the deal is signed.
  const due=(s.later||[]).filter(x=>x.at<=k||accept)
  next.later=(s.later||[]).filter(x=>!due.includes(x))
  for(const x of due){add(x.i,ruleOf(x.i,x.id).later);e.late=[...(e.late||[]),x.id]}
  if(due.length)for(const z of [0,1]){next.trust[z]=clamp(next.trust[z],0,100);next.risk[z]=clamp(next.risk[z],0,100)}
 }
 if(accept){next.over='signed';next.signed=true}
 else if(walk)next.over='walk'
 else{
  const fx=intentEffect(s,i,id,rx,term,rate??s.rate)
  e.combo=fx.combo;e.pressure=fx.pressure
  next.risk[i]+=fx.mine;next.risk[o]+=fx.other
  next.trust[o]+=fx.trust
  const card=s.cards&&j<6?ruleOf(i,id):null
  let end=null
  if(card?.luck){
   e.luck=sampleDraw()*100<luckChance(s,i,id)?1:0
   end=card.luck[e.luck?1:2];add(i,end)
   for(let n=0;n<(end.clues||0);n++)learn(me,[0,1,2,3])
  }
  if(card?.give||end?.give)learn(them,[1,3,2,0])
  if(card?.later)next.later.push({at:k+2,i,id})
  if(!pass)next.count[i]++
  if(j<5){
   if(!card?.weak)next.seen[j]=true
   const hand=me.hand[j],pile=me.draw[j]
   const drawn=pile.shift()
   hand[hand.indexOf(id)]=drawn
   pile.push(id)
   if(s.cards)me.fresh=drawn
   them.reveals=them.reveals.filter(x=>x!==id)
  }else if(j===5){me.bonus.splice(me.bonus.indexOf(id),1);if(end?.proof)next.seen[2]=true;if(s.cards)me.fresh=null}
  if(j===3){
   next.rate=rate;next.term=term
   if(rate<100&&i===0)gift(them,51)
  }
  if(j===2&&i===0&&!card?.weak)gift(them,50)
  // Some proof, price and signing cards find a clue too.
  if(j>1&&j<5&&card?.clue!=null)learn(me,[0,1,2,3],card.clue)
  if(j===0||j===1){
   const order=id%10===5||i===1&&id===3?[3,0,1,2]:j===0?[0,3,1,2]:[1,2,0,3]
   const x=learn(me,order,card?.clue)
   if(x!=null)gift(me,50+(x%2))
   if(sampleDraw()<.65||card?.peek){
    const choices=catalog(them).filter(x=>x<50&&!me.reveals.includes(x))
    if(choices.length)me.reveals.push(choices[Math.floor(sampleDraw()*choices.length)])
   }
  }
  if(next.surprise?.when===k){
   next.event=e.event=s.surprise.type
   if(e.event===1)next.risk[1]+=31
   if(e.event===2)next.risk[0]+=30
   if(e.event===3){next.trust[0]+=8;next.trust[1]+=8}
   if(e.event===5)next.trust[1]-=10
   if(e.event===4){next.risk[1]+=19;next.risk[0]+=19}
  }
  // Limit both sides first: a loss below stops the loop early.
  for(const z of [0,1]){next.trust[z]=clamp(next.trust[z],0,100);next.risk[z]=clamp(next.risk[z],0,100)}
  for(const z of [0,1]){
   next.crisis[z]=next.risk[z]>next.secret[z].risk
   if(next.trust[z]<next.secret[z].trust){next.over='trust';next.failed=z;break}
   if(next.crisis[z]&&s.crisis[z]&&z===i){next.over='risk';next.failed=z;break}
  }
  if(!next.over&&k>=2*s.limit)next.over='time'
 }
 next.turn=o
 e.after=outcomeState(next)
 next.log=s.log.concat(e)
 if(s.rollTape)next.rollTape=s.rollTape.concat([samples])
 return next
}
// How good a card looks right now, from what this player can see.
function cardValue(s,i,id,rx,term,rate){
 const x=ruleOf(i,id),fx=intentEffect(s,i,id,rx,term,rate),p=s.secret[i],sum=q=>(q?.trust||0)-(s.risk[i]>p.risk-12?1.1:.6)*(q?.mine||0)-(s.crisis[1-i]?.9:.45)*(q?.other||0)+3*(q?.clues||0)-(q?.give?2:0)
 let v=sum(fx)
 if(x?.luck){const c=luckChance(s,i,id)/100;v+=c*sum(x.luck[1])+(1-c)*sum(x.luck[2])}
 if(x?.later)v+=.8*sum(x.later)
 return v-(isTrick(i,id)?5:0)-(x?.weak&&!s.seen[2]?25:0)
}
// It compares two random cards most of the time, so it plays sensibly but never the same way twice.
function pickCard(s,i,cards,rx,term,rate,r){
 const pool=shuffle(cards,r).slice(0,r()<.3?cards.length:2)
 return pool.map(id=>[cardValue(s,i,id,rx,term,rate),id]).sort((a,b)=>b[0]-a[0])[0][1]
}
function aiMove(s,r=Math.random){
 const i=s.turn,p=s.secret[i],prev=s.log.at(-1),gate=gates(visible(s,i))
 const rx=!prev?-1:s.risk[i]>p.risk-9?2:s.seen[2]&&r()<.32?0:1
 const unfavorable=i?s.rate>=p.money:s.rate<=p.money+2
 const room=s.log.length<2*s.limit-3
 const push=room&&unfavorable&&s.term!==p.priority&&r()<.72
 if(prev?.kind===4&&!gates(s).length&&!push)return {id:70,rx:-1}
 const kindOfStory=s.story?stories[s.c]:[]
 // Only the seller's AI leaves on its own. A human seller should make that call.
 if(kindOfStory[0]===LEAVE&&i===0&&p.intel.includes(0)&&!canAgree(p.money,s.secret[1]?.money??p.facts?.[0]??100))return {id:80,rx:-1}
 if(kindOfStory[0]===SILENT&&i===1&&prev&&prev.id!==60&&!s.crisis[1]&&s.log.length<2*s.limit-3&&r()<[.25,.35,.45][kindOfStory[1]])return {id:60,rx:1}
 let kind=!s.log.some(e=>e.i===i&&e.kind<2)&&s.log.length<4&&!s.crisis[i]?0:!s.seen[2]?2:!s.seen[3]||gate.includes('budget')||gate.includes('floor')?3:gate.length?2:!s.seen[1]&&s.log.length<5&&r()<.48?1:4
 if(prev?.kind===4&&!gate.length)kind=s.crisis[1-i]?2:3
 if(s.seen[3]&&unfavorable&&room&&r()<.4)kind=3
 if(s.crisis[1-i]&&r()<.65)kind=2
 if(s.crisis[i])kind=2
 const cards=p.hand[kind]
 const rateNow=()=>{
  const tried=s.log.filter(e=>e.i===i&&e.kind===3).length,step=v=>Math.min(100,Math.max(80,v)),hard=room&&r()<.4
  return i?Math.min(Math.floor(p.money/5)*5,hard?85:90):Math.max(Math.ceil(p.money/5)*5,step(hard?100:s.seen[3]?90-5*Math.max(0,tried-1):95))
 }
 if(s.cards){
  const rate=rateNow(),lucky=p.bonus.length&&(s.crisis[i]||r()<.22)&&s.log.length<2*s.limit-3&&kind!==2
  return {id:lucky?p.bonus[Math.floor(r()*p.bonus.length)]:pickCard(s,i,cards,rx,p.priority,rate,r),rx,rate,term:p.priority}
 }
 // Prefer cards about the issue just raised, using only the public conversation.
 const topic=prev?.id
 const follow=kind===2
  ? i ? [2,3,4,5,11,12].includes(topic)?[20,22,21]:[20,22]
       : topic===24||topic===23?[23,25]:topic===21?[24,25]:topic===25||topic===1?[25,21,24]:[20,21,22]
  : kind===3?[30,31,34,35]:kind===0?[0,4,1]:[]
 const matches=cards.filter(card=>follow.includes(card))
 const pool=matches.length&&r()<.86?matches:cards
 let id=pool[Math.floor(r()*pool.length)]
 if(kind!==2&&p.bonus.length&&(s.crisis[i]||r()<.18)&&s.log.length<2*s.limit-3)id=p.bonus[0]
 const hard=room&&r()<.4
 // Never bid past your own limit, and come down a step each time the price stays blocked.
 const tried=s.log.filter(e=>e.i===i&&e.kind===3).length,step=v=>Math.min(100,Math.max(80,v))
 const rate=i?Math.min(Math.floor(p.money/5)*5,hard?85:90):Math.max(Math.ceil(p.money/5)*5,step(hard?100:s.seen[3]?90-5*Math.max(0,tried-1):95))
 return {id,rx,rate,term:p.priority}
}

// One possible full position that agrees with everything this player knows.
function sampleWorld(base,i,r){
 const me=base.secret[i],o=1-i,x=base.story?storyRules(base.c):PLAIN,p=dossier(o,r,x,base.cards?DECK:6)
 p.by=bonusBy(base.limit,r,x)
 for(const n of me.intel)p[['money','priority','risk','by'][n]]=me.facts[n]
 if(base.canAccept){
  p.money=o?Math.max(p.money,base.rate):Math.min(p.money,base.rate)
  p.risk=Math.max(p.risk,base.risk[o]);p.trust=Math.min(p.trust,base.trust[o])
 }
 for(const id of me.reveals){
  const h=p.hand[which(id)],d=p.draw[which(id)]
  if(h.includes(id))continue
  // Swap it for a card we haven't seen, so the draw pile never runs dry.
  const swap=h.findIndex(c=>!me.reveals.includes(c))
  d.splice(d.indexOf(id),1)
  if(swap<0)h.push(id);else{d.push(h[swap]);h[swap]=id}
 }
 const from=Math.max(3,base.log.length+1)
 const s={...base,openingHands:null,rollTape:null,secret:[],surprise:base.event?null:{when:from+Math.floor(r()*Math.max(1,6-from)),type:oneOf(x.events,r)}}
 s.secret[o]=p;s.secret[i]={...me,draw:me.draw.map(h=>shuffle(h,r))}
 return s
}
// The four things a deal needs: proof, a price that fits, trust and calm.
// 0 is missing, 1 is fine, 2 is in trouble, 3 is close to trouble. Limits we don't know are skipped.
function lights(s){
 let price=s.seen[3]?1:0,trust=1,calm=s.crisis.some(Boolean)?2:1
 s.secret.forEach((p,k)=>{
  if(!p)return
  if(price&&(k?s.rate>p.money:s.rate<p.money))price=2
  if(s.trust[k]<p.trust)trust=2
  else if(trust===1&&s.trust[k]<p.trust+6)trust=3
  if(calm===1&&s.risk[k]>p.risk-6)calm=3
 })
 return [+s.seen[2],price,trust,calm]
}
const SIGN=7,seeded=n=>{let v=Math.imul(n+33,0x9e3779b1)||1;return ()=>{v^=v<<13;v^=v>>>17;v^=v<<5;return (v>>>0)/4294967296}}
const eligible=s=>!s.over&&s.log.at(-1)?.kind===4&&!gates(s).length
// The move a sensible player makes from one pile. A discount is never offered as a question.
function planMove(s,k,first){
 if(k===SIGN)return {id:70,rx:-1}
 const i=s.turn,p=s.secret[i],hand=k===5?p.bonus:p.hand[k],ok=hand.filter(id=>i||id!==4),fits=i?v=>v<=p.money:v=>v>=p.money
 const rx=!s.log.length?-1:first&&first.rx>=0?first.rx:s.risk[i]>p.risk-10?2:1
 const own=[95,90,85,80,100].filter(fits),offered=s.seen[3]&&fits(s.rate)?s.rate:i?own.find(v=>v<=90)??own[0]:own[0]
 const rate=first?first.rate:offered,term=first?first.term:p.priority,pool=ok.length?ok:hand
 const best=()=>pool.reduce((a,c)=>{const v=cardValue(s,i,c,rx,term,rate);return v>a[0]?[v,c]:a},[-1e9,pool[0]])[1]
 return {id:first&&hand.includes(first.id)?first.id:s.cards&&pool.length>1?best():pool[0],rx,rate,term}
}
const planPiles=(s,i)=>[...(eligible(s)||s.canAccept?[SIGN]:[]),0,1,2,3,4,...(s.secret[i].bonus.length?[5]:[])]
// Scores every option for this player's next three turns, with the other side's likely answers between them.
// A score is the average result when the talk is played on to the end. It is a generator so the
// screen stays responsive: each yield is a chance to pause.
function* planTree(base,i,first,size=260){
 const worlds=Array.from({length:size},(_,n)=>{const r=seeded(n);return {r,s:sampleWorld(base,i,r)}})
 const points=s=>scoreDeal(s).points,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0
 const step=(w,a)=>{const r=seeded(Math.floor(w.r()*1e9));return {r,s:moveDeal(w.s,a(w.s,r),r)}}
 const shown=ws=>{const all=ws.map(w=>lights(w.s));return [0,1,2,3].map(k=>{const n=[0,0,0,0];for(const l of all)n[l[k]]++;return n.indexOf(Math.max(...n))})}
 const usual=a=>{const n={};for(const id of a)n[id]=(n[id]||0)+1;return +Object.entries(n).sort((x,y)=>y[1]-x[1])[0][0]}
 function* mine(ws,depth){
  const ready=ws.filter(w=>eligible(w.s)).length>=ws.length/2,stars=ws.filter(w=>w.s.secret[i].bonus.length).length>=ws.length/2
  const piles=depth?[...(ready?[SIGN]:[]),0,1,2,3,4,...(stars?[5]:[])]:planPiles(base,i),out=[]
  for(const k of piles){
   const ids=[],after=[]
   for(const w of ws){
    const real=k===SIGN&&!eligible(w.s)&&!(w.s.canAccept&&!depth)?4:k===5&&!w.s.secret[i].bonus.length?2:k
    after.push(step(w,s=>{const a=planMove(s,real,depth?null:first);ids.push(a.id);return a}))
   }
   yield
   const node={k,id:usual(ids),lights:shown(after),kids:[]},live=after.filter(w=>!w.s.over),ended=after.filter(w=>w.s.over)
   if(depth===2||live.length<after.length/5){
    let sum=0,n=0
    for(const w of after){let s=w.s;while(!s.over)s=moveDeal(s,aiMove(s,w.r),w.r);sum+=points(s);if(++n%30===0)yield}
    node.v=Math.round(sum/after.length)
   }else{
    const groups=new Map()
    for(const w of live){const a=aiMove(w.s,w.r),j=which(a.id),next={r:w.r,s:moveDeal(w.s,a,w.r),id:a.id};groups.has(j)?groups.get(j).push(next):groups.set(j,[next])}
    yield
    const top=[...groups].sort((a,b)=>b[1].length-a[1].length),kept=top.slice(0,3).filter(([,g],n)=>!n||g.length>=Math.max(6,live.length*.08))
    for(const [j,g] of kept){
     const open=g.filter(w=>!w.s.over),shut=g.filter(w=>w.s.over),kid={k:j,id:usual(g.map(w=>w.id)),share:g.length/after.length,lights:shown(g),kids:[]}
     if(open.length>=g.length/2)kid.kids=yield* mine(open,depth+1)
     const best=kid.kids.length?Math.max(...kid.kids.map(x=>x.v)):0
     kid.v=Math.round((best*(kid.kids.length?open.length:0)+shut.reduce((x,w)=>x+points(w.s),0))/(kid.kids.length?g.length:Math.max(1,shut.length)))
     node.kids.push(kid)
    }
    const seen=node.kids.reduce((x,k)=>x+k.share,0)
    node.v=Math.round((node.kids.reduce((x,k)=>x+k.v*k.share,0)/seen*live.length+ended.reduce((x,w)=>x+points(w.s),0))/after.length)
   }
   out.push(node)
  }
  return out
 }
 return yield* mine(worlds,0)
}

function practiceAt(s,k){
 if(!s.over||!s.openingHands||!s.rollTape||k<0||k>=s.log.length)throw Error('replay')
 let a={...mission(s.c,s.limit,Math.random,!s.story),cards:s.cards,challenge:s.challenge,openingHands:s.openingHands,secret:s.openingHands,surprise:s.surprise}
 for(let x=0;x<k;x++){
  const e=s.log[x],tape=s.rollTape[x].slice()
  a=moveDeal(a,{id:e.id,rx:e.rx,term:e.after.term,rate:e.after.rate},()=>tape.shift())
 }
 return a
}

function rescueDeal(){
 let seed=147
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let s=mission(deals.findIndex(v=>v[3]==='Luma'),4,rnd,true)
 Object.assign(s.secret[0],{money:83,risk:62,priority:1,by:4})
 Object.assign(s.secret[1],{money:90,risk:55,priority:1,by:4})
 s.challenge=true
 s.surprise={when:3,type:2}
 const sequence=[0,22,31,25]
 sequence.forEach((id,k)=>{
  const p=s.secret[k%2],j=which(id),d=p.draw[j],h=p.hand[j]
  if(!h.includes(id)){d.splice(d.indexOf(id),1);d.push(h[k%h.length]);h[k%h.length]=id}
 })
 s.openingHands=structuredClone(s.secret)
 for(const id of sequence)s=moveDeal(s,{id,rx:s.log.length?1:-1,term:1,rate:95},rnd)
 return s
}

function achievements(s){
 if(!s.signed)return 0
 const {share}=scoreDeal(s)
 const checks=[true,Math.abs(share[0]-50)<=5,s.count[0]+s.count[1]<=4,s.log.some(e=>e.before.crisis.some(Boolean)),s.secret.every(p=>s.log.length<=p.by),s.trust.every(x=>x>=65),s.secret.some(p=>p.intel.length>=3)]
 return checks.reduce((mask,ok,i)=>mask+(ok?2**i:0),0)
}
