// The two table invitations follow today's timetable. They never replace an
// accepted errand on the classmates' board or open a modal over another scene.
const mealInvites=(()=>{
 const key='meal-invites-v1',saved=getItem(key,null);
 const book={slots:{...saved?.slots},total:Number.isSafeInteger(saved?.total)?saved.total:0,last:saved?.last};
 const seats=['靠窗那桌','风扇底下'];
 const buddies={
  '大哥':['兄弟',6,'你站那儿别动。我来接你，咱们边走边说。','这盘肉是阿姨多打的，刚好分你一半。'],
  '阿杰':['兄弟',8,'下课铃一响就走！先说好，走到楼下才许开始跑。','今天有鸡腿！来，咱俩碰一下碗。'],
  '小v':['闺蜜',3,'一起走嘛！你来当主角，我给咱们画一张饭堂大冒险。','你看！最后一格是你把最后一个饺子夹给我。'],
  '晓雨':['闺蜜',5,'我带了伞，晴天也能遮太阳。一起去吃饭吗？','今天慢慢吃吧。刚才路上说到哪儿了？'],
  '嘉琪':['闺蜜',13,'刚才都约了八个人，最后只剩咱俩。正好，我有小秘密要说。','别往后看！隔壁桌就是上次给我递纸条的那个人。'],
  '阿源':['兄弟',10],'阿乐':['兄弟',12],'文浩':['兄弟',18]
 };
 const regulars=['大哥','阿杰','小v','晓雨','嘉琪'];
 const preferred=getItem('meal-pal','');
 let pal=regulars.includes(preferred)?preferred:'',escort=null,lastMinute=-1;
 const lines=[
  ['阿杰','兄弟，老师刚说下课，后排三个人已经到楼下了。帮我看看还有鸡腿吗？','赶上最后一只鸡腿了，分你一半！'],
  ['大哥','说好只给你捡球的，结果还得给你留位置。来吃晚饭，汤快凉了。','给你加了个蛋。多拿了而已，别想太多。'],
  ['阿源','我今天带了副新眼镜，总算能在门口看清菜单了。你别走太快，我给你念！','多亏这眼镜，没把辣椒认成青菜。'],
  ['阿杰','今天云像不像一颗荷包蛋？我越看越饿。走啊，边吃边等晚霞。','我就低头喝了口汤，天怎么全红了？'],
  ['文浩','班上有人开了个赌局，赌我端汤能不洒。你在终点帮我作证吧？','一滴没洒，碗底的葱都没动。'],
  ['阿源','饭堂门口的猫又来了。这次它肯定认得我，陪我去验证一下？','它认得的是我手上的塑料袋。'],
  ['大哥','上午那套卷子挺难吧？先吃饭，哪题不会，吃完我陪你琢磨。','别急着收盘子。我拿筷子给你摆一下那道立体几何。'],
  ['文浩','校庆节目单把我名字印成了文诰。走，吃饭去，顺便教教我这个字怎么读。','还好上台前发现了，谢啦！'],
  ['阿乐','今天饭堂有冬瓜汤。你先去占位置，我来拿碗，老规矩？','我还多拿了一只碗，给迟到的阿杰。'],
  ['阿杰','这周最后一顿晚饭了。谁先吃完，谁陪另一个慢慢吃，不许偷跑啊。','下周还坐这儿，别忘了。']
 ];
 const mealName=i=>i?'晚饭':'午饭';
 const clock=t=>t===1440?'24:00':fmt(t);
 const persist=()=>putItem(key,book);
 const closed=state=>['declined','done','eaten'].includes(state);
 // A manual clock change edits the weekday, while sleeping advances the
 // school calendar. Rewinding the clock must not award the same meal twice.
 function plan(i){
  const list=week[day],target=i?1050:675,first=i?900:600,last=i?1320:900;
  const food=it=>byId[it.place]?.kind==='food';
  const meal=list.find(it=>food(it)&&(i?/晚餐|晚饭/:/午餐|午饭|中餐/).test(it.name))
   ||list.find(it=>food(it)&&it.a>=first&&it.a<last&&!/早餐|早饭|宵夜|夜宵|午餐|午饭|中餐|晚餐|晚饭/.test(it.name));
  const prev=meal&&list[list.indexOf(meal)-1];
  let start=meal?.a??target;
  if(prev&&!food(prev)&&start-prev.b<=20)start=prev.b;
  if(!meal){
   const lesson=list.filter(it=>it.b>=target-60&&it.b<=target+90&&!food(it)&&byId[it.place]?.kind!=='dorm')
    .sort((a,b)=>Math.abs(a.b-target)-Math.abs(b.b-target))[0];
   start=lesson?.b??target
  }
  const end=meal?.b??start+60,place=meal?.place??(i?'food2':'food');
  const id=schoolYear+'-'+day+'-'+i,date=seniorBoard.interval();
  const record=book.slots[id]?.date===date?book.slots[id]:null;
  const [host,text,endLine]=lines[day*2+i];
  const auto=typeof character!=='undefined'&&character.sex?regulars[2+(day+i)%3]:host;
  const name=regulars.includes(record?.host)?record.host:pal||auto;
  const [role,seed,ask,reply]=buddies[name];
  return {id,date,i,start,end,place,name,role,seed,ask:name===host?text:ask,reply:name===host?endLine:reply,record,...destination(byId[place],meal||{place})}
 }
 function current(){
  return [plan(0),plan(1)].find(q=>time>=q.start&&time<q.end&&!closed(q.record?.state))
 }
 function next(){
  return [plan(0),plan(1)].filter(q=>q.start>time&&!closed(q.record?.state)).sort((a,b)=>a.start-b.start)[0]
 }
 function mark(q,state,seat){
  book.slots[q.id]={date:q.date,state,seat,host:q.name};
  lastMinute=-1;
  persist()
 }
 function companion(){
  // Resolve once per game minute, even on 120 Hz displays.
  const minute=(schoolYear*5+day)*1440+Math.floor(time);
  if(minute!==lastMinute){
   const q=current();
   escort=q?.record?.state==='accepted'?q:null;
   lastMinute=minute
  }
  return escort
 }
 if(typeof window!=='undefined')window.addEventListener('campus-schedule-change',()=>{lastMinute=-1});
 function choose(){
  const q=current()||next();
  const options=['',...regulars].map((name,i)=>btn(name?buddies[name][0]+' · '+name:'随当天安排','mealInvites.select('+i+')',pal===name?'go':'btn')).join('');
  modal('mealPal','想和谁一起走？','午饭和晚饭可以选固定饭搭子。已经接受的约定照旧。','<div class="choices">'+options+'</div>'+
   (q?'<p>'+fmt(q.start)+'　'+q.name+'约你吃'+mealName(q.i)+'</p>':'')+action('查看饭点邀约','open()',true))
 }
 function select(i){
  if(!Number.isInteger(i)||i<0||i>regulars.length)return;
  pal=i?regulars[i-1]:'';
  putItem('meal-pal',pal);lastMinute=-1;
  open()
 }
 function tick(){
  if(menu||document.hidden||listening.active()||festival.active||air)return;
  const q=current();
  if(!q||q.record)return;
  mark(q,'sent');
  tone(659,.12,0,.026);tone(880,.16,.13,.022)
 }
 function summary(){
  const q=current();
  if(!q){
   const upcoming=next();
   return {title:'饭搭子的约定',detail:upcoming?fmt(upcoming.start)+' · '+upcoming.name+'约'+mealName(upcoming.i):'今天收桌啦，明天再约',alert:false}
  }
  const accepted=q.record?.state==='accepted',later=q.record?.state==='later';
  return {title:accepted?q.role+' · '+q.name+'同行':q.name+'约你吃'+mealName(q.i),detail:byId[q.place].name+' · '+clock(q.end)+' 前',alert:!later}
 }
 const action=(label,fn,main=false)=>btn(label,'mealInvites.'+fn,main?'go':'btn');
 function memory(){
  const m=book.last;
  if(!m||!seats[m.seat]||!lines[m.line])return '';
  const [legacy,,previous]=lines[m.line];
  const name=regulars.includes(m.host)?m.host:legacy,reply=name===legacy?previous:buddies[name][3];
  return '<div class="card"><small>上次同桌　·　'+name+'　/　'+seats[m.seat]+'</small><p>“'+reply+'”</p></div>'
 }
 function open(){
  const q=current(),count='一起吃过 '+book.total+' 顿饭';
  if(!q){
   const n=next();
   const preview=n?'<h3>'+fmt(n.start)+'　'+n.role+' · '+n.name+'约你吃'+mealName(n.i)+'</h3><p>到点会收到消息。答应后并肩走到饭堂，再一起点餐。</p>'+action('快进到 '+fmt(n.start),'skip()',true)+action('选饭搭子','choose()'):
    '<h3>今天的饭点都过啦</h3><p>收好饭卡，明天还有人等你一起吃饭。</p>'+btn('回寝室休息','bedtime.open()','go');
   return modal('mealInvite','饭搭子的约定',count,'<div class="card">'+preview+'</div>'+memory()+btn('回到任务','journal()'))
  }
  const accepted=q.record?.state==='accepted',seat=q.record?.seat;
  const last=book.last?.seat,callback=seats[last]?'你上回选了'+seats[last]+'，今天还坐那边吗？':'';
  const together=activeB===byId[q.place]&&activeF===q.level&&roomAt(activeB)===q.room;
  const text=accepted?(together?'到啦！我去占'+seats[seat]+'，你想吃点什么？':'不着急，我陪你一起走。到了坐'+seats[seat]+'，说好了啊。'):q.ask;
  const choices=accepted?[[together?'一起去点餐':'继续同行',()=>reply(seat)],['换到'+seats[1-seat],()=>reply(1-seat)],['取消约定',()=>reply(3)]]:
   [['一起去点餐 · 靠窗',()=>reply(0)],['走，坐风扇下',()=>reply(1)],['稍后回复',()=>reply(2)],['下次再约',()=>reply(3)]];
  novel.show({title:byId[q.place].name+' · '+mealName(q.i)+'　'+clock(q.end)+' 前',actor:q.name,mood:'smile',
   lines:[[q.name,text],...(!accepted&&callback?[[q.name,callback]]:[])],choices})
 }
 function skip(){
  const n=next();
  if(menu!=='mealInvite'||current()||!n)return;
  setCampusTime(day,n.start);open()
 }
 function reply(choice){
  if(menu!=='novel'||![0,1,2,3].includes(choice))return;
  const q=current();
  if(!q)return open();
  if(choice>=2){
   mark(q,choice===2?'later':'declined');closeMenu();
   return toast(q.name+'　“'+(choice===2?'好，'+clock(q.end)+' 前在饭堂等你。':'行，下回再一起吃。')+'”')
  }
  mark(q,'accepted',choice);
  if(activeB!==byId[q.place]||activeF!==q.level||roomAt(activeB)!==q.room){
   if(typeof walkGuide!=='undefined')return walkGuide.dinner(q);
   go(q.place,q.level,q.room)
  }
  meal();
  $('sub').textContent=q.name+'留了'+seats[choice]+'　·　余额 ¥'+progress.card+'　·　用餐 20 分钟';
  $('content').insertAdjacentHTML('beforeend','<div class="row wrap line">'+btn('改约或取消','mealInvites.open()')+
   '<small>关闭后，可从任务中继续赴约。</small></div>')
 }
 // Called from result() after the balance check and before time advances.
 function note(event){
  if(event!=='meal')return '';
  const q=current();
  if(!q)return '';
  if(q.record?.state!=='accepted'){mark(q,'eaten');return ''}
  if(activeB?.id!==q.place||activeF!==q.level||roomAt(activeB)!==q.room)return '';
  book.total++;
  book.last={seat:q.record.seat,line:day*2+q.i,host:q.name};
  mark(q,'done');
  progress.social+=2;
  chapterPath.friendMeal();
  return q.name+'　“'+q.reply+'”　交友 +2'
 }
 return {summary,open,tick,note,reply,skip,choose,select,companion,outing:()=>current()||next()}
})();
