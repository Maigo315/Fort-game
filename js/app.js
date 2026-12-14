'use strict';
const debugMode=new URLSearchParams(location.search).has('debug');
const key='fort.save.v1'+(debugMode?'.test':'');
let s=null,screen='title',cfg={sound:true,music:false,quiet:false},badSave=false;
try{ s=JSON.parse(localStorage.getItem(key));Object.assign(cfg,JSON.parse(localStorage.getItem('fort.options')));if(s!==null&&!validSave(s))throw Error() }
catch{badSave=true;s=null}
function save(){
  try{if(s)localStorage.setItem(key,JSON.stringify(s));localStorage.setItem('fort.options',JSON.stringify(cfg))}
  catch{toast('端末に保存できません。ページを閉じる前に設定から書き出してください。')}
}
function render(page=screen){
  const keep=screen===page&&['battle','explore','roster','book'].includes(page);
  const offset=keep?window.scrollY:0;
  screen=page;closePop();
  document.body.className=cfg.quiet?'quiet':'';
  const app=$('#app');app.className=page==='title'?'title':'page-'+page;
  app.innerHTML=(page==='title'?title():Object.hasOwn(D.story,page)?story():page==='starter'?choose():page==='hub'?hub():gameUI(page))+(debugMode?btn('debug','開発','','debug'):'');
  window.scrollTo(0,offset);
}
function options(){
  popup('設定','<div class="menu">'+[['sound','効果音'],['music','音楽'],['quiet','動きを減らす']].map(([k,t])=>btn('toggle '+k,t+'　'+(cfg[k]?'オン':'オフ'),k==='quiet'?'moon':'music','sub')).join('')+
    (s?btn('rename','名前を変える','heart')+btn('export','セーブを書き出す','bag'):'')+btn('import','セーブを読み込む','book')+(screen!=='title'?btn('title','タイトルに戻る','home'):'')+'</div>'+hint('この端末に自動保存されます。')+'<input type="file" accept=".json" id="importer" hidden>')
}
function act(a,b){
  switch(a){
    case 'guide':guide(Number(b||0));return;
    case 'close':closePop();return;
    case 'options':options();return;
    case 'toggle':cfg[b]=!cfg[b];save();document.body.className=cfg.quiet?'quiet':'';options();return;
    case 'title':render('title');return;
    case 'continue':render(s.phase);return;
    case 'new':
      popup('旅人の名前','<label for="name">この世界で、何と呼ばれたいですか？</label><input id="name" type="text" autocomplete="off" maxlength="10" value="ユウ">'+
        (s||badSave?'<p class="warn">開始すると現在のセーブを上書きします。</p>':'')+row(btn('close','戻る','back','sub'),btn('begin','物語を始める','play','prime')));
      $('#name').select();return;
    case 'begin':s=G.create($('#name').value.trim()||'ユウ');badSave=false;break;
    case 'next':case 'skip':
      if(a==='skip'||++s.line>=D.story[s.phase].length){
        s.line=0;if(s.phase==='intro')s.phase='starter';else if(['gate','rematch'].includes(s.phase))G.boss(s);else s.phase='result'
      }break;
    case 'starter':G.befriend(s,b);s.phase='hub';save();render('hub');guide();return;
    case 'visit':visit(b);return;
    default:return gameAct(a,b)
  }
  save();render(s.phase)
}
document.addEventListener('click',e=>{
  let el=e.target.closest('[data-do]');if(!el||el.disabled)return;
  let [a,b]=el.dataset.do.split(' ');act(a,b);sound(a);
});
document.addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'&&e.target.id==='name'){e.preventDefault();act($('[data-do="renamed"]')?'renamed':'begin')}});
$('#dust').innerHTML=Array.from({length:30},(_,i)=>'<i style="left:'+((i*37)%100)+'%;animation-delay:-'+i*1.37+'s;animation-duration:'+(9+i%11)+'s"></i>').join('');
render();
if(badSave)toast('保存データを読み取れません。設定から復元できます。');
