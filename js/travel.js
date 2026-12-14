'use strict';
const C=D.girls,T=D.terrains,B=D.balance,F=D.dungeon;
const member=id=>C[id].name+' Lv.'+s.friends[id];
const routeText=a=>a.map(k=>T[k].name).join(' → ');
const markText=k=>'<b>'+D.marks[k][0]+'</b><small>'+D.marks[k][1]+'</small>';
const region=i=>(i*F.span+1)+'〜'+((i+1)*F.span)+'階';
const risk=k=>'<span class="risk">危険度 '+T[k].risk+' '+('◆'.repeat(T[k].risk))+'</span>';
function thumb(z){return '<div class="thumb"><div class="land '+z+'"></div></div>'}
function party(){
  return '<div class="party">'+s.team.map(id=>btn('detail '+id,avatar(id)+'<span>'+member(id)+'</span>','','plain')).join('')+'</div>'
}
function routeUI(){
  scene();
  return toolsBar('home')+panel(line('第一章　粘魔の城')+'<h2>夢路をつくる</h2><p>区間を選んで地形を変更できます。同じ地形も選べます。</p>'+
    '<div class="zones">'+s.route.map((k,i)=>{
      let t=T[k];
      return btn('zone '+i,thumb(k)+'<div class="area"><small>'+region(i)+'</small><h3>'+t.name+'</h3>'+risk(k)+
        '<div class="locals">'+t.pool[i].map(id=>art(id,'',C[id].name)).join('')+'</div><span>'+t.desc+'</span><small>経験値 '+t.xp+'　結晶 '+(t.loot+i)+'</small><b>変更する '+ic('next')+'</b></div>','','pick areaCard')
    }).join('')+'</div>'+
    '<div class="gatebar">'+ic('moon')+' 19〜20階　粘魔の城 <small>固定</small></div>'+
    hint('危険な道ほど強くなれます。最奥はどの道でも HP '+F.boss.hp+'・'+F.boss.limit+'ターンが限界。')+
    '<div class="depart">'+party()+row(btn('roster','編成','heart','sub'),btn('depart','出発する','compass','prime'))+'</div>','center planner')
}
function zonePopup(i){
  popup(region(i)+'の地形','<div class="choices">'+Object.keys(T).filter(k=>k!=='castle').map(k=>{
    let t=T[k];
    return btn('select '+i+','+k,thumb(k)+'<div class="grow"><b>'+t.name+'</b>　'+risk(k)+'<small>'+t.desc+'　／　経験値 '+t.xp+'・結晶 '+(t.loot+i)+'</small><small>'+t.pool[i].map(id=>C[id].kind).join('・')+'</small><small>'+D.marks[t.mark].join('　')+'</small></div>'+(s.route[i]===k?ic('check'):ic('next')),'','pick strip'+(s.route[i]===k?' on':''))
  }).join('')+'</div>',true)
}
let bookBack='hub';
function library(mode){
  scene(s.run?G.zone(s.run):'village');
  let isBook=mode==='book',all=Object.keys(C),ids=isBook?all:Object.keys(s.friends);
  return toolsBar('bookBack')+panel(
    '<div class="keeper">'+art('kate')+'<div class="grow"><h2>'+(isBook?'魔物娘図鑑':'仲間と育成')+'</h2><p>'+(isBook?'出会い '+Object.keys(s.seen).length+' / '+all.length+'　仲間 '+Object.keys(s.friends).length+' / '+all.length:s.run?'同行する二人を選べます。育成は村で承ります。':'お帰りなさいませ、'+esc(s.name)+'様。どなたの旅支度をいたしましょう？')+'</p></div><b>'+ic('gem')+' '+s.bank+'</b></div>'+
    '<div class="depart">'+party()+btn(isBook?'roster':'book',isBook?'仲間と育成':'魔物娘図鑑',isBook?'heart':'book','sub')+'</div>'+
    '<div class="album">'+ids.map(id=>{
      let c=C[id],known=s.seen[id],lv=s.friends[id];
      return btn('detail '+id,art(id,known?'':'shadow')+'<div><b>'+(known?c.name:'？？？')+'</b><small>'+c.kind+'</small><small>'+(lv?(s.team.includes(id)?'同行 ':'仲間 ')+'Lv.'+lv:known?'出会い済み':T[c.home].name)+'</small></div>','','pick card'+(s.team.includes(id)?' on':''))
    }).join('')+'</div>'+hint(isBook?'まだ出会っていない子も、選ぶと出現場所と約束がわかります。':'顔を選ぶと、技の確認・同行の変更・結晶での育成ができます。'),'library')
}
function skillInfo(id){
  let c=C[id],a=['攻撃×'+c.power];
  if(c.dodge)a.push('完全回避');
  if(c.barrier)a.push(c.barrier+'軽減');
  if(c.shield)a.push(Math.round(c.shield*100)+'%軽減、予告の'+Math.round(c.reflect*100)+'%を反射');
  if(c.heal)a.push('HP +'+c.heal);
  if(c.leech)a.push('与ダメージの45%回復');
  if(c.pierce)a.push('守り貫通');
  if(c.bonus)a.push('糸 +'+c.bonus);
  if(c.weak)a.push('敵の攻撃を40%軽減');
  if(c.boost)a.push('次の一撃×'+c.boost);
  if(c.burn)a.push('次の一撃に攻撃×'+c.burn+'を加算');
  if(c.execute)a.push('敵HP半分以下で倍率 +'+c.execute);
  if(c.recoil)a.push('反動 −'+c.recoil+' HP（最低1）');
  return a.join('、')
}
function detail(id){
  let c=C[id],lv=s.friends[id],seen=s.seen[id],can=lv&&!s.run&&lv<B.cap;
  let places=Object.keys(T).flatMap(k=>{
    const ranges=T[k].pool.map((a,i)=>a.includes(id)?region(i):'').filter(Boolean);
    return ranges.length?[T[k].name+' '+(k==='castle'?'19階':ranges.join('・'))]:[]
  });
  let add=lv&&!s.team.includes(id);
  let status=lv?'Lv.'+lv+' / '+B.cap:seen?'出会い済み':'未発見';
  popup((seen?c.name+'　':'')+c.kind,
    '<div class="bio"><div>'+art(id,seen?'':'shadow')+'<b>'+status+'</b><small>得意　'+T[c.home].name+'</small></div><div>'+
      (seen?'<p>'+c.trait+'</p>':'')+'<h3>'+c.skill+' <small>糸 '+c.cost+' ／ 待ち '+(c.cd-(lv>=4&&c.growth==='speed'?1:0))+'手</small></h3><p>'+skillInfo(id)+'</p><b>成長　'+({speed:'速度型・Lv.4で待ち時間 −1',power:'攻撃型・攻撃が早く伸びる',health:'体力型・最大HPがよく伸びる'}[c.growth])+'</b><p>約束　'+c.bond+'</p><small>出現　'+places.join('、')+'</small></div></div>'+
    (lv?'<div class="actions">'+(can?btn('train '+id,'育てる　'+B.training[lv]+' / 所持 '+s.bank,'gem','prime',s.bank<B.training[lv]):lv>=B.cap?'<b>成長上限</b>':'')+
    (add?btn('change '+id,'同行させる','heart'):s.team.includes(id)?'<b>同行中</b>':'')+'</div>':'')+
    (lv>=3?'<div class="letter">'+line(c.name+'からの手紙')+'<p>'+D.letters[id]+'</p></div>':lv?hint('Lv.3になると、ここに手紙が届きます。'):'')+
    hint('技は基礎値。得意な土地では威力・回復が20%増します。'),true)
}
function switchPopup(id){
  if(s.team.length<2){swap(id,1);return}
  popup('誰と交代しますか？','<div class="menu">'+s.team.map((j,i)=>btn('swap '+id+','+i,avatar(j)+member(j))).join('')+'</div>'+hint('交代した仲間はいつでも呼び戻せます。'))
}
function swap(id,i){G.switchIn(s,id,i);save();render();toast(C[id].name+'が同行します')}
function bar(now,max,kind=''){return '<div class="bar '+kind+'"><i style="width:'+Math.max(0,Math.min(100,100*now/max))+'%"></i></div>'}
function floorHead(){
  let r=s.run,z=G.zone(r);
  return '<header class="floorHead"><button class="location" data-do="itinerary">'+ic('map')+'<b>'+r.floor+'階</b> '+T[z].name+'</button><div class="grow"></div>'+
    round('bag','bag','旅の袋')+round('guide','book','冒険の手引き')+round('options','settings','設定')+'</header>'
}
function hud(){
  let r=s.run,p=G.stats(s);
  return '<div class="hud">'+avatar('hero')+'<div class="grow"><div class="readout"><b>Lv.'+r.lv+'</b><span>HP '+r.hp+' / '+p.hp+'</span></div>'+bar(r.hp,p.hp,r.hp/p.hp<.33?'low':'')+bar(r.xp,B.next,'xp')+'</div>'+
    '<div class="resources"><b>'+ic('thread')+' 糸 '+r.thread+'/'+B.maxThread+'</b><small>'+ic('gem')+' '+r.loot+'　経験 '+r.xp+'/'+B.next+'</small></div>'+
    btn('potion','薬 ×'+r.pots,'potion','nav',!r.pots||r.hp>=p.hp)+'</div>'
}
function bag(){
  let r=s.run,p=G.stats(s);
  popup('旅の袋','<h3>'+esc(s.name)+'　Lv.'+r.lv+'</h3><p>HP '+r.hp+' / '+p.hp+'　攻撃 '+p.atk+'　防御 '+p.guard+'</p><p>薬 ×'+r.pots+'（HP +'+p.flask+'、手番消費なし）<br>結晶 ×'+r.loot+'（帰還で確保）</p>'+
  line('織り紋')+(r.marks.map(k=>'<p class="entry">'+markText(k)+'</p>').join('')||hint('6・12・18階で獲得できます。'))+line('同行中')+
    s.team.map(id=>'<p class="entry"><b>'+member(id)+'　'+C[id].skill+'</b><small>'+skillInfo(id)+'</small></p>').join('')+
    (screen==='explore'?btn('roster','編成を変更する','heart'):''))
}
function itinerary(){
  let r=s.run;
  popup('今回の夢路',r.route.concat('castle').map((k,i)=>'<div class="step '+((r.floor>i*F.span&&r.floor<=(i+1)*F.span)?'here':'')+'">'+thumb(k)+'<div><b>'+(k==='castle'?'19〜20階':region(i))+'　'+T[k].name+'</b><br><small>'+T[k].desc+'</small></div></div>').join('')+hint('最奥　HP '+F.boss.hp+' ／ '+F.boss.limit+'ターン目の攻撃が最後の機会'))
}
function option(c,i){
  let title,sub,desc,pic,disabled=false,tag;
  let r=s.run;
  if(c.boss){
    title=F.boss.name;tag='最奥　玉座の間';pic=art('azura');sub='HP '+F.boss.hp+' ・ 攻撃 '+F.boss.atk;desc=F.boss.limit+'ターン以内に決着を';
  }else if(c.id){
    let m=C[c.id];pic=art(c.id);tag=(c.elite?'強敵':'腕試し')+'　経験値 '+c.xp+' / 結晶 '+c.loot;
    title=m.name+' <small>'+m.kind+'</small>';sub='HP '+c.hp+' ・ 攻撃 '+c.atk;
    desc=s.friends[c.id]?'仲間との鏡稽古':'約束　'+m.bond;
  }else{
    let [name,,d,k,cost]=D.events[c.event];tag='寄り道';title=name;sub=c.event==='gems'?'結晶 +'+(T[G.zone(r)].loot+2):d;desc='戦闘なし';pic=ic(k);disabled=r.hp+(cost.hp||0)<=0;
    if(disabled)desc='HPが足りません'
  }
  return btn('path '+i,'<div class="illustr">'+pic+'</div><div class="place"><small class="tag">'+tag+'</small><strong>'+title+'</strong><b>'+sub+'</b><small>'+desc+'</small></div>'+ic('next'),'','pick way'+(c.elite?' elite':''),disabled)
}
function explore(){
  let r=s.run,z=G.zone(r),t=T[z];
  scene(z);
  return floorHead()+'<div class="explore"><div class="sign">'+ic('compass')+' '+(r.floor===F.last?'最奥の扉':t.desc)+'</div>'+
    '<div class="walking">'+s.team.map(k=>actor(k)).join('')+actor('hero')+'</div>'+
    '<div class="trailActions">'+btn('return','途中帰還','home','nav')+btn('roster','編成','heart','nav')+'</div>'+
    '<div class="tray">'+hud()+'<div class="ways">'+r.options.map(option).join('')+'</div></div></div>'
}
function command(k){
  let r=s.run,b=r.battle,c=C[k],x=G.preview(s,k),labels={attack:'攻撃',guard:'防御',burst:'夢断ち'};
  let cost=c?'糸 '+c.cost:k==='burst'?'糸 4':x.gain?'糸 +'+x.gain:'連続・弱';
  let effect=x.after===0?'戦闘不能':x.win?'決着':'HP '+(x.after>=r.hp?'+':'')+(x.after-r.hp);
  let wait=b.cd[k];
  let status=wait?'あと'+wait+'手':!x.ok?'糸不足':'与 '+x.amount+' ／ '+effect;
  return btn('act '+k,(c?avatar(k):ic(k==='guard'?'shield':k==='burst'?'star':'attack'))+'<div><b>'+(c?c.skill:labels[k])+'</b><span>'+cost+(c&&G.zone(r)===c.home?' ★':'')+'</span><small>'+status+'</small></div>','', 'cmd '+(c?'ally':k==='burst'?'prime':'')+(x.ok&&x.after===0?' danger':''),!x.ok)
}
function battle(){
  let r=s.run,b=r.battle,z=G.zone(r),i=G.intent(r),met=s.friends[b.id],c=C[b.id],done=G.bonded(s),cap=F.boss.limit;
  let memo=b.boss?'崩壊まで 残り'+(cap-b.turn+1)+'手　'+(b.rage?'第二段階':'HP半分で出力上昇'):met?'仲間との稽古':(done?'✓ ':'約束　')+c.bond;
  let tip=[i.protect<1?'敵に守り':'',i.key==='pierce'?'軽減半減':'',i.key==='drain'?'被弾で糸 −1':'',z==='wood'&&b.turn%3===0?'敵回復 +6':'',z==='volcano'?'地熱 −'+B.heat:'',b.power>1?'追い風':'',b.burn?'狐火':''].filter(Boolean).join('・');
  scene(z);
  return floorHead()+'<section class="battle"><div class="enemy">'+
    '<div class="readout"><b>'+(b.boss?b.name:c.name+'　'+c.kind)+'</b><span>HP '+b.hp+' / '+b.max+'</span></div>'+bar(b.hp,b.max,'enemybar')+
    '<small class="'+(done?'met':'')+'">'+memo+'</small></div>'+
    '<div class="fieldActors"><div class="friends">'+s.team.map(k=>actor(k)).join('')+actor('hero')+'</div>'+actor(b.id,'enemyArt')+'</div>'+
    '<div class="forecast">'+ic(i.hit?'attack':'moon')+' '+i.title+' <strong>'+i.hit+'</strong>'+(tip?'<small>'+tip+'</small>':'')+'</div>'+
    '<div class="tray">'+hud()+'<div class="log">'+b.turn+'手目　'+(b.log||(s.runs===1&&r.floor===1&&!met?(b.id==='slime'?'まず防御で約束を達成。糸が4本で夢断ち！':b.id==='bunny'?'攻撃と防御で糸を4本にして、3手目に夢断ち！':'約束を果たして勝てば、新しい仲間に。'):'先手はこちら。相手の予告を見て行動しよう。'))+'</div>'+
    '<div class="commands">'+['attack','guard','burst',...s.team].map(command).join('')+'</div></div></section>'
}
function rewardUI(){
  let r=s.run,q=r.reward;
  scene(G.zone(r));
  let gains=[['経験値',q.xp],['結晶',q.loot],['薬',q.pots],['HP',q.hp],['糸',q.thread]].filter(a=>a[1]).map(([t,v])=>'<b>'+t+' '+(v>0?'+':'')+v+'</b>').join('');
  return toolsBar()+panel(line(r.floor+'階　'+T[G.zone(r)].name)+'<h2>'+q.title+'</h2>'+
    '<div class="report">'+(q.id?art(q.id):ic('star'))+'<div>'+(q.newId?'<h3>'+C[q.id].name+'が仲間になった！</h3>':'')+'<p>'+q.story+'</p>'+(q.newId?'<small>'+C[q.id].skill+'　'+skillInfo(q.id)+'</small>':'')+'</div></div>'+
    '<div class="gains">'+gains+'</div>'+(q.levels?'<p class="level">レベルアップ！　Lv.'+r.lv+'</p>':'')+
    (q.newId&&!s.team.includes(q.id)?btn('change '+q.id,'今すぐ同行させる','heart','sub'):'')+
    (q.marks?line('織り紋を選んで次の階へ')+'<div class="pair">'+q.marks.map(k=>btn('advance '+k,'<div class="entry">'+markText(k)+'</div>','star')).join('')+'</div>':btn('advance',(r.floor+1)+'階へ進む','next','prime forward')),'center prize')
}
function resultUI(){
  let a=s.result,won=a.reason==='clear',lost=a.reason==='lost';
  scene();return toolsBar()+panel(line('第 '+s.runs+' 回　遠征記録')+'<h2>'+(won?(s.clears>1?'城の稽古を終えた':'夢の煌玉を取り戻した'):lost?'夢路がほどけた':'無事に帰還した')+'</h2>'+
    '<div class="report">'+art(won?'shannon':lost?'manon':'kate')+'<div><p>'+(won?'おかえりなさい！　約束の、あったかい朝ごはんですよ。':lost?'お、おかえり……。結晶は落としちゃったけど、お友達はみんなここにいるよ。':'お帰りなさいませ、'+esc(s.name)+'様。結晶はお預かりしました。')+'</p><small>'+routeText(a.route)+'</small></div></div>'+
    '<div class="gains"><b>'+a.floor+'階</b><b>'+a.wins+'勝</b><b>Lv.'+a.lv+' → 1</b><b>結晶 '+(lost?'−'+a.loot:'+'+a.kept)+'</b></div>'+
    (a.joined.length?'<p>新しい仲間　'+a.joined.map(k=>C[k].name).join('、')+'</p>':'')+
    hint(lost?'倒れる前に途中帰還すれば、結晶で仲間を育てられます。':won?'踏破報酬の結晶20個を含みます。城には何度でも挑戦できます。':'仲間の成長は次の旅にも引き継がれます。')+
    btn('home','村へ','home','prime forward'),'center prize')
}
function gameUI(page){
  switch(page){
    case 'route':return routeUI();
    case 'book':case 'roster':return library(page);
    case 'explore':return explore();
    case 'battle':return battle();
    case 'reward':return rewardUI();
    case 'result':return resultUI();
  }
}
function gameAct(a,b){
  let [v,i]=(b||'').split(',');
  switch(a){
    case 'home':s.phase='hub';break;
    case 'bookBack':return render(bookBack);
    case 'book':case 'roster':
      if(!['book','roster'].includes(screen))bookBack=screen;
      return render(a);
    case 'detail':return detail(b);
    case 'train':if(G.train(s,b)){save();render();detail(b)}return;
    case 'change':return switchPopup(b);
    case 'swap':return swap(v,+i);
    case 'route':return render('route');
    case 'zone':return zonePopup(+b);
    case 'select':s.route[+v]=i;save();return render('route');
    case 'depart':G.start(s,crypto.getRandomValues(new Uint32Array(1))[0]);break;
    case 'path':G.choose(s,+b);break;
    case 'bag':return bag();
    case 'itinerary':return itinerary();
    case 'return':return popup('フォルトに帰りますか？','<p>今回の結晶 '+s.run.loot+' 個を確保します。主人公のレベルと織り紋、薬はリセットされます。</p>'+row(btn('close','続ける','back','sub'),btn('retreat','帰還する','home','prime')));
    case 'retreat':G.finish(s,'back');break;
    case 'potion':toast('HP +'+G.potion(s));break;
    case 'act':G.act(s,b);break;
    case 'advance':G.next(s,b);break;
    default:return utilities(a,b)
  }
  save();render(s.phase);
  if(a==='act'&&s.phase==='battle')document.querySelector('.enemyArt').classList.add('struck');
}
