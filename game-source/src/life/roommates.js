// Dorm events have their own journal. They neither count as a school meal
// nor complete a class, a trip to the sports field or a festival objective.
const dormLife=(()=>{
 const log=progress.dormLife??={};
 const today=()=>getItem('schoolCalendar',{})?.today||'start';
 const rainy=()=>weatherLabel()==='雨天';
 const indoors=()=>activeB?.kind==='dorm'&&inside(activeB)&&roomAt(activeB)>0;
 const address=()=>activeB.id+'-'+activeF+'-'+roomAt(activeB);
 const cast=()=>activeB.id==='d2'?['嘉琪','晓雨','阿昕']:['阿杰','舍','阿乐'];
 const done=k=>log[k]?.date===today();
 const clothesHere=()=>log.clothes?.room===address();
 const available=()=>log.clothes.date!==today()||time>=log.clothes.ready;
 function link(){
  return btn('宿舍日常'+(log.message?' · 新留言':''),'dormLife.open()','go')
 }
 function awake(){
  if(!indoors()||log.woke===today())return;
  log.woke=today();
  const messages=[];
  if(log.promise){
   messages.push(log.promise);
   delete log.promise
  }
  if(clothesHere()){
   if(rainy())log.clothes.sheltered=true;
   messages.push(log.clothes.sheltered?'昨晚把衣服移进来了，起床记得收！':'你的校服干啦，夹子留给我用一下。')
  }
  if(log.supper?.snack&&log.supper.date!==today()&&!log.supper.replied){
   messages.push(log.supper.snack==='橘子'?'昨天分的橘子很甜，今天换我带水果。':'昨天的'+log.supper.snack+'好吃吧？我先去给大家排队买早餐了。');
   log.supper.replied=true
  }
  if(log.song&&log.song.date!==today()&&!log.song.encore){
   messages.push('早操路上，隔壁寝室也在哼咱们昨晚唱的那句！');
   log.song.encore=true
  }
  if(messages.length)log.message=messages.join(' ');
  save()
 }
 function chat(title,lines,choices){
  const actor=lines[0][0];
  novel.show({title,actor,lines,choices,back:open})
 }
 // Resolve the choice once, even if somebody double-taps a reply or reloads.
 function settle(key,minutes,score,cost,lines,extra={},commit=()=>{}){
  if(!indoors()||menu!==(key==='song'?'dormSong':'novel')||done(key))return open();
  if(progress.card<cost){toast('游戏校园卡余额不足');return open()}
  log[key]={date:today(),...extra};
  commit();
  progress.card-=cost;progress.social+=score;
  // Leave the day transition to bedtime, even when playing late at night.
  const elapsed=Math.min(minutes,Math.max(0,1439-Math.ceil(time)));
  advance(elapsed,false);save();
  const title='交友 +'+score+(elapsed?' · '+elapsed+' 分钟':'')+(cost?' · 校园卡 −'+cost:'');
  chat(title,lines,[['继续宿舍日常',open],['回到寝室',closeMenu]])
 }
 function supper(){
  const [host,pal]=cast();
  const memory=log.supper?.snack;
  const recall=memory==='橘子'?'上回那个橘子，最后一瓣你还分了三份。今天我请大家吃水果。':
   memory==='绿豆糖水'?'上回糖水里的最后一颗绿豆，你们猜拳猜了半天。':
   memory==='炒河粉'?'上次抢着倒垃圾的人，这次准备好了吗？':'你上回还说只尝一口，结果整盒粉都是你吃的。';
  const split=(snack,cost)=>()=>{
   settle('supper',12,2,cost,[
    [host,'这盒'+snack+'谁写的备注？“请把最后一口留给洗碗的人。”'],
    [pal,'我们用的一次性餐盒。'],
    ['旁白','全寝室静了一秒，一齐伸手去抢垃圾袋。'],
    [host,'行，今天你倒垃圾！明天的早餐我来排队。']
   ],{snack})
  };
  const options=[];
  if(progress.card>=8)options.push(['拼一份炒河粉 · 校园卡 8 元',split('炒河粉',8)]);
  if(progress.card>=5)options.push(['一起分糖水 · 校园卡 5 元',split('绿豆糖水',5)]);
  options.push(['我带了橘子，分给大家',()=>settle('supper',6,1,0,[
   [pal,'一人两瓣……哎，怎么还多一瓣？'],[host,'最后一瓣给今天最想家的人。'],
   ['旁白','几双手在空中犹豫了一下，把橘子掰成了更小的几份。']
  ],{snack:'橘子'})],['先不吃了',open]);
  chat('拼外卖 · 游戏校园卡 '+progress.card+' 元',[
   [host,host==='阿杰'?'寝室拼单，最后一个名额！不饿也可以来坐坐。':'把椅子都挪一挪，坐成一圈好聊天。今天我来记大家想吃什么！'],
   [pal,recall],
   [host,progress.card<5?'你卡里没多少钱了。分点水果也好！':'咱们几个平摊，你想吃哪样？']
  ],options)
 }
 function wash(){
  const [,pal]=cast();
  const wet=rainy();
  const hang=(share)=>()=>{
   const lines=share?[
    [pal,'你帮我拧衣服，我帮你认袜子。看，这只袜子有颗小星星。'],
    ['我','可我两只袜子都没有星星啊。'],
    [pal,'……难怪隔壁找了一下午。快去还人家！']
   ]:[
    [pal,'咦，你也在校服领口缝了个小记号？'],
    ['我','嗯，我妈缝的，怕我又收错。'],
    [pal,'我这件也是。两只歪歪扭扭的小月亮，挂一块儿还挺好看。']
   ];
   lines.push([pal,wet?'外面下雨，先挂在门里，别淋湿了。':'趁还有风，挂到阳台去。等干了记得来收。']);
   settle('wash',10,1,0,lines,{},()=>{
    log.clothes={room:address(),date:today(),ready:time+10+(wet?40:20),sheltered:wet}
   })
  };
  chat('阳台 · 谁的白袜子',[[pal,'我负责把洗衣液倒进盆里，你帮我按住盆。'],
   ['旁白','水里漂起一只孤零零的白袜子。'],[pal,'救命，这已经是第三只了。']],[
    ['一起搓洗，顺便找袜子',hang(true)],['边洗边聊家里的事',hang(false)],['待会儿再来',open]
   ])
 }
 function collect(){
  const [,pal]=cast();
  if(!clothesHere())return open();
  const wet=rainy()&&!log.clothes.sheltered;
  if(wet){
   log.clothes.sheltered=true;save()
  }
  const ready=available();
  const line=wet?'快接住！刚飘了几滴雨，我把你那件也抢进来了。':
   log.clothes.sheltered?'衣架给你挂在上铺旁边了。':'太阳把袖口晒得暖烘烘的。';
  const later=log.clothes.ready>=1440?'睡醒再来看看吧。':fmt(log.clothes.ready)+' 左右再看看，睡醒来也行。';
  chat('阳台 · 风里的校服',[[pal,line],[pal,ready?'已经干透了，来收吧。':'还有点潮。'+later]],
   ready?[['收衣服，帮舍友叠好',()=>{
    if(!clothesHere())return open();
    delete log.clothes;save();
    chat('床头的小纸条',[[pal,'你把我的校服叠得这么方正，明天值日检查就交给你啦！']],[['继续宿舍日常',open]])
   }],['一会儿收',open]]:[['先聊点别的',open]])
 }
 const tunes=[
  [[0,2,3,2,1,0],'窗边晾着风，等下课的钟。'],
  [[2,1,0,1,3,2],'走廊的月亮，照亮半张床。'],
  [[1,2,0,2,3,1],'借我一束光，折成纸飞机。']
 ];
 function sing(){
  const [host,,singer]=cast();
  const [notes,lyric]=tunes[(day+activeF)%tunes.length];
  const sheet=notes.map(i=>['哆','来','咪','嗦'][i]).join('　');
  const sound=i=>tone([392,440,493.88,587.33][i],.28,0,.052);
  let n=0;
  modal('dormSong','一起唱歌 · 校庆小合唱',singer+'敲着杯子带拍子，照着谱子唱完六个音。'+(done('song')?'　今天已经排练过，可以自由重唱。':''),
   '<div class="card"><h3>'+lyric+'</h3><p id="dormScore">'+sheet+'</p>'+
   '<div class="row wrap">'+['哆','来','咪','嗦'].map((s,i)=>'<button class="go" style="flex:1;min-height:48px;background:'+['#11695e','#246a8b','#6d5093','#a4465f'][i]+'" data-note="'+i+'">'+s+'</button>').join('')+
   '</div><p id="dormBeat" role="status">轮到你了　0 / 6</p></div><div class="row wrap">'+
   '<button class="btn" id="dormReplay">听一遍</button>'+link()+'</div>');
  const score=$('dormScore'),beat=$('dormBeat');
  let playback=0;
  function play(){
   const run=++playback;
   for(const [i,key] of notes.entries()){
    setTimeout(()=>{if(run===playback&&menu==='dormSong'&&score===$('dormScore'))sound(key)},i*330)
   }
  }
  for(const b of document.querySelectorAll('#content [data-note]'))b.onclick=()=>{
   if(menu!=='dormSong'||score!==$('dormScore')||!indoors())return;
   playback++;
   const key=Number(b.dataset.note);sound(key);
   if(key!==notes[n]){beat.textContent=singer+'笑着给你打拍子。再试这一个音！';return}
   score.textContent=sheet.split('　').map((s,i)=>i<=n?'✓':s).join('　');
   beat.textContent='合唱中　'+(++n)+' / 6';
   if(n===notes.length){
    const lines=[[singer,'“'+lyric+'”'],[host,'隔壁敲墙了！'],[singer,'听清楚，人家敲的是下一句的拍子。']];
    if(done('song'))chat('安可 · 又一次唱齐了',lines,[['继续宿舍日常',open]]);
    else settle('song',8,2,0,lines,{lyric})
   }
  };
  $('dormReplay').onclick=play;play()
 }
 function whisper(){
  const [,pal,singer]=cast();
  const question=[
   '你说，毕业以后，咱们还会这么挤在一块儿说话吗？',
   '刚开学的时候我连翻身都怕吵醒你们。你们还记得第一天吗？',
   '今晚的风扇好像比平时响。明早要是不用早读，你最想做什么？',
   '你刚才叹气了吧？我也没睡。要不一人说一件藏了很久的事？',
   '周末你们都回家了，留校的人怎么办？我的床头可还缺张合影。'
  ][day];
  const promise=(text,lines)=>()=>{
   settle('night',5,2,0,lines,{},()=>{log.promise=text})
  };
  chat('熄灯夜谈 · 谁还没睡',[
   [pal,pal==='舍'?'睡着的吱一声。':'还有谁没睡吗？我把台灯调暗点。'],
   [singer,singer==='阿乐'?'吱。':'我在数窗外的脚步声。'],[pal,question]
  ],[
   ['明早全寝拍张合照',promise('洗把脸再出门，大家说好在寝室门口拍合照的。',[
    [singer,'那我一定要站第一排！'],[pal,'行。我把闹钟往前拨五分钟，一个也不许落下。']])],
   ['其实我有点怕下次考试',promise('错题本放你床边了。早餐后咱们一起看第一题。',[
    [pal,'我也是。刚才我背公式的时候，居然背成了咱们寝室的门牌号。'],
    [singer,'明早我带错题本。咱们一起捋一遍，不会就问。']])],
   ['约好以后还一起唱歌',promise('今早走廊有回声，来跟我们试试昨天约好的合唱！',[
    [singer,'那就把每个人的名字写进最后一段。'],[pal,'到时候谁也不能装作忘了歌词。']])],
   ['先听大家聊',open]
  ])
 }
 function open(){
  if(!indoors()){
   const p=bedtime.room();
   return modal('dormPlan','宿舍日常','回到学生宿舍房间，就能和舍友一起玩。',
    '<div class="card"><b>'+esc(p.b.name)+' · '+p.level+'0'+p.room+' 室</b><p>拼外卖、洗衣服、排练合唱，或聊聊熄灯前的心事。</p></div>'+
    btn('步行回寝室','walkGuide.dorm()','go'))
  }
  const [host,pal,singer]=cast();
  const line=log.message?'<div class="card"><b>醒来后的床头留言</b><p>'+esc(log.message)+'</p>'+btn('收好留言','dormLife.read()')+'</div>':'';
  const own=log.clothes&&clothesHere();
  const state=own?available()?'收衣服':rainy()?'下雨了，去阳台':'看看晾衣架':log.clothes?'回原寝室收衣':'洗衣服';
  const option=(id,title,hint,finished)=>'<button type="button" class="btn" style="text-align:left;white-space:normal;line-height:1.6;opacity:'+
   (finished?'.67':'1')+'" data-dorm="'+id+'"'+(finished?' disabled':'')+'>'+title+'<br><small>'+(finished?'今天已完成':hint)+'</small></button>';
  modal('roommates','宿舍日常',activeB.name+' · '+activeF+'0'+roomAt(activeB)+' 室　'+fmt(time)+'　游戏校园卡 '+progress.card+' 元',
   line+'<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:12px 0">'+
   option('supper','一起拼外卖',host+'问你吃粉还是喝糖水',done('supper'))+
   option('wash',state,log.clothes&&!own?'看看上次洗衣的位置':own&&!available()&&log.clothes.ready<1440?fmt(log.clothes.ready)+' 左右再来收衣':pal+'在阳台等你',!log.clothes&&done('wash'))+
   option('sing','一起唱歌',done('song')?'再唱一遍':singer+'要排校庆节目',false)+
   option('night','熄灯夜谈','被子里的悄悄话',done('night'))+
   '</div><div class="row wrap">'+btn('睡到明天','bedtime.open()','go')+btn('回到寝室','closeMenu()')+'</div>');
  for(const b of document.querySelectorAll('#content [data-dorm]'))b.onclick=()=>{
   if(!b.disabled&&menu==='roommates'&&indoors())({supper,wash:own?collect:log.clothes?findClothes:wash,sing,night:whisper})[b.dataset.dorm]()
  }
 }
 function home(){
  const p=bedtime.room(true);walkGuide.to(p.b.id,p.level,p.room,'','宿舍日常',open)
 }
 function findClothes(){
  const [id,f,n]=log.clothes.room.split('-');
  const b=byId[id];
  if(b?.kind!=='dorm'||!(f>=1&&f<=b.levels&&n>=1&&n<=4))return;
  modal('clothes','上次的衣架','衣服还在'+b.name+' '+Number(f)+'0'+Number(n)+' 室。',
   btn('返回收衣服',"walkGuide.to('"+b.id+"',"+Number(f)+","+Number(n)+",'','收衣服',dormLife.open)",'go')+' '+link())
 }
 function read(){delete log.message;save();open()}
 return {open,link,awake,home,read,rehearse:()=>indoors()?sing():open(),practiced:()=>done('song')}
})();
