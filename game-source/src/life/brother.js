// The same classmate is available from the address book and in the room.
// Keep the classroom mesh lazy and avoid creating a second outdoor walker.
const bestFriend=(()=>{
 const story=progress.brother??={};
 let actor;
 const inClass=()=>isSeniorBlock(activeB)&&inside(activeB)&&isBrotherClass(activeB,activeF,roomAt(activeB));
 function position(){
  return pointAt(activeB,roomXs(activeB,activeF)[brotherRoom().room-1],-6.84)
 }
 function near(){
  return inClass()&&dist(P.x,P.z,...position())<3.8
 }
 function place(x,y,z,angle,t){
  if(!actor){actor=makeBrother();actor.name='大哥';softShadow(actor);scene.add(actor)}
  actor.visible=true;
  actor.position.set(x,y,z);
  actor.rotation.y=angle;
  actor.userData.pose(0,0,t)
 }
 function sideline(x,z,t){
  if(story.hoops)place(x-2.35,.046,z+1.12,.55,t)
 }
 function draw(){
  if(actor)actor.visible=false;
  if(!isSeniorBlock(activeB)||air||listening.active()||menu||!inside(activeB)||shownFriends.has('大哥')||mealInvites.companion()?.name==='大哥')return;
  const p=brotherRoom();
  if(activeB.id!==p.school||activeF!==p.level)return;
  const [x,z]=position(),d=dist(P.x,P.z,x,z);
  if(d<.54||d>12)return;
  place(x,(p.level-1)*H+.025,z,Math.atan2(P.x-x,P.z-z),gameSec)
 }
 function location(){
  const p=brotherRoom();
  return '高三（10）班 · '+byId[p.school].name+' '+p.level+'0'+p.room+(inClass()?' · 聊聊':' · 步行')
 }
 function find(){if(inClass())talk();else walkGuide.brother()}
 function sceneOf(title,lines,choices,next){
  novel.show({title,actor:'大哥',lines,choices,next})
 }
 function ask(){
  sceneOf('球场见 · 五球之约',[
   ['大哥','还记得刚入学那回吗？你五个球一个没进，还说是篮球没打足气。'],
   ['我','你还真去借了个打气筒。'],
   ['大哥','总不能当着全班拆你台吧！走，西区的篮筐等咱俩呢。']
  ],[['好，还是你给我捡球',()=>{story.hoops=true;save();walkGuide.brother('hoops')}],['先陪我坐会儿',talk]])
 }
 function scored(mode,points){
  if(!story.hoops||mode!=='basket'||!westBasket())return '';
  story.hoops=false;story.points=points;story.rounds=(story.rounds||0)+1;
  walkGuide.release('hoops');
  if(story.rounds===1)progress.social+=3;
  save();
  return (points?'大哥把球往你怀里一塞。“手感来了啊，换我！”':'大哥看了一眼球。“这球又没气了，咱俩都知道。”')+(story.rounds===1?'　交友 +3':'')
 }
 function problem(){
  sceneOf('草稿纸的背面',[
   ['我','一看见压轴题就慌。我上回连第一问都空着。'],
   ['大哥','我也慌。给你看个秘密，我把卷子折起来，只露一问。'],
   ['旁白','他用手掌挡住了后两问，草稿纸上只剩一行字。'],
   ['大哥','椭圆 x²/25 + y²/9 = 1。两个焦点之间有多远？']
  ],[['4，勾股算出来的',()=>answer(false)],['8，两个半焦距',()=>answer(true)],['其实我只是有点累',rest]])
 }
 function answer(ok){
  if(ok&&!story.solved){story.solved=true;progress.study++;save()}
  sceneOf('草稿纸的背面',[
   ['大哥',ok?'行啊！c² = 25 − 9 = 16，c = 4，焦距 2c 正好是 8。':'你算的是中心到一个焦点的距离。c² = 25 − 9，左右各 4，加起来是 8。'],
   ['大哥',ok?'这张纸归你了。考试的时候就想起咱俩拆的这一问。':'我在这儿丢过两回分，专门画了两个点。再来一次？']
  ],ok?[['下一问明天一起看',closeMenu]]:[['再试一次',problem],['我想歇一会儿',rest]])
 }
 function rest(){
  story.bench=true;save();
  sceneOf('好兄弟 · 留给你的座位',[
   ['旁白','大哥把试卷翻过去，拉开旁边的凳子。'],
   ['大哥','我上次考砸了，蹲在球场边系了十分钟鞋带。你就一直在边上给我递水。'],
   ['我','那天你穿的拖鞋。'],
   ['大哥','……就你记性好。今天换我陪你。想说就说，不想说咱俩就听会儿风。']
  ],[['在他旁边坐一会儿',()=>result('一起吹了五分钟的风。',5,0,1)],['那就陪我去打球吧',ask]])
 }
 function talk(){
  if(!inClass())return walkGuide.brother();
  walkGuide.release('class');
  const greeting=!story.met?'门口探个脑袋干嘛？连我都不认识啦？兄弟，快进来。':
   story.hoops?'球还在我桌底呢。说好了，去西区投五个，进不进都算。':
   story.rounds?story.points?'上回进了 '+story.points+' 个，今天是来找我签名，还是来给我捡球？':'打气筒我带来了。今天那个球没法背锅了。':
   story.bench?'给你留了把凳子。今天想说点什么，还是老样子，吹会儿风？':
   story.solved?'上回说好再看一道的，我把后两问也折好了。':'我就知道是你。整个走廊只有你敲门会打拍子。';
  if(!story.met){story.met=true;progress.social+=2;save()}
  const chat=()=>friendBoard.talk(walkers.find(w=>w.i===254));
  const answer=story.rounds?['要不下次换我给你捡球？','行。先说好，我要是真全投进了，你可别说我欺负你。']:
   story.hoops?['我还以为你自己先去了。','我都把球擦了两遍了。你再不走，球面上的字都快让我擦掉了。']:
   story.bench?['你今天穿的什么鞋？','有鞋带的。你要想坐会儿，今天我慢慢系。']:
   story.solved?['上次那张草稿纸我还留着。','哟，那我得练练字了。下次给你写张能看懂的。']:
   ['书包都背上了，还在这儿等我？','谁等你了，我就是……顺便多站了一会儿。走不走？'];
  sceneOf('高三（10）班 · 好兄弟',[
   ['大哥',greeting],
   ['我',answer[0]],['大哥',answer[1]]
  ],[[story.hoops?'去西区赴约':'约他去投篮',story.hoops?()=>walkGuide.brother('hoops'):ask],
     [story.solved?'陪我歇一会儿':'月考有点慌，陪我看看题',story.solved?rest:problem],
     ['聊聊班里的事',chat],['坐下听课',()=>listening.sit()]])
 }
 return {draw,sideline,near,talk,location,find,scored,waiting:()=>!!story.hoops}
})();
