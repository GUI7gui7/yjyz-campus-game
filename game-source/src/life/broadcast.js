// A single class project follows the player through timetable and grade changes.
// Actions in the game record a take. Opening a destination never counts as one.
// The story banner lives in the page layer, so the headless tests can skip it.
const storyBanner=(...args)=>{if(typeof questFX!=='undefined')questFX.banner(...args)};
const storyBannerNow=(...args)=>{if(typeof questFX!=='undefined')questFX.bannerNow(...args)};
const chapterPath=(()=>{
 const state=progress.broadcast??={takes:{},route:'',outro:''};
 const takes=state.takes;
 const places=['接下邀请','下课铃','饭堂碰杯','校园采声','节目封面','校庆登台'];
 const ids=['crew','lesson','meal','sound','cover','lights'];
 const finished=()=>!!state.outro;
 const step=()=>{const i=ids.findIndex(id=>!takes[id]);return i<0?ids.length:i};
 const words={
  crew:'阿杰在群里改了三次节目名。最后一版叫《放学以后》。',
  lesson:'老师说了声“下课”，全班椅子一起往后挪。丁真翻了三次笔记，才想起笔就夹在耳朵上。',
  meal:'阿杰拿筷子轻轻敲了一下汤碗。“第一遍没录上？我再去盛一碗！”',
  solo:'你录下了饭堂最响亮的一句“同学，后面还有位置！”',
  sport:'球场上有人喊“再来一个！”大哥说自己没喊，录音里偏偏他的声音最响。',
  ducks:'天鹅池边，最后一只小鸭慢了半拍。分志举着相机，正好拍下它追上队伍的一刻。',
  sale:'你把义卖摊的手作放在录音带旁，林溪蹲下来找了个好角度。',
  photo:'动漫社的合影里，有人在最后一排比了个歪歪的心。',
  lights:'最后一盏灯亮了。台下先静了一秒，舍带头喊起班名，整片看台都跟上了。'
 };
 function record(id,value){
  if(!takes.crew&&id!=='crew'||takes[id])return '';
  const before=step();
  takes[id]={value,day:daynames[day],time:fmt(time)};
  save();
  const after=step();
  // Every collected sound reads like a chapter beat, not a silent counter.
  const at=ids.indexOf(id);
  storyBanner('✓','校庆主线 · 采声 +1',places[at],words[value]||'');
  if(after>before){
   if(after<ids.length)storyBanner('★','新目标',places[after],'');
   else storyBanner('★','校庆主线 · 全部收齐','放学以后 · 准备播出','六段声音都录好了。去校庆舞台，把节目播给全班听。');
  }
  return step()>before?'校庆主线 · '+(places[step()]||'谢幕时刻'):''
 }
 function note(event){
  if(event==='lesson')return record('lesson',event);
  if(event==='sport'||event==='ducks')return record('sound',event);
  if(event==='meal')return record('meal','solo');
  if(event==='sale'||event==='photo')return record('cover',event);
  if(event==='lights'){
   heartStory.onMoment('festival');
   if(step()===5)return record('lights',event)
  }
  return ''
 }
 function friendMeal(){record('meal','meal')}
 function accept(route){
  if(step()!==0||!['ducks','sport'].includes(route))return;
  state.route=route;
  record('crew','crew');
  const [, ,sale,photo]=schoolFair.stamps();
  if(sale||photo)record('cover',photo?'photo':'sale');
  journal()
 }
 function info(){
  const pond=state.route==='ducks',i=step();
  const card=[
   ['校庆的空白节目单','阿杰','“广播站留了一个节目位。把我们每天听到的声音剪在一起，你来当制作人，行吗？”','接下邀请','chapterPath.intro()'],
   ['收好最后一声铃','周遥','“别急着冲出教室。答完一道课堂练习，等老师喊下课，第一段就有了。”','跟课表去上课','term.lesson()'],
   ['饭堂，老地方见','阿杰','“汤碗碰在一起是什么音？午饭或晚饭见！”赴约点餐，自己在饭堂吃一顿也行。','一起去吃饭','mealInvites.open()'],
   pond?['慢半拍的小鸭','周遥','“有人在天鹅池试音呢。”喂到至少一只鸭子，结束这轮投食，带回湖边的声音。','去天鹅池','duckPond.start()']:
    ['再来一个！','阿杰','“输赢不重要，你听场边那一声。”完成任意一场运动，收录同学的欢呼。','选一场比赛','exercise()'],
   ['封面还差一张','林溪','“把今天留在磁带封面上吧。”去动漫社拍一张合影，或在义卖摊挑一件手作。','动漫社合影','schoolFair.enter(3)'],
   ['轮到我们上台了','周遥','“我推音量，你管灯光。”记住四盏灯的顺序，在舞台上依次点亮，就能解锁走廊烟花。','点亮校庆舞台','schoolFair.enter(0)'],
   finished()?['放学以后 · 已播出','阿杰',state.outro==='laugh'?'“每次重听都能听见我笑。好吧，我承认，这句真的值。”':'“广播里有咱们的名字，楼上楼下都听见了！”','重听班级节目','chapterPath.finale()']:
    ['最后一句，留给你','阿杰','“别关麦！我们还欠全班一句谢幕词。”选好结尾，一起去教学楼走廊看烟花。','录下谢幕词','chapterPath.finale()']
  ][i];
  return {i,title:card[0],who:card[1],line:card[2],action:card[3],fn:card[4],count:Object.keys(takes).length}
 }
 function other(){
  const i=step();
  if(i===3)return btn(state.route==='ducks'?'改去球场':'改去天鹅池','walkGuide.change()');
  return ''
 }
 function swap(){
  if(step()!==3)return;
  state.route=state.route==='ducks'?'sport':'ducks';save()
 }
 function intro(){
  if(step())return journal();
  novel.show({title:'放学以后 · 校庆特辑',actor:'阿杰',lines:[
   ['阿杰','校庆节目单发下来了。咱班那一栏还是空的。'],
   ['林溪','谁说一定要唱歌呀？一听见下课铃，我就知道自己在哪儿。','smile'],
   ['周遥','有道理！我剪声音，林溪画封面。你来决定，我们去哪儿采声？','smile']
  ],choices:[['去球场听欢呼',()=>accept('sport')],['去天鹅池听鸭叫',()=>accept('ducks')]],back:()=>journal()})
 }
 function scrapbook(){
  const lines=ids.map((id,k)=>{
   const t=takes[id];
   return '<li class="'+(t?'collected':'')+'"><b>'+(t?'✓ ':'')+places[k]+'</b><span>'+(t?t.day+' · '+t.time:'待收集')+'</span>'+(t?'<p>'+words[t.value]+'</p>':'')+'</li>'
  });
  modal('takes','我们的录音带','放学以后　·　校庆采声记录','<ol class="castTape">'+lines.join('')+'</ol>'+btn('返回主线','journal()','go')+(finished()?btn('重听节目','chapterPath.finale()'):''))
 }
 function sign(choice){
  if(step()!==6||finished()||!['laugh','name'].includes(choice))return;
  state.outro=choice;
  state.credit=formName(yearProfile(),true)+' · '+String(character.name).slice(0,12);
  progress.social+=5;save();finale();play();
  storyBannerNow('★','校庆特辑 · 已播出','放学以后','你们的声音，留在了一整年的校园广播里。');
 }
 let nextPlay=0;
 function play(){
  if(!finished()||performance.now()<nextPlay)return;
  nextPlay=performance.now()+5100;
  initSound();
  const phrase=takes.sound.value==='ducks'?[440,523,440,330]:[392,392,523,659];
  [659,523,587,392,784,988,...phrase,...(state.outro==='laugh'?[880,784,659,523]:[523,659,784,1047])].forEach((n,i)=>{
   tone(n,i===13?1.3:.48,i*.29,.06);
   if(i%2===0)tone(n/2,.7,i*.29,.024)
  });
  const status=$('castPlay');
  if(!status)return;
  status.textContent=sound&&audioCtx?'正在播放 · 约 5 秒':'音效已关，可在设置开启';
  setTimeout(()=>{if(status.isConnected)status.textContent='留给以后的我们'},5100)
 }
 function finale(){
  if(step()!==6)return journal();
  if(!finished())return novel.show({title:'最后一句，留给你',actor:'阿杰',mood:'smile',
   lines:[['旁白','阿杰在台下拼命冲你挥手。耳机里传来周遥的声音。'],['周遥','要把刚才笑场那一段剪掉吗？还是……就这么留下？']],
   choices:[['把那阵笑声也留下',()=>sign('laugh')],['喊一声我们班的名字',()=>sign('name')]],back:()=>journal()});
  const text=state.outro==='laugh'?'你没按静音。阿杰听见自己的笑声，笑得更响了。':'你数到三，台下和你一起喊出了班名。';
  modal('encore','放学以后 · 班级纪念带','校庆演出完成　·　交友 +5 已领取　·　走廊烟花已解锁',
   '<div class="castRecord"><small>阳江一中　 /　 校庆特辑</small><h2>'+esc(state.credit)+'</h2><p>下课铃　·　'+(takes.meal.value==='meal'?'汤碗声':'饭堂人声')+'　·　'+(takes.sound.value==='ducks'?'湖边鸭叫':'球场欢呼')+'</p><p>'+text+'</p><small id="castPlay" role="status">留给以后的我们</small></div>'+
   '<div class="castChoice">'+btn('去走廊看烟花','festival.night()','go')+btn('播放班级旋律','chapterPath.play()')+btn('下一篇 · 青春故事','youth.open()')+btn('回到手帐','journal()')+'</div>')
 }
 function continueLink(){
  return btn(step()===6?'谢幕与烟花':'继续校庆主线',step()===6?'chapterPath.finale()':'journal()','go')
 }
 return {info,note,friendMeal,accept,intro,other,swap,pond:()=>state.route==='ducks',finished,scrapbook,sign,play,finale,continueLink,places,has:i=>!!takes[ids[i]]}
})();
