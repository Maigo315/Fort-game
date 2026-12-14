'use strict';
// ファイル経由での復元と開発用データは通常の保存先から分離する。
let incoming=null;
function validSave(state){
  const has=(m,k)=>Object.hasOwn(m,k);
  const n=(v,min=0,max=999999999)=>Number.isInteger(v)&&v>=min&&v<=max;
  const girl=k=>has(C,k);
  const route=a=>Array.isArray(a)&&a.length===F.sections&&a.every(k=>k!=='castle'&&has(T,k));
  const safe=v=>{
    if(v===null||typeof v==='boolean'||typeof v==='number')return true;
    if(typeof v==='string')return v.length<=500&&!/[<>"&]/.test(v);
    return typeof v==='object'&&Object.entries(v).every(([k,x])=>/^[a-zA-Z0-9]+$/.test(k)&&!['constructor','prototype','toString','valueOf'].includes(k)&&safe(x));
  };
  try{
    let x=state,r=x.run;
    if(x.version!==1||typeof x.name!=='string'||x.name.length>10||!safe({...x,name:''})||!route(x.route))return false;
    if(!['intro','starter','hub','explore','reward','battle','gate','rematch','rematch','end','encore','result'].includes(x.phase))return false;
    if(D.story[x.phase]&&!D.story[x.phase][x.line])return false;
    if(![x.bank,x.clears,x.best,x.runs].every(v=>n(v))||!x.talk||!x.seen||!x.friends)return false;
    if(!Object.entries(x.friends).every(([k,v])=>girl(k)&&n(v,1,B.cap))||!Array.isArray(x.team)||x.team.length>2||!x.team.every(k=>girl(k)&&x.friends[k]))return false;
    if(!['intro','starter'].includes(x.phase)&&!x.team.length)return false;
    if(['end','encore','result'].includes(x.phase)&&(!route(x.result.route)||!x.result.joined.every(girl)))return false;
    if(!['explore','reward','battle','gate'].includes(x.phase))return r===null;
    if(!route(r.route)||!n(r.floor,1,F.last)||!n(r.lv,1,99)||!n(r.hp,1,G.stats(x).hp)||!n(r.thread,0,B.maxThread)||!n(r.xp,0,B.next-1)||!n(r.pots)||!n(r.loot))return false;
    if(!r.joined.every(girl)||!r.marks.every(k=>has(D.marks,k))||!r.options.length||!r.options.every(c=>c.boss||girl(c.id)||has(D.events,c.event)))return false;
    if(x.phase==='reward'&&(!r.reward||r.reward.marks&&!r.reward.marks.every(k=>has(D.marks,k))))return false;
    if(x.phase==='battle'){if(!r.battle.cd||!n(r.battle.hp,1)||!(r.battle.boss||girl(r.battle.id)))return false;G.intent(r);G.preview(x,'attack')}
    return true;
  }catch{return false}
}
function exportSave(){
  const a=document.createElement('a'),data=JSON.stringify({slot:debugMode?'test':'play',state:s});
  a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=debugMode?'Fort-debug.json':'Fort-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
document.addEventListener('change',async e=>{
  if(e.target.id!=='importer')return;
  let f=e.target.files[0];if(!f)return;
  try{
    if(f.size>150000)throw Error();
    let x=JSON.parse(await f.text());
    if(x.slot!==(debugMode?'test':'play')||!validSave(x.state))throw Error();
    incoming=x.state;popup('セーブの復元','<p>'+esc(incoming.name)+'　最深 '+incoming.best+'階</p><p>現在のセーブを上書きしますか？</p>'+row(btn('close','戻る','back','sub'),btn('restore','復元する','check','prime')))
  }catch{popup('読み込めません','このモード用に書き出したセーブファイルを選んでください。現在のセーブは変更されていません。')}
});
function debug(){
  if(!debugMode)return;
  let r=s?.run;
  const input=(k,t,v,min,max)=>'<label>'+t+'<input type="number" id="dbg'+k+'" value="'+v+'" min="'+min+'" max="'+max+'"></label>';
  popup('開発モード','<p>専用セーブを使用。階層移動で現在の戦闘・報酬を終了します。</p><div class="debugform">'+
    input('f','移動先（階）',r?.floor||1,1,20)+input('lv','主人公 Lv.',r?.lv||1,1,80)+
    input('hp','HP（0で全快）',0,0,9999)+input('t','糸',r?.thread??4,0,5)+
    input('p','薬',r?.pots??3,0,99)+input('l','今回の結晶',r?.loot??10,0,9999)+input('b','村の結晶',s?.bank||100,0,9999)+
    input('g','仲間 Lv.',1,1,B.cap)+'<label>加入させる仲間<select id="dbgGirl"><option value="">変更なし</option><option value="all">全員</option>'+Object.keys(C).map(k=>'<option value="'+k+'">'+C[k].name+'</option>').join('')+'</select></label><label>地形<select id="dbgZone"><option value="">今の構成</option>'+Object.keys(T).slice(0,-1).map(k=>'<option value="'+k+'">'+T[k].name+'</option>').join('')+'</select></label></div><p></p><div class="menu">'+
    btn('dbg move','値を反映して移動','map','prime')+btn('dbg boss','上の値でボス戦へ','attack')+btn('dbg preset','ボス戦の試遊セット','star')+btn('dbg hub','加入・村の結晶を反映し村へ','home')+'</div>')
}
function applyDebug(action){
  if(!debugMode)return;
  let num=k=>{let el=$('#dbg'+k);return Math.max(+el.min,Math.min(+el.max,Math.floor(Number(el.value)||0)))};
  if(!s)s=G.create('ユウ');
  let girl=$('#dbgGirl').value,z=$('#dbgZone').value,quick=action==='preset';
  s.bank=num('b');
  for(let id of Object.keys(C))if(id===girl||girl==='all'){G.befriend(s,id);s.friends[id]=num('g')}
  if(!s.team.length)G.befriend(s,'bunny');
  if(quick){G.befriend(s,'slime');s.team=['bunny','slime'];G.befriend(s,'bunny')}
  if(z)s.route=[z,z,z];
  if(action==='hub'){s.run=null;s.phase='hub'}
  else{
    if(!s.run||quick)G.start(s,45678);
    let r=s.run;r.route=s.route.slice();r.lv=quick?23:num('lv');r.floor=action==='move'?num('f'):F.last;
    r.thread=quick?5:num('t');r.loot=num('l');r.pots=quick?4:num('p');
    if(quick)r.marks=['moon','sun','flame'];
    let max=G.stats(s).hp;r.hp=Math.min(max,num('hp')||max);
    G.enter(s);if(action!=='move')G.boss(s)
  }
  save();render(s.phase)
}
function utilities(a,b){
  switch(a){
    case 'debug':return debug();
    case 'dbg':return applyDebug(b);
    case 'export':return exportSave();
    case 'import':return $('#importer').click();
    case 'restore':if(incoming){s=incoming;incoming=null;save();render(s.phase)}return;
    case 'rename':
      return popup('名前を変える','<input type="text" id="name" autocomplete="off" maxlength="10" value="'+esc(s.name)+'">'+btn('renamed','決定','check','prime'));
    case 'renamed':s.name=$('#name').value.trim()||s.name;save();return render();
  }
}
// AudioContext は最初の操作で開始する。
const sound=(()=>{
  let ctx,index=0,beat;
  const note=(tone,duration,volume,time=0,type='sine')=>{
    if(!ctx||document.hidden)return;
    const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+time;
    osc.frequency.value=440*2**((tone-69)/12);osc.type=type;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.017);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01)
  };
  function pulse(){
    if(!cfg.music||document.hidden)return;
    let fight=screen==='battle';
    let root=(fight?[50,46,48,45]:[50,45,47,43])[Math.floor(index/8)%4];
    let seq=fight?[0,12,7,15,7,12,14,7]:[12,19,24,26,19,16,21,19];
    if(index%4===0)note(root,1.4,.038);
    let delta=seq[index%8];
    if(delta===16&&root===47)delta--;
    note(root+delta,.77,.021,0,'triangle');index++;
  }
  return a=>{
    try{
      ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
      if(cfg.music&&!beat){pulse();beat=setInterval(pulse,360)}
      if(!cfg.music&&beat){clearInterval(beat);beat=null}
      if(!cfg.sound)return;
      if(screen==='reward'&&['act','path'].includes(a)||screen==='end'&&a==='act'){
        [62,66,69,74].forEach((p,i)=>note(p,.53,.053,i*.087));return
      }
      if(a==='act'){note(45,.23,.072,0,'triangle');note(57,.14,.03,.04);return}
      note(a==='close'?64:74,.11,.028);if(['depart','starter','train','potion'].includes(a))note(81,.39,.045,.08)
    }catch{}
  }
})();
