// What makes each card different. Numbers are added to the base effect of its group.
//   always  every time            when/hit/miss  depends on the moment
//   luck    [chance, good, bad]   later          comes back at the start of your next turn
//   clue    which secret it finds clues          how many it finds
//   peek    always shows a card   give           the other side learns something about you
//   weak    does not count as proof              trap  a trick that costs points in a signed deal
// Fields: trust = the other side's trust, mine = your risk, other = their risk.
const TRICK_COST=6
const cardRules=[
[ // Seller
 [ // Ask
  {when:'open',hit:{trust:4},clue:1},
  {always:{other:-5},peek:true,clue:2},
  {when:'price',hit:{trust:6},miss:{trust:-7},clue:0},
  {always:{mine:-4,trust:-2},clue:2},
  {when:'valued',hit:{trust:3},miss:{trust:-5}},
  {always:{mine:3,trust:3},clue:3},
  {when:'value',hit:{trust:8,other:-6},miss:{other:5},clue:1},
  {luck:[60,{trust:5,clues:2},{trust:-9}],clue:0},
  {always:{trust:9},give:true,clue:0},
  {always:{mine:-7},later:{trust:-11},clue:3,trap:true}
 ],[ // Benefit
  {when:'asked',hit:{trust:3},clue:1},
  {when:'late',hit:{other:-9},miss:{trust:-2},clue:3},
  {when:'price',hit:{trust:7},clue:0},
  {always:{mine:-6,trust:-1},clue:2},
  {always:{trust:5,other:3},clue:2},
  {always:{mine:2,trust:4},clue:1,peek:true},
  {when:'need',hit:{trust:9},miss:{trust:-1},clue:2},
  {luck:[55,{trust:14},{mine:13}],clue:1},
  {always:{other:-12,mine:6},clue:3},
  {always:{trust:7},later:{trust:-13},clue:1,trap:true}
 ],[ // Proof
  {when:'unproven',hit:{other:-5}},
  {always:{trust:6,mine:5}},
  {always:{trust:-1},clue:0},
  {always:{mine:-6,trust:-1}},
  {when:'test',hit:{trust:8},miss:{trust:1}},
  {always:{other:-8,mine:4}},
  {when:'worried',hit:{other:-13},miss:{trust:-3}},
  {luck:[65,{trust:10,other:-9},{trust:-8,other:10}]},
  {always:{trust:11,other:7}},
  {always:{mine:-9},later:{trust:-8},weak:true,trap:true}
 ],[ // Price
  {when:'asked',hit:{trust:4},miss:{trust:-3}},
  {when:'price',hit:{other:-7}},
  {when:'firstprice',hit:{trust:6},miss:{trust:-6}},
  {when:'proven',hit:{other:-8},miss:{mine:4}},
  {when:'high',hit:{trust:5},miss:{mine:-3}},
  {always:{mine:-8,other:4}},
  {when:'noprice',hit:{trust:9},miss:{trust:-3}},
  {luck:[50,{other:-12,trust:6},{trust:-14}]},
  {always:{trust:7,mine:-4,other:5},clue:1},
  {always:{other:-10},later:{trust:-14},trap:true}
 ],[ // Sign
  {when:'price',hit:{trust:6}},
  {always:{trust:4}},
  {when:'early',hit:{trust:5},miss:{trust:-3}},
  {when:'calm',hit:{other:-8},miss:{other:3}},
  {always:{mine:-6,other:-3}},
  {always:{other:-9,mine:3}},
  {when:'ready',hit:{trust:10},miss:{trust:-4}},
  {luck:[60,{trust:12},{other:11}]},
  {always:{other:-14,mine:8}},
  {always:{mine:-10},later:{trust:-15},trap:true}
 ],[ // Luck cards
  {luck:[50,{trust:16},{other:14}]},
  {luck:[50,{other:-18},{mine:14}]},
  {luck:[50,{mine:-14,other:-14},{mine:12,other:12}]},
  {luck:[50,{trust:6,clues:2},{trust:-10,give:true}]},
  {luck:[50,{other:-10,proof:true},{trust:-12}]},
  {luck:[50,{trust:22},{trust:-15}]}
 ]
],[ // Buyer
 [ // Needs
  {when:'open',hit:{trust:5},clue:3},
  {always:{mine:-6},clue:2},
  {when:'price',hit:{trust:6},miss:{trust:-7},clue:3},
  {always:{mine:-4,trust:-2},clue:0},
  {when:'valued',hit:{trust:3},miss:{trust:-5},clue:1},
  {always:{other:-6,trust:1},clue:2,peek:true},
  {when:'need',hit:{trust:9},miss:{trust:1},clue:1},
  {luck:[60,{trust:10,clues:2},{mine:10}],clue:0},
  {always:{trust:10},give:true,clue:0},
  {always:{mine:-8},later:{trust:-10},clue:3,trap:true}
 ],[ // Costs
  {when:'value',hit:{trust:6},clue:1},
  {always:{mine:-7,other:4},clue:2},
  {always:{mine:-5,trust:-1},clue:3},
  {always:{mine:-3,trust:-2},clue:0},
  {always:{mine:-6,other:8},peek:true,clue:0},
  {when:'proven',hit:{trust:7},miss:{mine:3},clue:1},
  {when:'price',hit:{trust:6,mine:-8},miss:{trust:-2},clue:2},
  {luck:[55,{mine:-14},{trust:-10}],clue:1},
  {always:{trust:8,mine:5},clue:1},
  {always:{mine:-9},later:{trust:-12},clue:0,trap:true}
 ],[ // Check
  {when:'unproven',hit:{mine:-5}},
  {always:{trust:5}},
  {always:{mine:-9,other:6}},
  {always:{mine:-4,trust:-2},clue:2},
  {always:{mine:-6,other:3}},
  {when:'nervous',hit:{mine:-10},miss:{trust:1}},
  {when:'price',hit:{mine:-11},miss:{other:4}},
  {luck:[60,{mine:-14,trust:6},{other:13}]},
  {always:{trust:9,mine:4}},
  {always:{mine:-11},later:{trust:-9},trap:true}
 ],[ // Price
  {when:'price',hit:{trust:5}},
  {always:{other:-8,mine:3}},
  {when:'firstprice',hit:{trust:6},miss:{trust:-6}},
  {always:{mine:-6,other:5}},
  {when:'high',hit:{trust:6},miss:{mine:-3}},
  {always:{mine:-9,other:7}},
  {when:'both',hit:{trust:9},miss:{trust:-3}},
  {luck:[50,{other:-10,trust:7},{trust:-14}]},
  {always:{other:-12,mine:7}},
  {always:{mine:-9},later:{trust:-13},trap:true}
 ],[ // Sign
  {when:'price',hit:{trust:6}},
  {always:{trust:4,other:-2}},
  {when:'early',hit:{trust:5},miss:{trust:-3}},
  {when:'calm',hit:{other:-8},miss:{mine:3}},
  {always:{mine:-4,other:-5}},
  {always:{mine:-9,other:3}},
  {when:'ready',hit:{trust:10},miss:{trust:-4}},
  {luck:[60,{trust:12},{mine:11}]},
  {always:{mine:-14,other:8}},
  {always:{mine:-10},later:{trust:-15},trap:true}
 ],[ // Luck cards
  {luck:[50,{mine:-18},{other:14}]},
  {luck:[50,{mine:-12,other:-12},{trust:-10}]},
  {luck:[50,{trust:16},{mine:14}]},
  {luck:[50,{other:-18},{trust:-14}]},
  {luck:[50,{trust:6,clues:2},{mine:10,give:true}]},
  {luck:[50,{trust:22},{mine:17}]}
 ]
]]
const ruleOf=(i,id)=>id<56?cardRules[i][Math.floor(id/10)][id%10]:null
const isTrick=(i,id)=>!!ruleOf(i,id)?.trap
// Everything here is public, so both players and a replay reach the same answer.
const moments={
 open:(s,i)=>!s.log.some(e=>e.i===i),
 need:s=>s.log.at(-1)?.kind===0,
 value:s=>s.log.at(-1)?.kind===1,
 test:s=>s.log.at(-1)?.kind===2,
 price:s=>s.log.at(-1)?.kind===3,
 asked:(s,i)=>s.log.some(e=>e.i===i&&e.kind===0),
 valued:s=>s.seen[1],
 proven:s=>s.seen[2],
 unproven:s=>!s.seen[2],
 noprice:s=>!s.seen[3],
 firstprice:(s,i)=>!s.log.some(e=>e.i===i&&e.kind===3),
 both:s=>[0,1].every(i=>s.log.some(e=>e.i===i&&e.kind===3)),
 worried:(s,i)=>s.risk[1-i]>=45,
 nervous:(s,i)=>s.risk[i]>=45,
 calm:s=>s.risk.every(x=>x<45),
 early:s=>s.log.length<5,
 late:s=>s.log.length>=4,
 ready:s=>s.seen[2]&&s.seen[3],
 high:(s,i,rate)=>rate>=95
}
// Preparation makes luck: every clue you hold makes a luck card more likely to turn out well.
const luckChance=(s,i,id)=>{const base=ruleOf(i,id)?.luck?.[0];return base==null?null:id<50?base:Math.min(82,base+8*(s.secret?.[i]?.intel?.length||0))}
function cardFx(s,i,id,rate){
 const x=ruleOf(i,id),out={trust:0,mine:0,other:0,hit:null},add=q=>{for(const k of ['trust','mine','other'])out[k]+=q?.[k]||0}
 if(!x)return out
 add(x.always)
 // Talking at all builds a little trust. It balances the harder cards.
 if(id<50)out.trust+=1
 if(x.when){out.hit=!!moments[x.when](s,i,rate);add(out.hit?x.hit:x.miss)}
 return out
}
