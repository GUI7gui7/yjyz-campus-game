const schoolFair=(()=>{
 const cards=[
  ['anniversary','校庆日','点亮舞台','记住灯序，演奏四个音符。','#fff1cd','#8a5628'],
  ['sports','运动会','班级积分赛','短跑、投篮、游泳，三项接力。','#dfeeff','#255884'],
  ['sale','爱心义卖','手作小铺','用游戏校园卡收藏手作。','#fce5e5','#923e4d'],
  ['cos','动漫社','原创装扮摄影','两组原创角色轮换登台，可以合影或试穿。','#ece6ff','#604390']
 ];
 const products=[
  ['手绘湖畔书签',3,'美术社用水彩画下亭子的倒影。'],
  ['蓝白编织手绳',5,'劳动课留下的短线头，被编成了海浪。'],
  ['校园四季小册',8,'摄影社同学在同一棵树下等了一年。']
 ];
 const actors=[
  ['星砂术士','紫金礼帽 · 星杖','帽檐上的金星是我们一颗颗缝上去的。等我举起星杖，大家一起笑！','#674597'],
  ['潮汐信使','鱼鳍耳饰 · 贝壳挎包','漂流瓶里装着一张蓝色的小纸条。等会儿拍照，我把它举给你看！','#167468'],
  ['赤羽领航员','飞行夹克 · 折叠机翼','风镜戴好啦！我把纸飞机对准天空，咱们拍一张出发前的合影。','#ad4d2d']
,
  ['流火剑士','绯红飘带 · 舞台道具剑','披风上的火焰是同桌画的。等风吹起飘带，再拍一张吧！','#ae4326'],
  ['零度机甲','冰蓝光甲 · 科幻装甲','我们把旧纸箱拼成了外骨骼。倒数三秒，机甲启动！','#17588a'],
  ['樱铃魔法使','粉色蝴蝶结 · 花铃','闭上眼，听到花铃响了吗？这一张送给未来的我们。','#aa3670']
 ];
 const sports=[['run','100 米短跑'],['basket','五球投篮'],['swim','25 米自由泳']];
 const tones=['小鼓','风铃','木琴','手铃'],colors=['#a74a39','#155f88','#6f5193','#14715d'];
 // Purchases and the card balance are written together in the existing stats save.
 const state=progress.schoolFair??={lights:false,goods:[],teams:{},photos:[]};
 const team=()=>state.teams[schoolYear]??={};
 const total=()=>sports.reduce((n,[id])=>n+(team()[id]||0),0);
 const stamps=()=>[state.lights,sports.every(([id])=>Number.isFinite(team()[id])),state.goods.length>0,state.photos.length>0];
 const price=()=>state.goods.reduce((sum,i)=>sum+(products[i]?.[1]||0),0);
 const act=(label,method,primary=false)=>btn(label,'schoolFair.'+method,primary?'go':'btn');
 const styles=`<style>
 .sf{overflow-wrap:anywhere}.sf .grid{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));margin:14px 0}
 .sf .tile{padding:16px 18px;text-align:left;line-height:1.65;border-radius:16px;min-height:121px}
 .sf .tile:hover{box-shadow:inset 0 0 0 2px currentColor}
 .sf .tile b{font-size:19px;display:block;margin:4px 0}
 .sf small{font-size:12px}.sf .earned{border:1px solid currentColor;padding:1px 7px;border-radius:8px}
 .sf .head{padding:15px 18px;border-radius:15px;color:white;background:linear-gradient(110deg,#14495b,#10776d);margin-bottom:12px}
 .sf .head b{font-size:19px}.sf .head small{color:#d7f0e7}.sf .card{padding:13px 15px}.sf .card p{margin:4px 0 10px}
 .sf .lights{display:grid;gap:8px;grid-template-columns:repeat(4,1fr);margin:18px 0}
 .sf .lights>*{color:white;text-align:center;border-radius:12px;font-size:15px;font-weight:bold;padding:17px 2px}
 .sf .lights button{box-shadow:0 4px 0 #122b3640}.sf .lights button:active{transform:translateY(4px)}
 .sf .foot{border-top:1px solid #cfdfde;padding-top:12px;margin-top:14px}
 .sf .pic{display:block;width:100%;max-height:49vh;object-fit:contain;margin:10px auto;border-radius:12px}
 .sf .award{color:#0b7163;font-weight:bold;margin:8px 0}
 @media(max-width:560px){.sf .grid{grid-template-columns:1fr;gap:8px}.sf .tile{padding:11px 14px;min-height:0}.sf .tile b{font-size:17px;margin:1px 0}.sf .card{padding:11px 13px}}
 </style>`;
 let sequence=[],input=[],playing=false,livePhoto='',selected=0;
 function view(title,note,html,wide=false,plaza=false){
  const foot='<div class="row between wrap foot">'+
   (plaza?btn('回到广场','closeMenu()','go'):btn('返回校园','closeMenu()'))+act('活动中心','home()')+'</div>';
  modal('events',title,note,styles+'<div class="sf">'+html+foot+'</div>',!wide)
 }
 function home(){
  playing=false;
  const earned=stamps();
  const html='<div class="head row between wrap"><div><b>校园活动护照</b><br><small>校庆、运动会、义卖和摄影各有一枚徽章</small></div><b>'+earned.filter(Boolean).length+' / 4</b></div>'+
   '<div class="grid">'+cards.map(([id,tag,title,text,bg,ink],i)=>
   '<button class="tile" style="background:'+bg+';color:'+ink+'" onclick="schoolFair.enter('+i+')"><span class="row between"><strong>'+tag+'</strong><small class="earned">'+(earned[i]?'✓ 已点亮':'待收集')+'</small></span><b>'+title+'　›</b><small>'+text+'</small></button>').join('')+'</div>'+
   '<div class="row between wrap">'+btn('回到日记','journal()')+btn('返回校园','closeMenu()')+'</div>';
  modal('events','校园活动中心','选择项目，跟着金线走到现场，再按 E 或点互动。',styles+campusAgenda.card()+'<div class="sf">'+html+'</div>',false)
 }
 function enter(i){
  if(i===1)return meet();
  if(![0,2,3].includes(i))return;
  const at=i===0?[0,28.5]:i===2?[-8.4,27.5]:[8.7,27.4];
  const name=i===0?'校庆舞台':i===2?'爱心义卖摊':'动漫社摄影棚';
  const action=i===0?'点亮舞台':i===2?'挑选手作':'和社员合影';
  return walkGuide.to('walk',0,0,'升旗广场 · '+name,action,()=>{
   fair.prepare();
   if(i===0)return lights();
   if(i===2)return sale();
   club()
  },{at,radius:i===2?4:3,group:cards[i][1],prepare:true})
 }
 function lights(){
  playing=false;input=[];sequence=[0,1,2,3];
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sequence[i],sequence[j]]=[sequence[j],sequence[i]]}
  view('校庆日 · 点亮舞台','已到升旗广场，关闭面板可看舞台。',stage('按从左到右的顺序记住四盏灯。开始后，按刚才的顺序点亮它们。',sequence)+
   '<div class="row between wrap">'+act('开始挑战','begin()',true)+act('换个顺序','lights()')+'</div>'+
   (state.lights?'<div class="award">已获得「舞台之光」</div>':''),false,true)
 }
 function stage(text,values){
  return '<div class="card"><b>'+text+'</b><div class="lights">'+values.map(i=>'<span style="background:'+colors[i]+'">'+tones[i]+'</span>').join('')+'</div></div>'
 }
 function begin(){
  input=[];playing=true;initSound();playLights()
 }
 function playLights(){
  view('校庆日 · 记忆灯阵','已点亮 '+input.length+' / 4　·　按顺序点亮舞台灯。','<div class="card"><b>当前顺序</b><p>'+(input.map(i=>tones[i]).join('　→　')||'从第一盏灯开始吧。')+
   '</p><div class="lights">'+tones.map((v,i)=>'<button style="background:'+colors[i]+'" onclick="schoolFair.hit('+i+')">'+v+'</button>').join('')+'</div></div>'+act('再看一次灯序','replay()'),false,true)
 }
 function replay(){
  playing=false;view('校庆日 · 再试一次','记住顺序后重新挑战。',stage('灯光从左往右依次亮起。',sequence)+act('重新开始','begin()',true),false,true)
 }
 function hit(i){
  if(!playing||menu!=='events'||!tones[i])return;
  tone([392,494,587,784][i],.27,0,.05);
  if(sequence[input.length]!==i){
   playing=false;return view('校庆日 · 差一点','正确点亮 '+input.length+' 盏，下一盏应该是'+tones[sequence[input.length]]+'。',stage('看看正确的顺序。',sequence)+act('再试一次','begin()',true),false,true)
  }
  input.push(i);if(input.length<4)return playLights();
  playing=false;state.lights=true;save();bell();
  chapterPath.note('lights');
  view('校庆日 · 演出成功','全场的掌声响起来了。',stage('四盏灯全部亮起，获得「舞台之光」徽章。',sequence)+chapterPath.continueLink()+act('再来一轮','lights()'),false,true)
 }
 function score(mode,raw){
  const rank=sports.find(([id])=>id===mode);if(!rank)return '';
  const m=String(raw).match(mode==='basket'?/^(\d+)\s*\/\s*5/:/(\d+)\s*分/);
  const points=typeof raw==='number'?raw:m?Number(m[1]):NaN;
  if(!Number.isFinite(points)||points<0)return '';
  const value=Math.min(100,Math.round(mode==='basket'?points*20:points));
  const was=stamps()[1],record=team();
  if(record[mode]===undefined||value>record[mode]){record[mode]=value;save()}
  return '运动会 · '+yearProfile().name+'班级 '+total()+' 分'+(!was&&stamps()[1]?'　获得「全能接力」':'')
 }
 function meet(){
  const ranks=[['本班',total()],['晴空班',185],['海风班',235]].sort((a,b)=>b[1]-a[1]);
  const html='<div class="head"><b>'+yearProfile().name+' · 本班 '+total()+' / 300 分</b><br><small>'+ranks.map(([n,v])=>n+' '+v).join('　·　')+'</small></div>'+
   sports.map(([id,label],i)=>'<div class="card row between wrap"><div><b>'+label+'</b><div class="muted">'+(team()[id]===undefined?'未参赛':'本班最佳 '+team()[id]+' 分')+'</div></div>'+
    btn('去'+['大田径场','篮球场','游泳池'][i],"playSport('"+id+"')",'go')+'</div>').join('')+
    '<div class="muted">短跑、游泳按赛后分数计分，投篮每中一球得 20 分。每项最高 100 分，重复参赛只取最佳。不同年级分别记录，对手为模拟班级。</div>'+
    '<div class="award">'+(stamps()[1]?'已获得「全能接力」':'完成三项即可获得「全能接力」徽章。')+'</div>';
  view('运动会 · 班级积分赛','选一项，沿金线步行到场。在场地内选择项目即可开赛。',html)
 }
 function sale(note=''){
  const html='<div class="head"><b>校园卡余额　¥'+progress.card+'</b><br><small>本次活动累计支持 ¥'+price()+'　·　每件限购一次</small></div>'+
   (note?'<p role="status" class="award">'+note+'</p>':'')+
   products.map(([name,cost,desc],i)=>'<div class="card"><div class="row between wrap"><b>'+name+'　¥'+cost+'</b>'+
    (state.goods.includes(i)?'<span class="award">已收藏</span>':act('选择','buy('+i+')'))+'</div><div class="muted">'+desc+'</div></div>').join('')+
   '<small>已到升旗广场。支持任意一件手作即可收集「爱心摊主」。</small>';
  view('爱心义卖 · 手作小铺','公益模拟，只使用游戏校园卡，不涉及真实捐款或付款。',html,false,true)
 }
 function buy(i,confirmed=false){
  if(!products[i]||state.goods.includes(i))return sale();
  const [name,cost,desc]=products[i];
  if(progress.card<cost)return sale('校园卡余额不足。去饭堂模拟充值后再来吧。');
  if(!confirmed)return view('确认支持这件手作？','只扣除游戏内校园卡余额。','<div class="card"><h3>'+name+'　¥'+cost+'</h3><p>'+desc+'</p>余额　¥'+progress.card+' → ¥'+(progress.card-cost)+'</div>'+
    '<div class="row between">'+act('取消','sale()')+act('确认扣除 ¥'+cost,'buy('+i+',true)',true)+'</div>',false,true);
  progress.card-=cost;state.goods.push(i);save();chapterPath.note('sale');sale('已收藏'+name+'，点亮「爱心摊主」。')
 }
 function wear(i){
  if(!actors[i]&&i!==-1)return;
  character.costume=i;character.chase=true;putItem('character-v1',character);
  closeMenu();toast(i===-1?'换回校服了':actors[i][0]+' · 已试穿，可在动漫社换回校服。')
 }
 let troupe=0;
 function club(next=troupe){
  troupe=next===1?1:0;
  fair.cast(troupe);
  const switches='<div class="row wrap" style="margin:0 0 14px">'+act('星海小队','club(0)',!troupe)+act('幻想小队','club(1)',!!troupe)+(actors[character.costume]?act('换回校服','wear(-1)'):'')+'</div>';
  const html=switches+actors.map(([name,look,,color],i)=>Math.floor(i/3)!==troupe?'':'<div class="card row between wrap" style="border-left:5px solid '+color+'"><div><b style="color:'+color+'">'+name+'</b><br><small>'+look+'</small></div>'+
    '<div class="row wrap">'+act('试穿','wear('+i+')')+act('见面合影','pose('+i+')',true)+'</div></div>').join('')+
   '<div class="row wrap between"><span class="muted">'+(state.photos.length?'已获得「定格青春」':'拍下第一张合影，点亮「定格青春」。')+'</span>'+act('查看相册','album()')+'</div>';
  view('动漫社 · 原创装扮摄影','广场上的三位同学都同意合影。关闭面板可以近看装扮。',html,false,true)
 }
 function pose(i){
  if(!actors[i]||Math.floor(i/3)!==troupe)return;
  selected=i;const [name,look,line]=actors[i];
  view(name+' · 见面会',look,'<div class="card"><p>“'+line+'”</p><span class="muted">拍摄当前广场三人合影，附上'+name+'的纪念相框。相册只保存每种相框最近的一张。</span></div>'+
   '<div class="row wrap between">'+act('回到动漫社','club()')+act('拍照留念','snap()',true)+'</div>',false,true)
 }
 function snap(){
  const i=selected,[name,,,color]=actors[i];if(Math.floor(i/3)!==troupe)return club();
  try{
   fair.portrait();
   const src=renderer.domElement,scale=Math.min(1,960/Math.max(src.width,src.height));
   const w=Math.round(src.width*scale),h=Math.min(Math.round(w*.76),Math.round(src.height*scale)),pad=Math.max(6,Math.round(w*.018)),bar=Math.max(54,Math.round(w*.092));
   const card=document.createElement('canvas');card.width=w+2*pad;card.height=h+2*pad+bar;
   const c=card.getContext('2d');c.fillStyle='#fffaf0';c.fillRect(0,0,card.width,card.height);
   const crop=h/scale;c.drawImage(src,0,Math.max(0,(src.height-crop)/2),src.width,crop,pad,pad,w,h);
   c.fillStyle=color;c.fillRect(pad,h+pad,w,4);c.textBaseline='middle';
   c.font='bold '+Math.round(bar*.35)+'px "Microsoft YaHei",sans-serif';c.fillText(name,pad*2,h+pad+bar*.56,w*.42);
   c.font=Math.round(bar*.235)+'px "Microsoft YaHei",sans-serif';c.textAlign='right';
   c.fillText('动漫社  /  '+daynames[day]+' '+fmt(time),w,h+pad+bar*.56,w*.5);
   livePhoto=card.toDataURL('image/jpeg',.86);
  }catch{
   return view('暂时无法拍照','请回到广场，重新进入动漫社再试。',act('返回动漫社','club()'),false,true)
  }
  if(!state.photos.includes(i))state.photos.push(i);
  save();chapterPath.note('photo');const kept=putItem('fair-shot-'+i,livePhoto);
  album(i,kept?'已收进本机相册，获得「定格青春」。':'本机相册空间不足，请先保存这张照片。',livePhoto)
 }
 function album(i=state.photos[state.photos.length-1],note='',fresh=''){
  const pic=fresh||getItem('fair-shot-'+i,'');
  let html='<div class="row wrap">'+state.photos.map(j=>act(actors[j][0],'album('+j+')',j===i)).join('')+'</div>';
  if(actors[i]&&typeof pic==='string'&&pic.startsWith('data:image/jpeg;base64,')){
   html+='<img class="pic" alt="广场动漫社合影" src="'+esc(pic)+'"><div class="row between wrap">'+act('回到动漫社','club()')+
    '<a class="go" download="校园日记-'+actors[i][0]+'.jpg" href="'+esc(pic)+'">保存照片</a></div>'
  }else html+='<p>这里还没有可查看的合影。</p>'+act('去拍照','club()',true);
  view('动漫社相册',note||'照片只保存在当前浏览器内，可另存到自己的设备。',html,true,true)
 }
 return {home,enter,score,lights,begin,replay,hit,sale,buy,club,pose,snap,album,wear,stamps,best:id=>team()[id]}
})();
function openEvents(){schoolFair.home()}
function eventScore(mode,score){return schoolFair.score(mode,score)}
