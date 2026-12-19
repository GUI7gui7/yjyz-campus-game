// A separate diary for four fictional classmates. No changes to scores or quests.
const classPostcards=(()=>{
 const people=[
  {name:'林溪',sex:'女生',style:1,glasses:false,color:'#d6ebe6',title:'把风画下来',
   intro:'我在给班刊画插图。想画湖边的风，可纸上只有一棵树。你愿意帮我看看吗？',
   idea:'画一张被吹起的试卷',reply:'对哦，试卷飞起来，连纸上的字都像要出门。',detail:'一张长出翅膀的试卷',
   gift:'一张手绘书签。背面那棵树终于有了风，树下还有两辆靠在一起的单车。',line:'跟你说话的时候，我总能想到下一笔该画什么。'},
  {name:'周遥',sex:'男生',style:0,glasses:true,color:'#dce6f6',title:'十秒钟的校园',
   intro:'我是广播站的新成员。新栏目只能用十秒声音介绍校园，你愿意当第一个听众吗？',
   idea:'录一段全班翻书的声音',reply:'沙沙的，像下了一阵很短的雨。我想拿它做开头。',detail:'一行标着“书页雨”的声波',
   gift:'一张广播站的点歌卡。备注写着“放给那个能从沙沙声里听出一场雨的人”。',line:'有些话我练了好几遍，还是想关掉麦克风，单独说给你听。'},
  {name:'许棠',sex:'女生',style:2,glasses:true,color:'#f6e4cd',title:'晚霞色卡',
   intro:'我打算给这一周的晚霞起名字。昨天那片叫橘子汽水，今天的还空着。一起想一个吗？',
   idea:'叫它“桃子味的粉笔灰”',reply:'那就用粉笔写下这个名字，今天的颜色有着落了。',detail:'一块淡桃色的小方格',
   gift:'一页折成小扇子的色卡。最后一格没有涂，旁边留着两个位置，等我们一起签名。',line:'以前我抬头看天，现在看见好看的云，第一件事是找你。'},
  {name:'陆扬',sex:'男生',style:0,glasses:false,color:'#e3e9cc',title:'慢半拍的球赛',
   intro:'我在写班赛的解说词，开头总像念成绩单。你愿意帮我找个有意思的镜头吗？',
   idea:'写替补席上攥皱的加油稿',reply:'我记得！那张纸被摊开了好几回，最后一个字也没照着念。',detail:'一个拿着加油稿的小人',
   gift:'一张自制的比赛门票。背面写着“最佳搭档席”，座位号是我们第一次聊天的日期。',line:'比赛结束以后，我还绕着球场走了一圈，就想多跟你说会儿话。'}
 ];
 const activity={lesson:'课后',meal:'饭堂',basket:'篮球场',run:'跑道边',swim:'泳池出口',rest:'午休后',visit:'湖边',sport:'运动后',festival:'校庆散场'};
 const games=['basket','run','swim','sport','rest'];
 const routes=[
  {title:'第一次搭话'},
  {title:'笔记本里的小纸条',hint:'完成一次课堂练习',events:['lesson']},
  {title:'靠窗的两个位置',hint:'到饭堂刷卡用餐',events:['meal']},
  {title:'课间的小插曲',hint:'完成一场运动或回寝室休息',events:games},
  {title:'写在背面的话',hint:'再完成一次学习、用餐、休息、运动或湖边活动',events:Object.keys(activity)},
  {title:'收进日记的明信片',hint:'完成一次校园活动，收下回信',events:Object.keys(activity)}
 ];
 const key='postcards-v1',saved=getItem(key,null);
 const make=()=>({step:0,state:'meet',pending:null,idea:false,history:[],dates:[]});
 const stories=people.map((p,i)=>{
  const v=saved?.stories?.[i];
  if(!v||!Number.isInteger(v.step)||v.step<0||v.step>routes.length||
     !['meet','friends','dating'].includes(v.state)||!Array.isArray(v.history))return make();
  if(v.pending&&!routes[v.step]?.events?.includes(v.pending.event))v.pending=null;
  if(!Array.isArray(v.dates))v.dates=[];
  if(v.state!=='meet'||!['new','later'].includes(v.letter))v.letter=null;
  return v
 });
 let active=Number.isInteger(saved?.active)&&people[saved.active]?saved.active:-1;
 let muted=saved?.muted===true,stored=true;
 let invitation=active<0&&people[saved?.invitation]?saved.invitation:-1;
 const current=()=>stories[active];
 const when=()=>daynames[day]+' '+fmt(time);
 const status=r=>({meet:'慢慢认识',friends:'好朋友',dating:'相互喜欢'})[r.state];
 const button=(title,code,primary=false)=>btn(title,'classPostcards.'+code,primary?'go':'btn');
 const saveStory=()=>{stored=putItem(key,{active,invitation,muted,stories})};
 const single=()=>!stories.some(v=>v.state==='dating');
 const available=r=>r.state==='meet'&&single();
 const canAsk=r=>available(r)&&(r.step>=2||r.letter);
 const canMeet=r=>r.state==='dating'&&r.dates.length<3&&(!r.dates.length||r.dateReady);
 function summary(){
  const r=current();
  if(!r)return invitation>=0?{title:people[invitation].name+'的纸条',detail:'想跟你一起写张明信片',alert:true}:
   {title:'同窗来信',detail:'选一位同学，打个招呼',alert:false};
  const who=people[active].name;
  if(r.letter==='new'&&available(r))return {title:who+'的告白',detail:'有句话，想单独告诉你',alert:true};
  if(r.pending)return {title:who+'的纸条',detail:routes[r.step].title,alert:true};
  if(canMeet(r))return {title:who+'的约会',detail:outings[r.dates.length].title,alert:!!r.dateReady};
  if(r.letter==='later'&&available(r))return {title:who+'的回信',detail:'想好了再回复就好',alert:false};
  if(canAsk(r))return {title:who+' · 心动',detail:'主动表白，或等对方开口',alert:false};
  const next=['聊聊明信片','完成一次课堂练习','去饭堂点一份餐','运动一次或回寝室小睡','再参加一次校园活动','参加活动，收下回信'];
  return {title:who+' · '+status(r),detail:next[r.step]||(r.state==='dating'&&r.dates.length<3?'上课或用餐后再约':'重读一起写下的回忆'),alert:false}
 }
 function progressText(){
  const card=summary();
  if(card.alert)return card.title;
  const p=people[active],r=current();
  if(!p)return '同窗来信 · 选择同学';
  const next=routes[r.step];
  return p.name+' · '+(!next?status(r):r.pending?'有新纸条':r.step?['','去上课','去用餐','运动或休息','再约一次','等回信'][r.step]:'打个招呼')
 }
 function eventDone(event){
  if(!Object.prototype.hasOwnProperty.call(activity,event))return '';
  if(active<0&&invitation<0){
   invitation=event==='festival'?2:0;
   // A note received after class already has a genuine lesson to refer to.
   if(event==='lesson')stories[invitation].afterClass=when();
   saveStory();
   return people[invitation].name+'递来一封信，打开同窗来信看看'
  }
  const r=current(),next=routes[r?.step];
  if(r?.state==='dating'&&r.dates.length>0&&r.dates.length<3&&!r.dateReady){
   r.dateReady=true;saveStory()
  }
  if(!r||r.pending||!next?.events?.includes(event))return '';
  r.pending={event,at:when()};saveStory();
  return people[active].name+'留了张纸条，去日记看看'
 }
 const style=`<style>
 .postcards{overflow-wrap:anywhere}
 .postcards .tile{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #d6e3df;border-radius:15px;text-align:left;padding:13px;line-height:1.6}
 .postcards .tile:hover{border-color:#358c81}.postcards .face{display:grid;place-items:center;flex-shrink:0;border-radius:50%;width:66px;height:66px}
 .postcards .tile b,.postcards .lead b{font-size:17px;color:#184941}
 .postcards small{display:block;font-size:12px;color:#506966}
 .postcards .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
 .postcards .lead{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:15px;margin-bottom:13px}
 .postcards .linebar{display:flex;gap:5px;margin-top:8px}
 .postcards .linebar i{flex:1;height:4px;border-radius:4px;background:#fff9}
 .postcards .linebar .ink{background:#21766a}
 .postcards .note{padding:17px 18px;border:1px solid #e6dfca;border-radius:12px;background:repeating-linear-gradient(#fffdf6 0 28px,#e5ebe8 28px 29px);line-height:29px;font-size:15px;color:#314541;margin:11px 0 14px}
 .postcards .nav{border-top:1px solid #dbe6e2;margin-top:14px;padding-top:13px;gap:7px}
 .postcards .nav button{font-size:13px;padding:8px 10px}
 .postcards .said{background:#e2f1ed;color:#18564d;border-radius:12px;padding:10px 14px;margin:10px 0}
 .postcards summary{cursor:pointer;font-weight:700}
 @media(max-width:620px){.postcards .grid{grid-template-columns:1fr}.postcards .tile{padding:10px}.postcards .card{padding:13px}.postcards .lead{padding:12px}.postcards .note{font-size:14px;padding:14px}}
 @media(max-height:510px) and (min-width:550px){
  #panel.small:has(.postcards){width:min(760px,100%)}
  .postcards .lead,.postcards .tile{padding:6px 11px;gap:9px}
  .postcards .face,.postcards .face svg{width:44px;height:44px}
  .postcards .lead b,.postcards .tile b{font-size:15px}
  .postcards .linebar{margin-top:4px}
  .postcards .nav{margin-top:8px;padding-top:8px}
  .postcards .note{font-size:14px;line-height:22px;background-size:100% 22px;padding:9px 12px;margin:8px 0}
 }
 </style>`;
 function panel(title,sub,html,small=true){
  if(!stored)html+='<p class="muted" role="status">浏览器未能保存进度，这次的对话将在关闭游戏后丢失。</p>';
  modal('bonds',title,sub,style+'<div class="postcards">'+html+'</div>',small)
 }
 function face(p){
  return '<span class="face" style="background:'+p.color+'">'+
   schoolPortrait(p.name,'smile')+'</span>'
 }
 function lead(i){
  const p=people[i],r=stories[i];
  return '<div class="lead" style="background:'+p.color+'">'+face(p)+'<div style="flex:1"><b>'+p.name+'　·　'+p.title+'</b>'+
   '<small>'+status(r)+'　'+r.step+' / '+routes.length+'　'+(r.pending?'收到一封来信':'')+'</small>'+
   '<div class="linebar">'+routes.map((_,j)=>'<i class="'+(j<r.step?'ink':'')+'"></i>').join('')+'</div></div></div>'
 }
 function footer(){
  const r=current();
  return '<div class="row wrap nav">'+button('选同学','list()')+button('回顾对话','history('+active+')')+
   button(muted?'允许同学打趣':'停止起哄','toggle()')+
   (r.state!=='friends'?button(r.state==='dating'?'回到朋友关系':'只做朋友','friends()'):'')+
   btn('回到日记','journal()')+'</div>'
 }
 function list(){
  let html=invitation<0?'':'<div class="lead" style="background:#ffe9d9">'+face(people[invitation])+'<div><b>'+people[invitation].name+'的纸条</b><div>“'+people[invitation].intro+'”</div></div>'+button('回信','choose('+invitation+')',true)+'</div>';
  html+='<div class="grid">'+people.map((p,i)=>{
   const r=stories[i],tag=r.letter==='new'&&available(r)?'未读告白':r.history.length||r.pending?status(r)+' · '+r.step+'/6':'初次见面';
   return '<button class="tile" onclick="classPostcards.choose('+i+')">'+face(p)+'<div><b>'+p.name+'</b>　'+p.sex+
    '<br>'+p.title+'<small>'+tag+(i===active?'　当前故事':'')+'</small></div></button>'
  }).join('')+'</div>';
  html+='<p class="muted">打招呼 → 课堂练习 → 回纸条后可以主动表白。也可以等饭堂见面后听对方的心里话。只想做朋友也能一起完成明信片。换人会保留之前的约定。</p>'+
   '<div class="row wrap">'+(active>=0?button('继续当前故事','show()',true):'')+button('回顾对话','history()')+button(muted?'允许同学打趣':'停止起哄','toggle(true)')+btn('回到日记','journal()')+'</div>';
  panel('同窗来信','四位虚构的同龄高中生，四张等你写完的明信片。',html,false)
 }
 function choose(i){
  if(!people[i])return;
  invitation=-1;active=i;saveStory();show()
 }
 function toggle(inList=false){
  muted=!muted;saveStory();if(inList)list();else show()
 }
 function remember(r,title,scene,choice,reply,at=when()){
  r.history.push({at,title,scene,choice,reply})
 }
 function friends(confirm=false){
  const r=current(),p=people[active];
  if(!r||r.state==='friends')return;
  if(!confirm){
   panel('只做朋友，好吗？','这段故事会保留全部回忆。',lead(active)+
    '<div class="card">和'+p.name+'说清楚后，往后只会有朋友之间的约定。同学也不会再拿你们的关系开玩笑。</div>'+
    '<div class="row wrap">'+button('再想想','show()')+button('确认只做朋友','friends(true)',true)+'</div>');return
  }
  r.state='friends';r.letter=null;r.dateReady=false;
  remember(r,'坦白说清楚','走廊上，我们各自收好了书。','我想和你做朋友。','好，谢谢你告诉我。以后还是可以一起讨论作业。');
  saveStory();show()
 }
 function page(r,p){
  const friend=r.state==='friends',where=activity[r.pending?.event],other=stories.some(v=>v!==r&&v.state==='dating');
  const add=(label,line,effect='')=>({label,line,effect});
  if(r.state==='dating'&&r.step===0)return [p.name+'把一张空白明信片放在我的笔袋上。\n“上次没赶上合照，咱俩一起画一张？”',[
   add('我画饭堂，你画窗边的两个人。','那我把你那碗面也画进去。'),
   add('再留个地方，贴两张小照片。','好，明天记得带相机。')
  ]];
  if(r.step===0)return [p.name+'抱着一叠空白明信片走过来。\n“'+p.intro+'”',[
   add('好呀，我也想参加。','那就说定了。下课的时候，记得翻一下笔记本。'),
   add('我们做朋友，一起完成它吧。','好，朋友搭档！第一张纸条等下课再拆。','friends')
  ]];
  if(r.step===1)return ['课间，笔记本里夹着一张卡片。'+p.name+'画了个小箭头，指向空着的一栏。\n“轮到你啦，第一格怎么填？”',[
   add(p.idea+'。',p.reply,'idea'),
   add('把第一格留给今天的天气吧。','好。我画一朵被风吹歪了的云，等天晴再添几笔。')
  ]];
  if(r.step===2)return ['饭堂靠窗的位置，'+p.name+'把明信片推到你面前。纸上多了'+(r.idea?p.detail:'一朵歪歪的小云')+'。\n“你选的位置果然好，阳光刚好落在这里。”',[
   add('写上今天的日期，过几年再看。','我还要记下今天的菜单。以后看见这张卡，就知道那天吃的是什么。'),
   add('给这张卡片起个名字吧。','就叫《'+p.title+'》。背面留给我们一人写一句话。')
  ]];
  if(r.step===3){
   const leadIn=where+'碰过面后，下一次课间，'+p.name+'带着卡片来到你的座位旁。';
   if(r.state==='dating'&&!muted)return [leadIn+'同桌敲着桌面起哄：“哎哟，今天又是双人小组！”\n'+p.name+'把笔递给你，等你接话。',[
    add('给阿杰留个位置，得有人负责拍照。','阿杰抗议：“我拍照也要上封面！”大家都笑了。'),
    add('咱们别拿这件事开玩笑了。','“行，记下了。”同桌把凳子挪回去，认真帮你们改起了标题。','quiet')
   ]];
   if(muted||friend||other||r.letter)return [leadIn+'\n“想把半成品给大家看看，还是等写完再说？”',[
    add('先给小组看看吧。','好，大家只看正面的作品，背面的留言收好。'),
    add('等写完再一起决定。','听你的。我把它夹进书里，不让它折角。')
   ]];
   return [leadIn+'同桌笑着说：“又是你们俩呀，是不是有点喜欢对方？”\n'+p.name+'转向你：“要我让他们别说了吗？”',[
    add('请别起哄了，我们在做作品。','同桌点点头：“抱歉，以后不拿你们开玩笑了。”','quiet'),
    add('我自己来。今天先说作品吧。','大家凑过来猜第一格画的是什么。话题很快回到了明信片上。'),
    add('我们只是好朋友。','“对，朋友之间也可以有默契。”大家笑着换了个话题。','friends')
   ]]
  }
  if(r.step===4){
   if(r.letter)return [p.name+'把一张剪坏了的明信片折成纸飞机。\n“让它飞去收集大家的签名？”',[
    add('我来当第一个签名的人。','好。写小一点，给全班都留个位置。'),
    add('先试飞一次。','哎，落到讲台上去了！那就让老师也签一个。')
   ]];
   if(r.state==='dating')return [p.name+'把明信片翻过来，小小的钟面上画着两根指针。\n“你猜，这是哪一分钟？”',[
    add('你说喜欢我的那一分钟。','猜对了。以后我们都记住它吧。'),
    add('我跑下楼梯，发现你还在等我的时候？','那是下一格。我要把你一路跑掉的那只鞋也画上。')
   ]];
   if(friend||other)return [p.name+'在卡片背面写下两行字。\n“'+p.line+'谢谢你愿意做我的朋友。”',[
    add('下次也请你当我的搭档。','好！换我给你的作品写第一句。','friends'),
    add('写上我们的名字，留作纪念。','你写左边，我写右边。以后翻到这里就想起这一周。','friends')
   ]];
   return ['放学铃过后，'+p.name+'把卡片翻到背面。\n“'+p.line+'我喜欢你。你愿意和我试着交往吗？只做朋友也可以。”',[
    add('我也喜欢你。我们慢慢来吧。','我愿意。那就先从明天一起走到教室开始吧。','dating'),
    add('谢谢你告诉我，我想继续做朋友。','好，我们还是朋友。你的那一半明信片，我会好好收着。','friends'),
    add('我想再想想，先不回答。','好呀，不着急。你想好了再告诉我。','wait')
   ]]
  }
  const dating=r.state==='dating';
  return [p.name+'递来'+p.gift+'\n“'+(dating?'我很开心，我们能一起走这一段。':'谢谢你，搭档。')+'”',[
   add('夹进日记，写下今天的故事。',dating?'明天早读前，在教室门口见。':'下次班刊，咱们还组队。'),
   add('再画一张，一人留一份。','好。两张卡片拼在一起，正好是一幅完整的校园。')
  ]]
 }
 // One relationship state is shared with the three-day story. Pausing a letter
 // leaves a reply button, without raising another notification or blocking play.
 const confessions=[
  ['自习课前，林溪把速写本摊在窗台。十几张画里，背景换了，坐在窗边看书的人一直是你。','“每次说去写生，我其实都想去找你。我喜欢你。以后画画，你还愿意坐我旁边吗？”','“好啊。下次我不画侧脸了。你看着我，好不好？”'],
  ['广播站门口，周遥把耳机递给你。录音前九秒都是翻书声，最后一秒，他喊了你的名字。','“这期节目不播出。想单独跟你说，我喜欢你。你愿意和我在一起吗？”','“我刚才想到的台词全忘了。能再说一次吗？这次我想好好记住。”'],
  ['许棠的色卡上，新贴了一块鲜红的小方格。你问这是什么颜色，她用手背碰了碰自己的脸。','“叫它‘开口前一秒’。好啦，我喜欢你。以后放学，能一起追晚霞吗？”','“你害我又要发明一种颜色了。就叫‘开口后一秒’吧。”'],
  ['球场的灯刚亮起来。陆扬没像平常那样跑回去抢篮板，反而把球递给你，等你先说话。','“我想来想去，还是直说。我喜欢你。明天放学，能不能一起多走一圈？”','“好啊。刚才我还在想，今天这条路怎么这么短。”']
 ];
 function letter(offer=false,index){
  const r=current(),p=people[active];
  if(!r||!canAsk(r)||!offer&&!r.letter)return show();
  const [setting,line,reply]=confessions[active],late=r.letter==='later';
  const title=offer?'我先开口':late?'写给'+p.name+'的回信':p.name+'的告白';
  const scene=offer?setting+'\n你把准备好的半页草稿折起来，决定只说最想说的那句。':setting+'\n'+line;
  const choices=offer?[
   ['我喜欢你，想和你在一起。',reply,'dating'],
   ['每天最期待的就是遇见你。要牵着手走一段吗？',reply,'dating']
  ]:[
   [late?'想好了，我也喜欢你。':'我也喜欢你。慢慢来吧。',reply,'dating'],
   ['谢谢你告诉我，我们继续做朋友吧。','“好。明信片留给你一半，班刊还是我们一起做。”','friends'],
   ...(!late?[['我想再想想。','“没问题。想好了再找我，明天见。”','wait']]:[])
  ];
  if(index===undefined){
   return novel.show({title,actor:p.name,mood:'blush',lines:novel.read(p.name,scene),
    choices:choices.map(([label],j)=>[label,()=>letter(offer,j)]),back:offer||late?show:list})
  }
  const answer=choices[index];if(!answer)return;
  remember(r,title,scene,answer[0],answer[1]);
  decide(r,answer[2]);saveStory();
  novel.show({title,actor:p.name,mood:answer[2]==='dating'?'blush':'smile',
   lines:[['我',answer[0]],...novel.read(p.name,answer[1])],next:show,back:show})
 }
 function decide(r,mode){
  r.letter=mode==='wait'?'later':null;
  if(mode!=='wait')r.state=mode;
  if(mode==='dating')for(const other of stories)if(other.letter==='new')other.letter='later'
 }
 const outings=[
  {title:'天鹅池边 · 两张照片',place:['swan'],
   scene:'风把水面吹成一格一格的。对方举着相机问你，“胶卷只剩两张，怎么拍？”',
   choices:[['一人一张，互相拍。','两张照片都糊了。你们按快门时，谁都没忍住笑。'],['把相机放在长椅上，拍合照。','第一张只拍到你飞奔的背影。第二张刚好，一只小鸭也看着镜头。']]},
  {title:'图书馆 · 书页里的地图',place:['lib',2,2],
   scene:'图书馆不方便讲话。你们把洗好的照片翻过来，轮流在背面画从校门到教室的路。空白处还够添一个地方。',
   choices:[['画一颗星，标在状元廊。','“下次在星星那里等。”这行小字下面多了两个人的指印。'],['故意画一条很远的绕路。','对方接过笔，把路线又延长了一截。终点还是状元廊。']]},
  {title:'状元廊 · 往后的约定',place:['zhuangyuan'],
   scene:'白色拱桥下，有人站在纸上画好的终点，手心里藏着两张新照片。“把今天也写进日记吧。你想给以后留一句什么话？”',
   choices:[['忙起来也要记得一起吃饭。','“我去占座，你去打汤。先说好，别再拿三双筷子。”'],['各自去追喜欢的事，然后讲给彼此听。','“行，那今天先听你说。”回教室的路上，路灯一盏一盏亮起来。']]}
 ];
 function date(step,index){
  const r=current(),p=people[active];
  if(!r||!canMeet(r)||step!==r.dates.length)return show();
  const entry=outings[step];
  const memory=step===1?(r.dates[0]?'那只抢镜的小鸭子也被画进了地图。':'两张糊照片拼在一起，倒像是同一张。'):
   step===2?(r.dates[1]?'沿着画好的远路，你们把校园走了半圈。':'你按约定找到了那颗星。'):'';
  const scene=memory+entry.scene;
  if(index===undefined){
   const [place,level,room]=entry.place;
   return walkGuide.to(place,level,room,entry.title,'与'+p.name+'赴约',()=>novel.show({title:entry.title,actor:p.name,mood:'smile',lines:[['旁白',scene]],
    choices:entry.choices.map(([label],j)=>[label,()=>date(step,j)]),back:show}),{group:'约会'})
  }
  const answer=entry.choices[index];if(!answer)return;
  r.dates.push(index);r.dateReady=false;
  remember(r,entry.title,scene,...answer);saveStory();
  panel('约会手记 · '+(step+1)+' / 3',p.name+'把这一页折了个角。',lead(active)+'<div class="said">'+answer[0]+'</div><div class="note">'+answer[1]+'</div>'+
   '<p>'+(step===2?'三次约会都已写进回忆。':'再上一次课、吃顿饭或参加运动，就能赴下次约会。')+'</p>'+
   '<div class="row wrap">'+button('继续写明信片','show()',true)+button('重读回忆','history()')+btn('回到校园','closeMenu()')+'</div>')
 }
 function actions(r){
  if(canMeet(r))return '<div class="card"><b>'+outings[r.dates.length].title+'</b>　'+button('一起去约会','date('+r.dates.length+')',true)+'</div>';
  if(r.state==='dating'&&r.dates.length<3)return '<p class="muted">再上课、吃饭或运动一次，收到下次约会邀请。</p>';
  if(!canAsk(r))return '';
  if(r.letter==='later')return button('回复那封信','letter(false)');
  return '<div class="card">'+button('主动表白','letter(true)',true)+'　也可以等对方先开口。</div>'
 }
 function show(){
  const r=current(),p=people[active];
  if(!r)return list();
  if(r.letter==='new'&&available(r))return letter();
  const route=routes[r.step],latest=r.history[r.history.length-1];
  let html=lead(active);
  if(!r.pending)html+=actions(r);
  if(!route){
   html+='<div class="card"><h3>'+(r.state==='dating'?'两个人的约定':'好朋友的纪念')+'</h3><p>'+esc(latest?.reply||'写给这一周的明信片已经完成。')+'</p>'+
    button('从第一张纸条读起','history('+active+')',true)+'</div>'
  }else if(r.step===0||r.pending){
   const [scene,choices]=page(r,p);
   const actions=choices.map((v,j)=>[v.label,()=>reply(active,r.step,j)]);
   if(canAsk(r)&&r.step===2)actions.push(['我想先表白',()=>letter(true)]);
   return novel.show({title:route.title,actor:p.name,mood:r.state==='dating'?'blush':'normal',
    lines:novel.read(p.name,scene),choices:actions,back:list});
  }else{
   if(latest)html+='<div class="said">我　'+esc(latest.choice)+'</div><div class="note">'+esc(latest.reply)+'</div>';
   const action=r.step===1?'去上课':r.step===2?'去饭堂点餐':'去运动';
   html+='<div class="card"><small>下一封 · '+route.title+'</small><b>'+route.hint+'</b><p class="muted">完成后打开手帐，回来接着读。</p><div class="row wrap">'+
    button(action,'travel()',true)+btn('自己走过去','closeMenu()')+'</div></div>'
  }
  panel('同窗来信','校园里的虚构故事　·　可随时选择友情',html+footer())
 }
 function reply(i,step,index){
  const r=current(),p=people[active];
  if(i!==active||!r||r.step!==step||step>=routes.length||step>0&&!r.pending)return;
  const [scene,choices]=page(r,p),v=choices[index];
  if(!v)return;
  if(v.effect==='quiet')muted=true;
  if(v.effect==='idea')r.idea=true;
  if(['friends','dating','wait'].includes(v.effect))decide(r,v.effect);
  remember(r,routes[step].title,scene,v.label,v.line,r.pending?.at);
  if(step===2&&available(r)&&!r.letter)r.letter='new';
  r.pending=step===0&&r.afterClass?{event:'lesson',at:r.afterClass}:null;
  r.afterClass=null;r.step++;saveStory();
  if(typeof questFX!=='undefined')questFX.banner('✓','同窗来信 · '+p.name,routes[step].title,
   r.letter==='new'?'她有话想单独跟你说。':'明信片又完成了一张。');
  novel.show({title:routes[step].title,actor:p.name,mood:r.state==='dating'?'blush':'smile',
   lines:[['我',v.label],[step===3?'旁白':p.name,v.line]],next:show,back:list})
 }
 function history(i=active){
  const ids=people.map((_,j)=>j).filter(j=>stories[j].history.length);
  if(!ids.includes(i))i=ids[0];
  let html='<div class="row wrap" style="margin-bottom:12px">'+ids.map(j=>button(people[j].name,'history('+j+')',i===j)).join('')+'</div>';
  if(i===undefined)html+='<p>还没有寄出的明信片。选一位同学，和对方说声你好吧。</p>';
  else html+=lead(i)+stories[i].history.map((v,j)=>'<details class="card" '+(j===0?'open':'')+'><summary>'+esc(v.title)+'　'+esc(v.at)+'</summary>'+
   '<div style="white-space:pre-line">'+esc(v.scene)+'</div><div class="said">我　'+esc(v.choice)+'</div><p>'+esc(v.reply)+'</p></details>').join('');
  panel('回顾对话','点开标题，重读当时的选择和回信。',html+button('返回故事','show()',true))
 }
 function travel(){
  const r=current();if(!r||r.pending)return show();
  if(r.step===1)term.lesson();
  else if(r.step===2)walkGuide.to('food',1,2,'','刷卡用餐',meal);
  else exercise()
 }
 function agree(i,mode='dating'){
  const r=stories[i];
  if(!r||!available(r)||!['dating','friends','wait'].includes(mode))return false;
  decide(r,mode);active=i;invitation=-1;
  remember(r,'等我两分钟','那天放学，我们在路灯下慢慢往前走。',mode==='wait'?'我想再想想。':mode==='dating'?'我也喜欢你。':'我们做朋友吧。',mode==='wait'?'好，不着急。':mode==='dating'?'那明天放学见。':'好，明天见！');
  saveStory();return true
 }
 // The campus needs to know who is standing where and what each of them still
 // wants, so a classmate can be met on foot instead of through a menu.
 function worldInfo(){
  return people.map((p,i)=>{
   const r=stories[i];
   return {name:p.name,index:i,state:r.state,step:r.step,pending:!!r.pending,
    letter:r.letter||'',started:r.step>0||r.history.length>0||r.state!=='meet',
    canAsk:canAsk(r),canMeet:canMeet(r),dates:r.dates.length,dateReady:!!r.dateReady,
    title:p.title,line:p.line}
  })
 }
 return {show,list,choose,toggle,reply,history,travel,friends,progressText,eventDone,agree,letter,date,summary,worldInfo,
  snapshot:()=>({active,muted,states:stories.map(s=>s.state),waiting:stories.map(s=>s.letter==='later')})}
})();
const heartStory={open:classPostcards.show,summary:classPostcards.summary,onMoment:classPostcards.eventDone};
function openBonds(){classPostcards.show()}
function bondProgress(){return classPostcards.progressText()}
function bondEvent(event){return classPostcards.eventDone(event)}
