// The school newspaper's three-strip comic. Only committed choices are saved.
const comicClub=(()=>{
 const actor=stationWalker(304,'小满',-2.8,12,'plaza'),post=actor.station;
 const state=progress.comic??={choices:[]};
 const stage=()=>state.choices.length;
 const ready=()=>stage()<3&&(!stage()||seniorBoard.today()>state.last);
 const title=()=>['空白的第一格','主角跑丢了','最后一格','我们的校刊'][stage()];
 const near=()=>P.y<.25&&dist(P.x,P.z,post.x,post.z)<3.4;
 // Ordered by school time. The return trips retrace the same campus paths.
 const plan=[
  [0,-2.8,12,'升旗广场'],[425,-2.8,12,'升旗广场'],[426,-2.8,-4.52,'教学楼前'],
  [428,-36,-4.52,'教学楼前'],[697,-36,-4.52,'教学楼前'],
  [699,-73,-4.52,'西侧校道'],[703,-73,-92,'饭堂路口'],[704,-86.5,-92,'饭堂路口'],
  [705,-86.5,-105,'饭堂外'],[790,-86.5,-105,'饭堂外'],[791,-86.5,-92,'饭堂路口'],
  [792,-73,-92,'西侧校道'],[796,-73,-4.52,'教学楼前'],[798,-36,-4.52,'教学楼前'],
  [1015,-36,-4.52,'教学楼前'],[1017,-2.8,-4.52,'升旗广场'],[1018,-2.8,12,'升旗广场'],
  [1440,-2.8,12,'升旗广场']
 ];
 const distanceAt=[0];
 for(let i=1;i<plan.length;i++){
  const [,x,z]=plan[i-1],[,X,Z]=plan[i];
  distanceAt.push(distanceAt[i-1]+dist(x,z,X,Z))
 }
 let position=0,place=plan[0][3],lastTime=-1,call='',waiting=null;
 function where(){return place+' · '+(stage()===3?'翻阅成刊':ready()?'可以续画':'下个上学日再见')}
 function tick(dt){
  post.walking=false;
  if(menu||!started||dt<=0)return;
  if(waiting&&routeStop===waiting){lastTime=time;return}
  waiting=null;
  const distance=dist(post.x,post.z,P.x,P.z);
  if(distance<5&&P.y<.2&&!air&&abs(time-lastTime)<1){
   lastTime=time;
   if(ready()&&call!==title()&&!routeStop){
    call=title();toast('小满喊你：“'+['同学！帮我选个漫画主角呗？','昨天那一格，我画好了！','快来，最后一格留给你。'][stage()]+'”')
   }
   return
  }
  // Follow the bends even when the player pauses her for a conversation.
  let j=1;while(j<plan.length-1&&time>=plan[j][0])j++;
  const t=clamp((time-plan[j-1][0])/(plan[j][0]-plan[j-1][0]),0,1);
  const target=distanceAt[j-1]+t*(distanceAt[j]-distanceAt[j-1]);
  const stride=dt*1.55/METRE,previous=position;
  position=abs(time-lastTime)>1||distance>42?target:position+clamp(target-position,-stride,stride);
  if(position!==previous){
   const k=distanceAt.findIndex(d=>d>=position);
   if(k===0){post.x=plan[0][1];post.z=plan[0][2]}
   else{
    const [,x,z]=plan[k-1],[,X,Z]=plan[k],part=(position-distanceAt[k-1])/(distanceAt[k]-distanceAt[k-1]);
    post.x=x+(X-x)*part;post.z=z+(Z-z)*part;
    post.angle=Math.atan2(X-x,Z-z)+(position<previous?PI:0)
   }
   post.walking=true;actor.phase+=abs(position-previous)*METRE*5
  }
  const stop=position===target?j:Math.max(1,distanceAt.findIndex(d=>d>=position));
  place=plan[stop-1][3]===plan[stop][3]?plan[stop][3]:'去'+plan[stop][3]+'的路上';
  lastTime=time
 }
 actor.routine=tick;
 const series=[
  ['一只迟到的鸭子','一只值日的猫'],
  ['躲进了广播室','躲进了饭堂'],
  ['成为了校园明星','把秘密留给了我们']
 ];
 function story(){
  const [hero,room,end]=state.choices;
  const animal=hero?'猫':'鸭子',sound=hero?'喵':'嘎';
  const replies=[
   ['校刊只剩一个角落，刚好放三格漫画。','我想画个一中最忙的家伙。你觉得是谁？'],
   ['昨天你选的'+animal+'，我画了七遍。第八遍它跑出画框了。','你猜它去哪儿了？我好把第二格补上。'],
   ['那只'+animal+'躲在'+(room?'饭堂。阿姨揭开蒸笼，它吓得叫了一声。':'广播室。偏偏这时候，麦克风开了。'),
    '“'+sound+'！”全校都听见了。要把它画上封面吗？']
  ];
  return {animal,sound,lines:replies[stage()],ending:end?'放学后，只有我们知道，那声“'+sound+'”是谁喊的。':'第二天，整班同学都学会了用“'+sound+'”打招呼。'}
 }
 function proof(){
  const [hero,room]=state.choices;
  const frames=state.choices.map((answer,i)=>{
   const caption=series[i][answer],tone=['#fee8ad','#c7e8de','#d8dff6'][i];
   const face=hero?'<path fill="#765247" d="M34 44L30 12L50 25Q60 22 70 25L90 12L86 44Q94 68 60 69Q27 68 34 44Z"/>':'<circle cx="60" cy="43" r="26" fill="#fffdf2"/>';
   const mouth=hero?'<path d="M55 51q5 6 10 0M30 47l15 3m45-3-15 3" stroke="#ffdbbf" fill="none"/>':'<ellipse cx="60" cy="52" rx="15" ry="6" fill="#eb922b"/>';
   const prop=i===0?'<path d="M16 22h11M10 30h16M12 38h8" stroke="#b97b35" stroke-width="3"/>':i===1?(room?'<path d="M16 58H104L92 77H28Z" fill="#ef8868"/>':'<path d="M85 46v32" stroke="#395665" stroke-width="5"/><circle cx="85" cy="44" r="10" fill="#425478"/>'):'<text x="7" y="23" fill="#645988" font-size="17">'+(answer?'嘘':'★')+'</text>';
   return '<figure style="margin:0;flex:1;min-width:86px"><svg viewBox="0 0 120 84" style="width:100%;height:auto;stroke:none"><rect width="120" height="84" rx="8" fill="'+tone+'"/>'+face+'<circle cx="49" cy="41" r="3" fill="#252532"/><circle cx="71" cy="41" r="3" fill="#252532"/>'+mouth+prop+'</svg><figcaption>'+caption+'</figcaption></figure>'
  }).join('');
  return '<div style="display:flex;gap:8px;font-size:13px">'+frames+'</div>'
 }
 function open(){
  if(ready()&&state.read!==stage()){state.read=stage();save()}
  modal('comic','小满 · '+title(),'校刊编辑部　／　已画 '+stage()+' 格，共 3 格',
   proof()+'<p>'+(stage()===3?story().ending:ready()?'小满在'+place+'，她给你留了一格画纸。':'今天的稿子交了。回寝室睡一觉，下个上学日再见。')+'</p>'+
   '<div class="row wrap">'+btn(near()?'和小满说话':'去找小满','comicClub.guide()','go')+
   (!ready()&&stage()<3?btn('回宿舍','bedtime.open()'):'')+btn('同学手帐',"journal('friends')")+'</div>')
 }
 function guide(){
  if(near())return talk();
  walkGuide.to('walk',0,0,'小满 · '+place,'和小满说话',talk,{at:[post.x,post.z],near,group:'校刊邀约'});
  waiting=routeStop
 }
 function talk(){
  if(!near())return open();
  const n=stage(),s=story();
  if(!ready())return novel.show({title:title(),actor:'小满',lines:[['小满',n===3?s.ending:'编辑催稿了！我先去勾线，明天再给你看。']],next:open,back:closeMenu});
  novel.show({title:'校刊 · '+title(),actor:'小满',lines:s.lines.map(t=>['小满',t]),
   choices:[...series[n].map((answer,i)=>[answer,()=>{
    if(stage()!==n||!ready()||!near())return closeMenu();
    state.choices.push(i);state.last=seniorBoard.today();progress.social+=2;save();
    novel.show({actor:'小满',title:'交友 +2 · 第 '+(n+1)+' 格',mood:'smile',
     lines:[['我',answer],['小满',n===2?'印好了！作者那栏，我写的是咱俩。':'成交，明天带着下一格来找你。']],next:open,back:closeMenu})
   }]),['等会儿再画',closeMenu]],back:closeMenu})
 }
 function notice(){
  if(stage()&&ready()&&state.read!==stage())return {title:'小满寄来新画稿',detail:title(),alert:true}
  return null
 }
 return {actor,near,title,talk,where,guide,notice,open}
})();
