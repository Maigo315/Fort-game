'use strict';
(()=>{
const {balance:B,terrains:T,girls:C,dungeon:F}=FD, G=FG;
const clamp=(x,max)=>Math.max(0,Math.min(max,x)), R=Math.round;
function rand(r){
  let x=r.seed;x^=x<<13;x^=x>>>17;x^=x<<5;r.seed=x>>>0;
  return r.seed/4294967296;
}
function pick(r,list){return list[Math.floor(rand(r)*list.length)]}
function zone(r,f=r.floor){return f>=F.gate?'castle':r.route[Math.floor((f-1)/F.span)]}
function mark(r,id){return r.marks.filter(m=>m===id).length}
function stats(s){
  let r=s.run,hp=B.baseHP+(r.lv-1)*B.hpStep+18*mark(r,'wheat'),atk=B.baseATK+(r.lv-1)*B.atkStep+3*mark(r,'sun');
  for(let id of s.team){
    let n=s.friends[id]-1,trait=C[id].growth;hp+=n*(trait==='health'?3:1);atk+=Math.floor((n+(trait==='power'?1:0))/2)
  }
  return {hp,atk,guard:R(atk*B.guardPower)+4+8*mark(r,'quartz'),flask:B.flask+12*mark(r,'bell')}
}
function heal(s,n){let r=s.run,old=r.hp;r.hp=clamp(old+n,stats(s).hp);return r.hp-old}
function thread(r,n){r.thread=clamp(r.thread+n,B.maxThread)}
function potion(s){
  let r=s.run;if(!r||!['explore','battle'].includes(s.phase)||!r.pots||r.hp>=stats(s).hp)return 0;
  r.pots--;return heal(s,stats(s).flask)
}
function train(s,id){
  const lv=s.friends[id],cost=B.training[lv];if(s.run||!lv||lv>=B.cap||cost>s.bank)return false;
  s.bank-=cost;s.friends[id]++;return true
}
function switchIn(s,id,slot){
  if(!s.friends[id]||s.team.includes(id)||slot<0||slot>1||s.phase==='battle')return;
  if(slot<s.team.length)s.team[slot]=id;else s.team.push(id);
  if(s.run)heal(s,0);
}
function start(s,seed){
  s.runs++;s.run={seed:(seed>>>0)||1,floor:1,route:s.route.slice(),lv:1,xp:0,loot:0,pots:B.initial,thread:1,marks:[],wins:0,joined:[],last:'',battle:null};
  s.run.hp=stats(s).hp;enter(s)
}
function encounter(r,id,elite=false){
  const t=T[zone(r)],f=r.floor,d=t.risk-1;
  const hp=R((B.foeHP+f*B.hpSlope+d*(B.riskHP+f*.25))*(elite?B.eliteHP:1));
  const atk=R((B.foeATK+f*B.atkSlope+d*B.riskATK)*(elite?B.eliteATK:1));
  return {id,hp,atk,elite,xp:t.xp+(elite?B.eliteXP:0),loot:t.loot+(elite?B.eliteLoot:0)+Math.floor((f-1)/F.span)}
}
function enter(s){
  let r=s.run,f=r.floor,t=T[zone(r)],pool=t.pool[Math.min(Math.floor((f-1)/F.span),F.sections-1)];
  s.best=Math.max(s.best,f);s.phase='explore';r.battle=null;r.reward=null;r.options=[];
  if(f===F.last){r.options=[{boss:true}];return}
  let fresh=pool.filter(id=>!s.friends[id]);
  let id=pick(r,fresh.length&&rand(r)<.6?fresh:pool);
  if(f===1&&zone(r)==='field'&&s.runs===1)id=s.team.includes('bunny')?'slime':'bunny';
  r.options.push(encounter(r,id));
  if(f===F.gate)r.options.push({event:'camp'});
  else if(f===1||f%F.span===0||rand(r)<.21){
    r.options.push(encounter(r,pick(r,pool.filter(j=>j!==id)),true))
  }else{
    let list=['spring','pack','gems','thread','shrine'];if(r.loot>=3)list.push('cook');
    let event=pick(r,list.filter(k=>k!==r.event));r.event=event;r.options.push({event})
  }
  for(let c of r.options)if(c.id)s.seen[c.id]=true
}
function choose(s,i){
  let r=s.run,c=r.options[i];if(!c||s.phase!=='explore')return;
  if(c.boss){s.phase=s.clears?'rematch':'gate';s.line=0;return}
  if(!c.event){begin(s,c);return}
  let [title,story,,,cost]=FD.events[c.event],p={...cost};
  if(c.event==='gems')p.loot=T[zone(r)].loot+2;
  if(r.hp+(p.hp||0)<=0||r.loot+(p.loot||0)<0)return;
  reward(s,{title,story,...p})
}
function begin(s,c){
  let r=s.run,z=zone(r);s.phase='battle';
  r.battle={...c,max:c.hp,turn:1,seq:0,guards:0,skill:false,burst:false,parry:false,full:false,cd:{},power:1,burn:0,log:'',rage:false};
  thread(r,2*mark(r,'star')-(z==='snow'?1:0));r.battle.full=r.thread>=4;
}
function boss(s){begin(s,{...F.boss,boss:true})}
function intent(r){
  let b=r.battle,seq=b.boss?(b.rage?F.boss.second:F.boss.pattern):C[b.id].pattern;
  let key=seq[b.seq%seq.length], [title,mult]=FD.intents[key];
  let hit=R((b.atk+(b.rage?F.boss.rage:0))*mult);
  if(b.boss&&b.turn>=F.boss.limit)return {key:'collapse',title:'夢路の崩壊',hit:9999,protect:1};
  let protect=key==='brace' ? .36 : 1;
  if(zone(r)==='cave'&&b.turn===1)protect*=.5;
  return {key,title,hit,protect}
}
function bonded(s){
  let r=s.run,b=r.battle;if(b.boss)return false;
  return {quick:b.turn<=3,guard:b.guards>0,stock:r.thread>=2,healthy:r.hp>=stats(s).hp/2,skill:b.skill,lastHit:b.last==='attack',
    twice:b.guards>=2,rich:r.loot>=6,parry:b.parry,full:b.full,burst:b.burst,finish:b.last==='burst'}[C[b.id].test]
}
function scale(s,id){
  let r=s.run,c=C[id];
  return (1+(s.friends[id]-1)*.045)*(zone(r)===c.home?B.affinity:1)*(1+.25*mark(r,'moon'))
}
// 予測と実行が同じ計算結果を使う。糸や技は行動の確定時だけ消費する。
function preview(s,action){
  let r=s.run,b=r.battle,c=C[action],i=intent(r),p=stats(s),factor=1,block=0,gain=1,pierce=false,restore=0,recoil=0,burn=0,boost=1;
  let ok=true;
  if(action==='guard'){
    let tired=b.last==='guard';
    gain=tired?0:2;factor=B.guardHit;block=tired?R(p.guard*.35):p.guard
  }
  else if(action==='burst'){factor=B.finisher+.7*mark(r,'flame');gain=-4;pierce=true;ok=r.thread>=4}
  else if(c){
    let m=scale(s,action);ok=r.thread>=c.cost&&!b.cd[action]&&s.team.includes(action);
    factor=(c.power+(c.execute&&b.hp<=b.max/2?c.execute:0))*m;
    gain=(c.bonus||0)-c.cost;pierce=!!c.pierce;
    block=c.dodge?i.hit:R((c.barrier||0)*m+i.hit*(c.shield||0));
    restore=R((c.heal||0)*m)+5*mark(r,'leaf');recoil=c.recoil||0;burn=R((c.burn||0)*p.atk*m);boost=c.boost||1;
  }else if(action!=='attack')ok=false;
  let extra=1+(b.hp<=b.max/2 ? .2*mark(r,'wing') : 0);
  let amount=Math.max(1,R((factor*p.atk*b.power+i.hit*(c?.reflect||0))*extra*(pierce?1:i.protect)))+b.burn;
  if(c?.leech)restore+=R(c.leech*amount);
  let hit=Math.max(0,i.hit-R(block*(i.key==='pierce' && !c?.dodge ? .5 : 1)));
  if(c?.weak)hit=R(hit*(1-c.weak));
  if(i.key==='collapse')hit=i.hit;
  let win=amount>=b.hp,heat=zone(r)==='volcano'?B.heat:0;
  let loss=(win?0:hit)+heat;
  let after=Math.max(0,Math.max(1,Math.min(p.hp,r.hp+restore)-recoil)-loss);
  return {ok,amount,loss,after,gain,win,burn,boost,restore}
}

function act(s,k){
  if(s.phase!=='battle')return;
  const r=s.run,b=r.battle,x=preview(s,k),i=intent(r);
  if(!x.ok)return;
  if(k==='guard'){b.guards++;if(i.key==='heavy')b.parry=true}
  if(k==='burst')b.burst=true;
  for(let key of Object.keys(b.cd))b.cd[key]=Math.max(0,b.cd[key]-1);
  if(C[k]){
    b.skill=true;
    b.cd[k]=C[k].cd-(C[k].growth==='speed'&&s.friends[k]>=4?1:0);
  }
  let old=r.hp;
  b.power=x.boost;b.burn=x.burn;b.last=k;r.hp=x.after;thread(r,x.gain);b.full||=r.thread>=4;
  b.hp-=x.amount;
  if(!r.hp){finish(s,'lost');return}
  if(x.win){
    r.wins++;
    if(b.boss){finish(s,'clear');return}
    let newId=null;
    const met=!!s.friends[b.id],ok=bonded(s);
    if(!met&&ok){newId=b.id;r.joined.push(b.id);G.befriend(s,b.id)}
    reward(s,{title:newId?'新しい仲間':b.elite?'強敵に勝利':'腕試しに勝利',id:b.id,newId,
      story:newId?C[b.id].quote:met?'鏡に映った夢の姿と息ぴったり。稽古を終え、二人で笑い合った。':'次は「'+C[b.id].bond+'」という約束を果たそう。',
      xp:b.xp,loot:b.loot,hp:(zone(r)==='field'?6:0)+8*mark(r,'dew')});
    return
  }
  if(i.key==='drain'&&x.loss>(zone(r)==='volcano'?B.heat:0))thread(r,-1);
  let regen=zone(r)==='wood'&&b.turn%3===0?6:0;
  b.hp=Math.min(b.max,b.hp+regen);
  b.turn++;b.seq++;
  b.log=(C[k]?.skill||{attack:'攻撃',guard:'防御',burst:'夢断ち'}[k])+'で'+x.amount+'ダメージ　'+(r.hp>=old?'HP +':'HP −')+Math.abs(r.hp-old)+(regen?'　敵回復 +6':'');
  if(b.boss&&!b.rage&&b.hp<=b.max/2){b.rage=true;b.seq=0;b.log='「……まだ、止まれない！」　出力上昇'}
  return x
}
function reward(s,q){
  let r=s.run;r.battle=null;s.phase='reward';
  r.loot+=q.loot||0;r.pots+=q.pots||0;const previous=r.thread;thread(r,q.thread||0);
  if(q.thread)q.thread=r.thread-previous;
  q.hp=heal(s,q.hp||0);r.xp+=q.xp||0;q.levels=0;
  while(r.xp>=B.next){r.xp-=B.next;r.lv++;q.levels++;q.hp+=heal(s,B.hpStep+3)}
  if(r.floor%F.span===0&&r.floor<F.gate){
    const unique=['bell','sun','wing','moon','dew'].filter(k=>!r.marks.includes(k));
    let local=T[zone(r)].mark;
    if(r.marks.includes(local))local=pick(r,unique);
    q.marks=[local,pick(r,unique.filter(k=>k!==local))]
  }
  r.reward=q
}
function next(s,id){
  if(s.phase!=='reward')return;
  let r=s.run,q=r.reward;
  if(q.marks){
    if(!q.marks.includes(id))return;
    r.marks.push(id);
    if(id==='wheat')heal(s,18);if(id==='bell')r.pots++
  }
  r.floor++;enter(s)
}
function finish(s,reason){
  let r=s.run,won=reason==='clear',kept=reason==='lost'?0:r.loot+(won?20:0);
  s.result={reason,kept,floor:r.floor,lv:r.lv,loot:r.loot,wins:r.wins,joined:r.joined,route:r.route};
  s.bank+=kept;s.run=null;s.line=0;
  if(won)s.clears++;
  s.phase=won?(s.clears>1?'encore':'end'):'result'
}
Object.assign(G,{zone,stats,train,switchIn,start,enter,choose,boss,potion,preview,act,intent,bonded,next,finish,encounter});
})();
