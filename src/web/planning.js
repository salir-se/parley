function meetingWeights(s,strategy){
 if(!meetingNow(s))return [[0,1]]
 if(strategy==='full')return [[20,1]]
 if(strategy==='partial')return [[-6,1]]
 if(strategy==='miss')return [[-18,1]]
 const evidence=clues(s)
 let n=Number(evidence.some(x=>x<2))+Number(evidence.some(x=>x>=2))
 // Use known evidence optimally and give each unknown binary signal an even prior.
 return [[[20,.25],[-6,.5],[-18,.25]],[[20,.5],[-6,.5]],[[20,1]]][n]
}
// Fixed common random numbers keep edits comparable and never consume game rolls.
// Each path samples unknown replies, clues and redraws. Integrate the four outcome
// probabilities directly and continue with the conditional progress/stall state.
function planAhead(start,steps,strategy='evidence'){
 const n=Math.min(steps.length,cap(start)-start.log.length,5)
 const report=Array.from({length:n},()=>({closed:0,lost:0,expired:0,open:0,value:0,progress:0,reach:0,gain:0}))
 if(n<1||end(start))return []
 const runs=1600
 for(let run=0;run<runs;run++){
  let seed=(Math.imul(run+1,2654435761)^0x93bd6577)>>>0
  function random(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
  let s=start,mass=1/runs
  for(let k=0;k<n&&mass>0;k++){
   const step=steps[k],row=report[k],fixed=s.pending,m=fixed?.m??category(0,step.m),sv=fixed?.sv??cardForm(s,0,step.m)
   const d=fixed?.d??(m===3?Math.max(discount(s),step.d):discount(s))
   const pack=fixed?.pack??(m===3?step.pack:pkg(s))
   const x=random(),y=random(),z=random()
   const b=step.b<0?sample(policy(s,m,d,sv),k?x*100:run%100):category(1,step.b)
   const bonuses=meetingWeights(s,strategy)
   const bonus=bonuses[sample(bonuses.map(e=>100*e[1]),k?y*100:Math.floor(run/100)*6.25)][0]
   const pending=fixed||{m,d,pack,sv,...(bonus?{bonus}:{})}
   const bv=step.b>=5?step.b:face(s,1,b),{p}=pairing({...s,pending},m,b,d,pack,pending.sv,bv)
   row.gain+=mass*p[0]/100;row.value+=mass*p[0]/100*price(s,d)
   row.reach+=mass;row.lost+=mass*p[3]/100;row.progress+=mass*p[1]/100
   mass*=(p[1]+p[2])/100
   if(s.log.length+1>=cap(s)){row.expired+=mass;break}
   row.open+=mass
   if(k+1===n)break
   const o=z*(p[1]+p[2])<p[1]?1:2
   const hints=[],seen=clues(s)
   if(s.log.length+1<s.meeting){
    if(!seen.some(v=>v<2)&&(m===0||b===0||s.log.length+2===s.meeting))hints.push(0)
    if(!seen.some(v=>v>=2)&&(m===1||m===2||b===1||b===2||s.log.length>0&&b===0))hints.push(2)
   }
   const sd=fixed?.sd??(sv>=5?face(s,0,m):refill(s,0,m,random)),bd=bv>=5?face(s,1,b):refill(s,1,b,random)
   s={...s,pending:null,log:s.log.concat({...pending,o,b,bv,sd,bd,hints})}
  }
 }
 for(let k=0;k<n;k++){
  const row=report[k],last=report[k-1]
  row.closed=row.gain+(last?.closed||0)
  row.value+=last?.value||0;row.lost+=last?.lost||0
 }
 return report
}
