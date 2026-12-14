'use strict';
const D=FD,G=FG,$=q=>document.querySelector(q);
const icons={
  play:'M7 4l13 8-13 8z',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',
  book:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1z M12 6v15',
  gem:'M2 9l5-6h10l5 6-10 12z M2 9h20 M9 9l3 12 3-12-3-6z',
  star:'M12 1q1.5 9.5 11 11-9.5 1-11 11Q11 13 1 12 11 10.5 12 1z',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15m6 3V6',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 7l-2 7-6 3 2-7z',
  home:'M2 11L12 2l10 9M5 9v12h5v-7h4v7h5V9',
  heart:'M12 21C-7 9 6-2 12 7c6-9 19 2 0 14z',
  close:'M5 5l14 14M19 5L5 19',music:'M9 17V5l11-2v12M9 9l11-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0',
  settings:'M4 6h16M4 12h16M4 18h16M9 4v4m7 2v4M7 16v4',
  shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM12 6v12',
  attack:'M3 21l6-6M5 12l7 7M7 14L17 3l4-1-1 5L10 17',
  potion:'M9 3h6M10 3v5a7 7 0 1 0 4 0V3M6 13q3-2 6 0t6 0',
  fire:'M12 22C0 21 5 10 8 9c-1 5 3 3 3-7 10 7 12 19 1 20z',
  check:'M3 12l6 6L21 5',talk:'M3 3h18v13H10l-6 5v-5H3z M7 9h.1m4.8 0h.1m4.8 0h.1',
  bag:'M5 9a7 6 0 0 1 14 0v12H5z M9 3V1h6v2M5 11h14m-8 0v3h2v-3',
  moon:'M19 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13z',
  thread:'M3 6c0-4 14 1 18 9s-11 7-14 2S18 4 20 7 3 19 2 21',
};
function ic(key){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(icons[key]||icons.star)+'"/></svg>'}
function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function btn(action,label,key='',cls='',disable=false){return '<button type="button" class="'+cls+'" data-do="'+action+'" '+(disable?'disabled':'')+'>'+(key?ic(key):'')+label+'</button>'}
function round(a,k,label){return '<button class="round" data-do="'+a+'" title="'+label+'" aria-label="'+label+'">'+ic(k)+'</button>'}
function art(id,cls='',alt=''){
  let src=globalThis.fortImages?.[id]||'art/'+id+'.webp';
  return '<img draggable="false" class="'+cls+'" src="'+src+'" alt="'+alt+'">'
}
function actor(id,cls=''){return '<div class="actor '+cls+'">'+art(id)+'</div>'}
function avatar(id){return '<span class="avatar">'+art(id)+'</span>'}
function line(t){return '<div class="orn">'+ic('star')+t+ic('star')+'</div>'}
function row(...args){return '<div class="row">'+args.join('')+'</div>'}
function panel(body,cls=''){return '<section class="paper '+cls+'">'+body+'</section>'}
function hint(t){return '<div class="hint">'+t+'</div>'}
function scene(id='village'){
  const el=$('#scene');
  if(el.dataset.id===id)return;
  el.dataset.id=id;
  el.innerHTML=id==='village'?'':'<div class="land '+id+'"></div>';
}
function toolsBar(back=''){
  return '<header>'+(back?btn(back,'戻る','back','nav'):'')+'<div class="grow"></div>'+round('guide','book','冒険の手引き')+round('options','settings','設定')+'</header>'
}
let toastID;
function toast(t){$('#toast').textContent=t;clearTimeout(toastID);toastID=setTimeout(()=>$('#toast').textContent='',2600)}
function popup(title,body,wide=false){
  const p=$('#popup');p.className=wide?'wide':'';
  p.innerHTML='<div class="popbar"><h2>'+title+'</h2>'+round('close','close','閉じる')+'</div><div class="popbody">'+body+'</div>';
  if(!p.open)p.showModal();
  p.querySelector('.popbody').scrollTop=0;
}
function closePop(){$('#popup').close()}
function guide(i=0){
  let [t,d]=D.guide[i];
  popup('冒険の手引き　'+(i+1)+' / '+D.guide.length,
    '<div class="guide">'+art(['shannon','win','kate','annie','manon'][i])+'<div><h3>'+t+'</h3><p>'+d+'</p></div></div>'+
    row(btn('guide '+(i-1),'前へ','back','sub',i===0),btn(i===D.guide.length-1?'close':'guide '+(i+1),i===D.guide.length-1?'読み終える':'次へ','next','prime')))
}
function title(){
  scene();
  return toolsBar()+'<div class="cast">'+actor('bee','bee')+actor('shannon','mayor')+actor('hero','lead')+actor('slime','little')+'</div>'+
    '<div class="logo"><div class="crest"><i></i><b>✦</b><i></i></div><h1>夢路<span>の</span>フォルト</h1><div class="ribbon">夢の煌玉と粘魔の城</div><div class="mainMenu">'+
    (s?btn('continue','つづきから','play','start'):'')+btn('new','はじめから',s?'star':'play',s?'':'start')+
    btn('guide','冒険の手引き','book')+'</div></div><div class="edition">第一章　◇　Ver. 1.0</div>'
}
function story(){
  const [id,t,label,bg]=D.story[s.phase][s.line];
  scene(bg||(s.phase==='intro'?'village':'castle'));
  return toolsBar()+'<div class="story">'+actor(id)+'<button class="speech" data-do="next"><strong>'+(label||D.cast[id])+'</strong><span>'+words(t)+'</span><small>次へ '+ic('next')+'</small></button>'+
    (['end','encore'].includes(s.phase)?'':btn('skip','スキップ','next','nav skip'))+'</div>'
}
function words(t){return esc(t.replaceAll('{name}',s.name))}
function choose(){
  scene();
  return toolsBar() + panel(line('最初の相棒')+'<h2>どちらと旅に出ますか？</h2><div class="pair">'+
    [['bunny','ミミ','ウサギ娘','身軽な一跳びで攻撃をかわす。'],['slime','ルル','スライム娘','ぷるぷるの盾で守りながら反撃。']].map(([id,n,k,d])=>
      btn('starter '+id,art(id)+'<h3>'+n+'</h3>'+k+'<p>'+d+'</p>','','pick')).join('')+'</div>'+hint('もうひとりも、草原の腕試しで仲間にできます。'),'center choose')
}
function hub(){
  scene();
  let msg=s.clears?'地図を広げて、また旅をしませんか？　今度はあの人も、お城で腕試しをしてくれるそうですよ。':s.runs?'お帰りなさい！　仲間がLv.3になると、お手紙が届きますよ。ケイトさんに預けてあるそうです。':'ようこそ、'+esc(s.name)+'さん！　まずは「夢路をつくる」で、粘魔の城までの道を決めましょう。';
  return toolsBar()+'<div class="hub"><div class="host"><div class="bubble">'+msg+'</div>'+actor('shannon')+'</div>'+
  panel(line('拠点')+'<h2>フォルトの村</h2><div class="profile">'+avatar('hero')+'<div class="grow">'+esc(s.name)+'　Lv.1<br><small>最深 '+s.best+'階　・　踏破 '+s.clears+'回</small></div><b>'+ic('gem')+s.bank+'</b></div>'+
  '<div class="menu">'+btn('route','夢路をつくる','map','prime')+btn('roster','仲間と育成','heart')+btn('book','魔物娘図鑑','book')+btn('visit','村を歩く','talk')+'</div>'+hint('同行中　'+s.team.map(id=>D.girls?.[id]?.name||(id==='bunny'?'ミミ':'ルル')).join(' ・ ')),'lodge')+'</div>'
}
function visit(id='shannon'){
  let ids=['shannon','kate','manon','annie','win',...(s.clears?['azura']:[])];
  let a=D.talks[id];
  let i=s.talk[id]||0;s.talk[id]=(i+1)%a.length;save();
  popup('村を歩く','<div class="visitors">'+ids.map(k=>btn('visit '+k,avatar(k),'',k===id?'active':'').replace('class=', 'aria-label="'+D.cast[k]+'" class=')).join('')+'</div><div class="guide">'+art(id)+'<div><h3>'+D.cast[id]+'</h3><p>'+words(a[i])+'</p></div></div>'+hint('顔を選んで話しかける　・　同じ人をもう一度選ぶと別の話に'))
}
