'use strict';
// 数値とシナリオはここで差し替えられる。戦闘式は engine.js を参照。
Object.assign(FD,{
  balance:{
    heat:7,baseHP:92,hpStep:6,baseATK:12,atkStep:2,next:12,cap:6,training:[0,5,9,15,22,32],
    flask:36,initial:2,maxThread:5,guardPower:1.16,guardHit:.4,finisher:2.85,
    foeHP:22,hpSlope:3.3,riskHP:4,foeATK:5,atkSlope:.78,riskATK:2.45,
    eliteHP:1.25,eliteATK:1.15,eliteXP:5,eliteLoot:3,affinity:1.2,
  },
  dungeon:{name:'粘魔の城',span:6,sections:3,gate:19,last:20,
    boss:{name:'アズラディーネ',id:'azura',hp:700,atk:32,rage:6,limit:13,
      pattern:['hit','heavy','brace','drain','wind','crush'],
      second:['rapid','crush','brace','pierce','heavy','wind','crush']}},
  terrains:{
    field:{name:'風鈴草原',risk:1,xp:6,loot:2,desc:'戦闘後にHPを6回復',mark:'wheat',pool:[['bunny','slime','bee'],['bee','bunny','bloom'],['slime','owl','wolf']]},
    wood:{name:'蜜灯の森',risk:2,xp:9,loot:3,desc:'3の倍数ターンに敵がHPを6回復',mark:'leaf',pool:[['bee','bloom','bunny'],['bloom','owl','bat'],['owl','fox','bloom']]},
    cave:{name:'瑠璃の洞窟',risk:3,xp:12,loot:4,desc:'初手の敵に守り（被ダメージ半減）',mark:'quartz',pool:[['bat','slime','golem'],['golem','bat','silver'],['silver','golem','dragon']]},
    snow:{name:'星降る雪山',risk:4,xp:15,loot:5,desc:'戦闘開始時に糸を1失う',mark:'star',pool:[['wolf','owl','sylph'],['sylph','wolf','bunny'],['wolf','sylph','fox']]},
    volcano:{name:'紅蓮火山',risk:5,xp:18,loot:6,desc:'地熱で毎手HP −7（決着時も）',mark:'flame',pool:[['fox','golem','bee'],['dragon','fox','bat'],['dragon','silver','fox']]},
    castle:{name:'粘魔の城',risk:4,xp:15,loot:8,desc:'城門で一度だけ、最後の支度',pool:[['silver','dragon'],['silver','dragon'],['silver','dragon']]}
  },
  marks:{
    wheat:['麦穂の紋','最大HPと現在HPが18増える'],
    leaf:['木霊の紋','仲間の技を使うたびHPを5回復'],
    quartz:['晶洞の紋','防御で軽減する量が8増える'],
    star:['六花の紋','毎戦、開始時に糸を2得る'],
    flame:['紅蓮の紋','夢断ちの威力が攻撃力の0.7倍分増える'],
    bell:['鈴音の紋','薬を1個得る。薬の回復量が12増える'],
    sun:['陽光の紋','攻撃力が3増える'],
    wing:['翼の紋','敵HPが半分以下なら与ダメージが20%増す'],
    moon:['月影の紋','仲間の技の威力と回復量が25%増す'],
    dew:['朝露の紋','戦闘勝利ごとにHPを8回復']
  },
  events:{
    spring:['月映えの泉','木漏れ日のような光が、傷口を縫い合わせる。','HPを28回復','heart',{hp:28}],
    pack:['薬師の忘れ物','置き手紙には「見つけた人が、お薬代わりにどうぞ」。','薬を1個入手','potion',{pots:1}],
    thread:['迷子の糸巻き','行き止まりの糸を、ひとつずつ拾い上げる。','糸 +3、経験値 +4','thread',{thread:3,xp:4}],
    shrine:['願いごとの祠','青い炎に少しだけ、ぬくもりを分ける。','HP −12、経験値 +11','fire',{hp:-12,xp:11}],
    cook:['旅のパン屋','焼きたてをひとつ。お代は夢の結晶で。','結晶 −3、HPを45回復','heart',{loot:-3,hp:45}],
    gems:['光る足跡','誰かが落とした夢の粒。袋に入れると小さな鈴の音がした。','結晶を採集','gem',{loot:0}],
    camp:['城門の灯','最後の支度を整え、温かいスープを飲み干す。','HPを38回復、糸 +2','moon',{hp:38,thread:2}]
  },
  intents:{
    hit:['攻撃',1],heavy:['強打',1.85],wind:['力をためる',0],brace:['守りながら攻撃',.55],drain:['糸を奪う',.9],pierce:['貫き',1.12],rapid:['連撃',1.32],crush:['蒼の激震',2.32]
  },
  girls:{
    bunny:{name:'ミミ',kind:'ウサギ娘',home:'field',trait:'かけっこ好きのせっかち。待ち合わせには、たいてい前日に来る。',quote:'次の角まで競争ね！　よーい……もう走ってるよ！',bond:'最初の3ターン以内に勝つ',test:'quick',skill:'月面跳び',cost:3,power:1.12,dodge:true,cd:3,growth:'speed',pattern:['hit','rapid','wind','heavy']},
    slime:{name:'ルル',kind:'スライム娘',home:'field',trait:'丸くおだやか。よく転ぶ旅人に、膝当ての代わりを買って出る。',quote:'いっしょに、ころころ。坂道ならまかせてねぇ。',bond:'防御を1回使う',test:'guard',skill:'ぷるん返し',cost:2,power:.75,reflect:.65,shield:.85,cd:3,growth:'health',pattern:['hit','brace','heavy','hit']},
    bee:{name:'ハニカ',kind:'ミツバチ娘',home:'wood',trait:'几帳面な配達屋。蜜の小瓶に宛名と花の種類を書いて渡す。',quote:'本日より、あなた宛ての元気をお届けします！',bond:'勝った時に糸を2以上残す',test:'stock',skill:'蜜の小包',cost:2,power:1,heal:17,cd:3,growth:'health',pattern:['rapid','hit','wind','heavy']},
    bloom:{name:'フィオ',kind:'アルラウネ',home:'wood',trait:'世話好きな園芸家。自分の頭に咲く花だけは寝癖だと言い張る。',quote:'日当たりのいい席、空いてるかしら？',bond:'勝った時にHPが半分以上',test:'healthy',skill:'蔓の抱擁',cost:2,power:1.35,leech:.45,cd:3,growth:'health',pattern:['brace','hit','heavy','drain']},
    owl:{name:'ヨミ',kind:'フクロウ娘',home:'wood',trait:'夜更かしの記録係。遠征の記録には食後の感想が必ずつく。',quote:'今の一手、日記に書いてもいい？',bond:'仲間の技を1回使う',test:'skill',skill:'宵の栞',cost:1,power:1.15,pierce:true,bonus:2,cd:3,growth:'speed',pattern:['drain','heavy','brace','hit']},
    bat:{name:'ピピ',kind:'ワーバット',home:'cave',trait:'声の反響で道を探す歌い手。音を外した日は道にも迷う。',quote:'あなたの足音、いいリズム！　合わせて歌ってもいい？',bond:'通常攻撃でとどめを刺す',test:'lastHit',skill:'こだま歌',cost:2,power:1.65,weak:.4,cd:3,growth:'speed',pattern:['hit','drain','heavy','wind']},
    golem:{name:'コハク',kind:'ゴーレム',home:'cave',trait:'力持ちで慎重。握手の力加減を卵で練習している。',quote:'握手、成功。……もう一度、いい？',bond:'防御を2回使う',test:'twice',skill:'琥珀の砦',cost:2,power:.95,barrier:34,cd:3,growth:'health',pattern:['wind','heavy','brace','heavy']},
    silver:{name:'ギンカ',kind:'シルバースライム',home:'cave',trait:'古い硬貨を集める鑑定士。毎朝、自分も丁寧に磨き上げる。',quote:'その地図、値がつかないね。……最高の褒め言葉だよ。',bond:'今回の結晶を6個以上持って勝つ',test:'rich',skill:'銀の鏡',cost:3,power:1.6,reflect:.85,shield:.52,cd:3,growth:'power',pattern:['brace','drain','heavy','hit']},
    wolf:{name:'ユキ',kind:'フェンリル',home:'snow',trait:'一匹狼を名乗るが、後ろから付いてくる足音が大好き。',quote:'……遅い。待ってたんじゃない、番をしてたの。',bond:'強打のターンに防御する',test:'parry',skill:'白夜の牙',cost:2,power:1.55,execute:1.25,cd:2,growth:'power',pattern:['heavy','wind','rapid','hit']},
    sylph:{name:'ソヨ',kind:'シルフィ',home:'snow',trait:'気まぐれな風の精。気に入った帽子を何度も空に飛ばしては追いかける。',quote:'ほら、追い風。きみの背中に予約しておいたよ。',bond:'糸を一度4以上にする',test:'full',skill:'追い風',cost:1,power:.85,boost:1.85,cd:3,growth:'speed',pattern:['drain','hit','wind','heavy']},
    fox:{name:'コヨリ',kind:'妖狐',home:'volcano',trait:'いたずら上手のお祭り好き。尻尾が揺れるので嘘はすぐばれる。',quote:'むむ。おぬし、わらわの化かし甲斐があるのう。',bond:'夢断ちを1回使う',test:'burst',skill:'狐火の舞',cost:2,power:1.65,pierce:true,burn:.55,cd:3,growth:'power',pattern:['hit','brace','drain','heavy']},
    dragon:{name:'リゼ',kind:'ドラゴン娘',home:'volcano',trait:'誇り高い竜。火加減は完璧だが猫舌なので、食卓ではいつも最後になる。',quote:'私の背に乗る覚悟はある？　……まずは歩いて帰るわよ。',bond:'夢断ちでとどめを刺す',test:'finish',skill:'竜の息吹',cost:3,power:3.25,recoil:6,cd:3,growth:'power',pattern:['rapid','wind','heavy','hit']}
  }
});
