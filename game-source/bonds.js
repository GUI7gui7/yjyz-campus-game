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
 const activity={lesson:'课后',meal:'饭堂',basket:'篮球场',run:'跑道边',swim:'泳池出口',rest:'午休后',visit:'湖边',sport:'运动后'};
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
 const make=()=>({step:0,state:'meet',pending:null,idea:false,history:[]});
 const stories=people.map((p,i)=>{
  const v=saved?.stories?.[i];
  if(!v||!Number.isInteger(v.step)||v.step<0||v.step>routes.length||
     !['meet','friends','dating'].includes(v.state)||!Array.isArray(v.history))return make();
  if(v.pending&&!routes[v.step]?.events?.includes(v.pending.event))v.pending=null;
  return v
 });
 let active=Number.isInteger(saved?.active)&&people[saved.active]?saved.active:-1;
 let muted=saved?.muted===true,stored=true;
 const current=()=>stories[active];
 const when=()=>daynames[day]+' '+fmt(time);
 const status=r=>({meet:'慢慢认识',friends:'好朋友',dating:'相互喜欢'})[r.state];
 const button=(title,code,primary=false)=>btn(title,'classPostcards.'+code,primary?'go':'btn');
 const saveStory=()=>{stored=putItem(key,{active,muted,stories})};
 function progressText(){
  const p=people[active],r=current();
  if(!p)return '同窗来信 · 选择同学';
  const next=routes[r.step];
  return p.name+' · '+(!next?status(r):r.pending?'有新纸条':r.step?['','去上课','去用餐','运动或休息','再约一次','等回信'][r.step]:'打个招呼')
 }
 function eventDone(event){
  const r=current(),next=routes[r?.step];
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
 .postcards .answers{display:grid;gap:8px;margin-bottom:13px}
 .postcards .answers button{text-align:left;line-height:1.65;padding:10px 14px}
 .postcards .nav{border-top:1px solid #dbe6e2;margin-top:14px;padding-top:13px;gap:7px}
 .postcards .nav button{font-size:13px;padding:8px 10px}
 .postcards .said{background:#e2f1ed;color:#18564d;border-radius:12px;padding:10px 14px;margin:10px 0}
 .postcards summary{cursor:pointer;font-weight:700}
 @media(max-width:620px){.postcards .grid{grid-template-columns:1fr}.postcards .tile{padding:10px}.postcards .card{padding:13px}.postcards .lead{padding:12px}.postcards .note{font-size:14px;padding:14px}}
 </style>`;
 function panel(title,sub,html,small=true){
  if(!stored)html+='<p class="muted" role="status">浏览器未能保存进度，这次的对话将在关闭游戏后丢失。</p>';
  modal('bonds',title,sub,style+'<div class="postcards">'+html+'</div>',small)
 }
 function face(p){
  return '<span class="face" style="background:'+p.color+'">'+
   (typeof characterBadge==='function'?characterBadge(p.style,0,p.glasses,62,true):p.name[0])+'</span>'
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
  let html='<div class="grid">'+people.map((p,i)=>{
   const r=stories[i],tag=r.history.length||r.pending?status(r)+' · '+r.step+'/6':'初次见面';
   return '<button class="tile" onclick="classPostcards.choose('+i+')">'+face(p)+'<div><b>'+p.name+'</b>　'+p.sex+
    '<br>'+p.title+'<small>'+tag+(i===active?'　当前故事':'')+'</small></div></button>'
  }).join('')+'</div>';
  html+='<p class="muted">只推进当前同学的故事。换人后，之前的回信和约定会保留在这个浏览器里。每段故事都可以走到友情结局。</p>'+
   '<div class="row wrap">'+(active>=0?button('继续当前故事','show()',true):'')+button('回顾对话','history()')+button(muted?'允许同学打趣':'停止起哄','toggle(true)')+btn('回到日记','journal()')+'</div>';
  panel('同窗来信','四位虚构的同龄高中生，四张等你写完的明信片。',html,false)
 }
 function choose(i){
  if(!people[i])return;
  active=i;saveStory();show()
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
  r.state='friends';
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
   if(muted||friend||other||r.state==='dating')return [leadIn+'\n“想把半成品给大家看看，还是等写完再说？”',[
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
 function show(){
  const r=current(),p=people[active];
  if(!r)return list();
  const route=routes[r.step],latest=r.history.at(-1);
  let html=lead(active);
  if(!route){
   html+='<div class="card"><h3>'+(r.state==='dating'?'两个人的约定':'好朋友的纪念')+'</h3><p>'+esc(latest?.reply||'写给这一周的明信片已经完成。')+'</p>'+
    button('从第一张纸条读起','history('+active+')',true)+'</div>'
  }else if(r.step===0||r.pending){
   const [scene,choices]=page(r,p);
   html+='<b>'+route.title+'</b><div class="note" style="white-space:pre-line">'+esc(scene)+'</div><div class="answers">'+
    choices.map((v,j)=>button(v.label,'reply('+active+','+r.step+','+j+')')).join('')+'</div>'
  }else{
   if(latest)html+='<div class="said">我　'+esc(latest.choice)+'</div><div class="note">'+esc(latest.reply)+'</div>';
   const action=r.step===1?'去教室':r.step===2?'去饭堂':'去运动';
   html+='<div class="card"><small>下一封 · '+route.title+'</small><b>'+route.hint+'</b><p class="muted">完成后打开日记，回来接着读。</p><div class="row wrap">'+
    button(action,'travel()',true)+btn('自己走过去','closeMenu()')+'</div></div>'
  }
  panel('同窗来信',r.pending?r.pending.at+'　·　'+activity[r.pending.event]:'校园里的虚构故事　·　可随时选择友情',html+footer())
 }
 function reply(i,step,index){
  const r=current(),p=people[active];
  if(i!==active||!r||r.step!==step||step>=routes.length||step>0&&!r.pending)return;
  const [scene,choices]=page(r,p),v=choices[index];
  if(!v)return;
  if(v.effect==='wait'){
   panel('把心事留到以后',p.name+'的回信',lead(active)+'<div class="note">'+v.line+'</div>'+btn('回到校园','closeMenu()','go')+footer());return
  }
  if(v.effect==='quiet')muted=true;
  if(v.effect==='idea')r.idea=true;
  if(v.effect==='friends'||v.effect==='dating')r.state=v.effect;
  remember(r,routes[step].title,scene,v.label,v.line,r.pending?.at);
  r.pending=null;r.step++;saveStory();show()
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
  if(r.step===1){
   const p=yearProfile(),it=now(),b=byId[it.place];
   if(b?.kind==='school'||b?.kind==='lab'){const dst=destination(b,it);go(b.id,dst.level,dst.room)}
   else go(p.school,p.level,p.room)
  }else if(r.step===2)go('food',1,2);
  else exercise()
 }
 function agree(i,mode='dating'){
   const r=stories[i];
   if(!r||r.state!=='meet'||!['dating','friends'].includes(mode)||mode==='dating'&&stories.some(v=>v.state==='dating'))return false;
   r.state=mode;active=i;
   remember(r,'等我两分钟','那天放学，我们在路灯下慢慢往前走。',mode==='dating'?'我也喜欢你。':'我们做朋友吧。',mode==='dating'?'那明天放学见。':'好，明天见！');
   saveStory();return true
 }
 return {show,list,choose,toggle,reply,history,travel,friends,progressText,eventDone,agree,snapshot:()=>({active,muted,states:stories.map(s=>s.state)})}
})();
function openBonds(){classPostcards.show()}
function bondProgress(){return classPostcards.progressText()}
function bondEvent(event){return classPostcards.eventDone(event)}
