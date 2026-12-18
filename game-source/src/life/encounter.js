// Ambient stories are offered by the nearest visible walker. Looking at a
// prompt never opens a scene, spends time or grants a reward.
const encounters=(()=>{
 const memories=progress.encounters??={};
 const stories=[
  {id:'third',title:'多出来的那双筷子',hint:'和饭搭子一起走，路上再遇见另一位同学。',when:(w,p)=>p&&p!==w.name,
   lead:'一位同学拿着三双筷子，在你们面前停住了。',ask:'我还带了我同桌的筷子，结果他去值日了。你们那桌还有位置吗？',
   answers:[
    ['把中间的位置让给你。','成交！那我来给你们两个讲今天的笑话。','上次那个笑话我又讲了一遍。这回连饭堂阿姨都笑了。'],
    ['咱们去等你同桌，一起吃。','那我再拿一双。四个人正好坐满一桌！','今天我同桌提前做完值日，第一个跑去占座了。']
   ]},
  {id:'rain',title:'伞沿的小瀑布',hint:'下雨时，留意身边的同学。',when:()=>weatherLabel()==='雨天',
   lead:'一把伞斜过来，伞沿的雨水正巧流进你的袖口。',ask:'啊，抱歉！我一直在想，怎么撑才不会淋到两个人。',
   answers:[
    ['伞给我，你帮我护着画夹。','好。咱俩这样走，像抬着一幅很名贵的画。','那幅画晾干了！右下角还有一点雨痕，我顺手画了只蜗牛。'],
    ['先躲一会儿，听听屋檐的声音。','你听，左边像打鼓，右边像有人在洗米。','上回那场雨，我把节奏记下来了。拿铅笔敲给你听。']
   ]},
  {id:'flip',title:'翻面再看',hint:'早上 08:30 前，走近升旗广场西边聊天的同学。',when:w=>w.zone==='plaza'&&time<510,
   lead:'风把一页纸吹到你脚边。正面写着密密麻麻的单词，反面画着一只背书包的鸭子。',ask:'被你发现了。这是我画的第一格漫画，可第二格还空着。它要去哪儿？',
   answers:[
    ['去早读，坐在最后一排。','那我给它画本特别宽的课本，正好挡住嘴。','今天真有人坐最后一排学鸭子叫，班长还回了一声。'],
    ['去饭堂，给朋友占个座。','懂了！它用蹼按住四张凳子，自己坐哪儿呢？','漫画贴出来了。有人在旁边画了第五张凳子，给它留的。']
   ]},
  {id:'light',title:'多借一分钟',hint:'傍晚 17:25 到 19:00，去湖边或广场等晚霞。',when:w=>['lake','plaza'].includes(w.zone)&&time>=1045&&time<1140,
   lead:'夕阳斜斜地照过来，你们的影子刚好碰在一起。',ask:'还有一分钟，太阳就躲到楼背后去了。要不要拍张照？',
   answers:[
    ['用手影拼一只飞鸟。','别动！你那只翅膀刚好碰到云了。','昨天那只鸟印出来了，翻过来看居然像两片叶子。'],
    ['把书包也摆进来。','你看，两个影子旁边多了两座小山。','上次照片里的小山今天又高了，刚领了三套试卷。']
   ]},
  {id:'tape',title:'被录进去的喷嚏',hint:'接下校庆广播任务后，在教学楼外遇见同学。',when:w=>w.zone==='class'&&chapterPath.has(0),
   lead:'有人摘下一边耳机递给你。清脆的下课铃后面，紧跟着一个响亮的喷嚏。',ask:'我录了三天，就今天最清楚。你说这段还能用吗？',
   answers:[
    ['给它配一个鼓点。','咚，啊嚏，咚，啊嚏……这拍子还真稳！','自从你给喷嚏配了鼓点，我们打扫卫生都照这个节奏。'],
    ['再录一遍，我来举话筒。','好。这次我离花坛远一点。','第二次录得特别清楚，还有一声很轻的“谢谢你”。']
   ]},
  {id:'lake',title:'倒过来的教学楼',hint:'沿天鹅池南岸散步，留意拍照的同学。',when:w=>w.zone==='lake',
   lead:'同学把相机倒过来，取景框里的教学楼却还是正的。',ask:'我拍的是水里的楼。现在有条鱼在三楼走廊上游，等它去哪儿再按快门？',
   answers:[
    ['等它游进我们的教室。','好，今天班里来了一位不用写作业的新同学。','那张照片被贴在后门了。每天都有人问新同学去哪儿了。'],
    ['现在就拍，快下课了！','拍到了！鱼比我们先冲出教室。','我给那张照片取了个名字，叫《第一个到饭堂》。']
   ]},
  {id:'meal',title:'最后一张饭票',hint:'在两座饭堂之间遇见同学。',when:w=>w.zone==='meal',
   lead:'一本旧书掉出一张泛黄的饭票，上面还有半个蓝色的章。',ask:'书是从义卖摊买的。这张票比咱们的校园卡还小，你说怎么保存它？',
   answers:[
    ['夹回原来那一页。','那我也夹一张小纸条，写上今天的菜单。','后来翻书才发现，那一页正好写到一家人吃晚饭。'],
    ['画一张现在的饭卡放一起。','我画正面，你画反面。余额能不能多画一点？','你画的那笔余额够吃到毕业了。我们都说你最有想象力。']
   ]},
  {id:'court',title:'看不见的篮筐',hint:'到西边体育馆外，留意场边的同学。',when:w=>w.zone==='gym',
   lead:'一个同学空着手，运球、转身、起跳，最后定格在出手那一刻。',ask:'快帮我看看，刚才那个球进没进？',
   answers:[
    ['空心！还剩两秒！','绝杀！掌声呢？观众席的你得负责鼓掌啊。','我今天拿真球试了，真进了一个。可惜你没在。'],
    ['打板弹回来，我接到啦。','回传！快，我已经跑到篮下了！','上次配合不错，今天来个真的二打一？']
   ]},
  {id:'dorm',title:'晒错的校服',hint:'在宿舍区的路上碰见室友。',when:w=>w.zone==='dorm',
   lead:'两件一模一样的校服挂在同学胳膊上，左边口袋里各有一颗糖。',ask:'我和舍友又分不出来了。你帮我想个下次能认出来的记号？',
   answers:[
    ['在衣标画一个小太阳。','好！给他的画一朵云，以后一起晒。','太阳和云总算分清了。可今天外面下雨，两件都忘了收。'],
    ['把名字绣在袖口里面。','等我学会了，先在手帕上绣给你看。','给你看我的第一针。你别笑，我明明绣的是个星星。']
   ]}
 ];
 let pause=null;
 function offer(w){
  if(!w)return null;
  if(pause){
   if(pause.day===day&&Math.abs(pause.time-time)<15&&Math.hypot(P.x-pause.x,P.z-pause.z)<5)return null;
   pause=null
  }
  const withWho=mealInvites.companion?.()?.name;
  const s=stories.find(e=>!memories[e.id]&&e.when(w,withWho));
  if(s)return {label:'偶遇 · '+s.title,act:()=>open(s,w,withWho)};
  const follow=stories.find(e=>memories[e.id]?.actor===w.i&&!memories[e.id].returned);
  return follow?{label:'再遇 · '+follow.title,act:()=>revisit(follow,w)}:null
 }
 function quiet(){
  pause={day,time,x:P.x,z:P.z}
 }
 function leave(){quiet();closeMenu()}
 function regular(w){quiet();chat(w)}
 function script(s,m){
  const who=m.name;
  return [['旁白',m.withWho?'你和'+m.withWho+'走在去饭堂的路上。'+s.lead:s.lead],[who,s.ask]]
 }
 function open(s,w,withWho){
  const m={name:w.name,actor:w.i,when:daynames[day]+' '+fmt(time),withWho:s.id==='third'?withWho:''};
  novel.show({actor:w.name,title:'偶遇 · '+s.title,lines:script(s,m),
   choices:[...s.answers.map(([answer,reply],i)=>[answer,()=>{
    if(memories[s.id])return leave();
    m.pick=i;memories[s.id]=m;progress.social+=2;save();quiet();
    novel.show({actor:w.name,title:s.title+' · 交友 +2',mood:'smile',lines:[['我',answer],[w.name,reply]],next:closeMenu})
   }]),['普通聊天',()=>regular(w)],['先赶路',leave]],back:leave})
 }
 function revisit(s,w){
  const m=memories[s.id];
  m.returned=true;save();quiet();
  novel.show({actor:m.name,title:'再遇 · '+s.title,lines:[[m.name,s.answers[m.pick][2],'smile']],
   choices:[['再聊一会儿',()=>regular(w)],['回头见',closeMenu]]})
 }
 function replay(i){
  const s=stories[i],m=s&&memories[s.id];
  if(!m)return book();
  const [answer,reply,later]=s.answers[m.pick];
  const lines=[...script(s,m),['我',answer],[m.name,reply,'smile']];
  if(m.returned)lines.push(['旁白','后来，又遇见了'+m.name+'。'],[m.name,later,'smile']);
  novel.show({actor:m.name,title:'重读 · '+s.title,lines,back:book,next:book})
 }
 const count=()=>stories.filter(s=>memories[s.id]).length+' / '+stories.length;
 function link(){return btn('偶遇手记　'+count()+'　›','encounters.book()')}
 function book(){
  const html=stories.map((s,i)=>{
   const m=memories[s.id];
   return '<div class="card"><strong>'+(m?'✓ '+s.title:'？ 未遇见')+'</strong>'+
    (m?'<p>'+esc(m.when+' · '+m.name)+'　'+(m.returned?'已收到下文':'再碰面时听听后续')+'</p>'+btn('重读这段','encounters.replay('+i+')'):
     '<p class="muted">'+s.hint+'</p>')+'</div>'
  }).join('');
  modal('encounter','偶遇手记 · '+count(),'靠近有故事的同学时按 E 或轻触互动。每段首次选择可获得交友 +2。',html+btn('返回同学页',"journal('friends')",'go'))
 }
 return {offer,link,book,replay}
})();
