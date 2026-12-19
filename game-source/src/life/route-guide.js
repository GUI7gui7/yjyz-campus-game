// Routes share the map's coordinates. A compact ground grid is built lazily,
// cached across errands and never used to move the player or advance a clock.
const walkGuide=(()=>{
 const W=451,Hg=362,origin=256*W+232;
 const cell=(x,z)=>origin+Math.round(x)+W*Math.round(z);
 const xy=k=>[k%W-232,Math.floor(k/W)-256];
 const terrain=new Uint8Array(W*Hg);
 let built=false,line=[],anchor='',daily=null,invitation=null,paused=true;
 let visit='',sideTrip=null,focus=false;
 function rect(x,z,w,h,c){
  for(let j=Math.max(-255,Math.ceil(z-h/2));j<=Math.min(104,z+h/2);j++)
   terrain.fill(c,cell(Math.max(-231,Math.ceil(x-w/2)),j),cell(Math.min(217,Math.floor(x+w/2)),j)+1)
 }
 function ground(){
  if(built)return;
  terrain.fill(16);
  for(const p of paths)rect(p[0],p[1],p[2],p[3],10);
  for(let i=0;i<perimeter.path.length;i++){
   const [x,z]=perimeter.path[i],[a,b]=perimeter.path[(i+1)%perimeter.path.length],n=Math.ceil(dist(x,z,a,b));
   for(let k=0;k<n;k++)rect(x+(a-x)*k/n,z+(b-z)*k/n,4.5,4.5,10)
  }
  for(const b of sites)rect(...footprint(b),0);
  rect(0,-41,12,12,0);
  for(const [x1,z1,x2,z2] of outsideBlocks)rect((x1+x2)/2,(z1+z2)/2,x2-x1+1.42,z2-z1+1.42,0);
  for(let z=-122;z<=-68;z++)for(let x=-38;x<=43;x++)if(wet(x,z))terrain[cell(x,z)]=0;
  built=true
 }
 const offsets=[1,-1,W,-W,W+1,W-1,-W+1,-W-1];
 function closest(x,z){
  const k=cell(x,z);
  for(let r=0;r<12;r++)for(let i=-r;i<=r;i++)for(const d of [r*W+i,-r*W+i,i*W+r,i*W-r])
   if(terrain[k+d])return k+d;
  return k
 }
 function plan(x,z){
  ground();
  // The temporary booths appear after the sport / pond chapter.
  for(let j=18;j<=27;j++)for(let i=-15;i<=15;i++)if(fair.wall(i,j)||fair.wall(i,j+.45)||fair.wall(i,j-.45))
   terrain[cell(i,j)]=0;
  const start=closest(P.x,P.z),end=closest(x,z),queue=[],cost=new Float32Array(terrain.length),parent=new Int32Array(terrain.length);
  const [tx,tz]=xy(end);
  // The heap contains candidates for the best next road segment.
  function push(k,g,prev){
   cost[k]=g;parent[k]=prev;
   const dx=abs(tx-(k%W-232)),dz=abs(tz-(Math.floor(k/W)-256));
   const node={k,g,f:g+10*max(dx,dz)+4*min(dx,dz)};
   let i=queue.length;
   while(i&&queue[(i-1)>>1].f>node.f){queue[i]=queue[(i-1)>>1];i=(i-1)>>1}
   queue[i]=node
  }
  function pop(){
   const result=queue[0],tail=queue.pop();
   if(queue.length){
    let i=0;
    for(let j=1;j<queue.length;j=2*i+1){
     if(j+1<queue.length&&queue[j+1].f<queue[j].f)j++;
     if(tail.f<=queue[j].f)break;
     queue[i]=queue[j];i=j
    }
    queue[i]=tail
   }
   return result
  }
  push(start,1,0);
  while(queue.length){
   const {k,g}=pop();
   if(g>cost[k])continue;
   if(k===end){
    const points=[[x,z]];
    for(let i=end;i&&i!==start;i=parent[i])points.push(xy(i));
    return points.reverse()
   }
   for(const d of offsets){
    const v=k+d,w=terrain[v],cross=abs(d)!==1&&abs(d)!==W;
    if(!w||cross&&(!terrain[k+Math.sign(d)*W]||!terrain[v-Math.sign(d)*W]))continue;
    const next=g+(cross?Math.round(w*1.414):w);
    if(cost[v]&&cost[v]<=next)continue;
    if(!perimeter.inBounds(v%W-232,Math.floor(v/W)-256,.65)){terrain[v]=0;continue}
    push(v,next,k)
   }
  }
  return [[x,z]]
 }
 function outside(q){
  // The enclosed dorms and the library have courtyards before the gate.
  // Stay on their center line until the player reaches the outdoor grid.
  for(const b of [byId.d1,byId.d3,byId.lib]){
   const depth=b===byId.lib?19:gateDepth(b);
   if(abs(localX(b,P.x))<2&&localZ(b,P.z)>0&&localZ(b,P.z)<depth+1)
    return [pointAt(b,0,q.site===b&&q.level?-1.7:depth+3)]
  }
  const [x,z]=q.at;
  const gate=q.site.levels&&q.level&&abs(localX(q.site,P.x))<1.25&&localZ(q.site,P.z)>-.1&&localZ(q.site,P.z)<localZ(q.site,z,x)+1.6;
  if(gate)return [pointAt(q.site,0,-1.7)];
  const key=x+'/'+z;
  let nearest=Infinity,take=0;
  for(let i=0;i<min(line.length,12);i++){
   const d=dist(P.x,P.z,...line[i]);if(d<nearest){nearest=d;take=i}
  }
  if(anchor!==key||nearest>3.2){anchor=key;line=plan(x,z)}
  else if(take>0)line.splice(0,take);
  return line
 }
 // Keep the guide on the elevated junctions until the player has crossed
 // the doorway. The outdoor grid cannot see the gaps between upper floors.
 function gallery(q){
  const b=q.site,east=P.x>75,side=Math.sign(P.x),spine=east?79:side*23;
  const center=abs(P.x-spine)<.52;
  let target;
  if(east)target=isSeniorBlock(b)?b:P.z> -67?byId.t1:byId.t2;
  else if(isWing(b)&&b.x*side>0)target=b;
  else if(isWing(b)&&activeF<=4)target=byId.office;
  else target=side<0?byId.c:byId.lab;
  const z=worldZ(target,-1.68),x=target.x;
  if(abs(P.z-z)<.52)return [[x,z]];
  return center?[[spine,z]]:[[spine,P.z]]
 }
 function indoor(nav){
  const b=activeB,u=localX(b,P.x),v=localZ(b,P.z),room=roomAt(b);
  const way=[];
  const add=(x,z)=>{if(dist(u,v,x,z)>.42)way.push(pointAt(b,x,z))};
  if(b===byId.office&&P.y<.01&&!nav.bridge&&!nav.stairs){
   // Walk around the central flight, which ends on the second floor.
   const door=u<0?-8.6:8.6;
   return [pointAt(b,door,abs(u-door)<.42?3:-1.68)]
  }
  if(b===byId.gym){
   // The arena has two west-side straight runs instead of the school's
   // switchback stairs. Use the free cross aisle to avoid the nets.
   const f=routeStop.site===b?routeStop.level:0;
   if(f===2){
    if(P.y<.01&&abs(P.z+54.1)>1.8&&abs(u)>.42)return [[b.x,P.z]];
    if(P.y<H-.01)return [[abs(P.z+54.1)>.42?P.x:b.x-19,-54.1]];
    const [x,z]=arena.spawn(f,routeStop.room);
    if(abs(P.z+54.1)<1.9&&u> -18.7)return [[b.x-19,-54.1]];
    return [[abs(P.z-z)>.42?P.x:x,z]]
   }
   if(P.y>.01){
    const z=P.z< -81?-83.9:-54.1;
    if(abs(P.z-z)<.52&&u< -7.7)return [[b.x-6.7,z]];
    if(u> -18.2)return [[b.x-19,P.z]];
    return [[b.x-19,z]]
   }
   if(f===1&&routeStop.shop){
    if(P.z> -80.65&&abs(u)>.46)return [[b.x,P.z]];
    if(P.z> -80.65)return [[b.x,-81]];
    if(P.z< -81.35)return [[P.x,-81]];
    return [[b.x+10.5,-81]]
   }
   if(f===1){
    const [x,z]=arena.spawn(f,routeStop.room);
    return [[abs(P.z-z)>.42?P.x:x,z]]
   }
   return abs(u)>.42?[[b.x,P.z]]:[[b.x,-48]]
  }
  if(v>-.92&&(nav.stairs||nav.room||nav.bridge||abs(u)>1.6))add(u,-1.65);
  if(room||v< -2.12&&abs(u)<18&&(!nav.room||activeF===1&&openSchool(b)&&abs(u)<8.53)){
   const x=room?roomXs(b,activeF)[room-1]:u;
   if(abs(u-x)>.4&&v< -3.45)add(x,min(v,-4.1));
   add(x,-1.7)
  }
  if(Number.isFinite(nav.x)){
   if(nav.bridge){
    add(23*Math.sign(nav.x),-1.68);
    return way
   }
   const onStairs=nav.stairs&&v< -3.1&&abs(u)>18;
   if(!onStairs&&abs(u-nav.x)>.42)add(nav.x,-1.7);
   if(onStairs){
    const hub=u<0?-19.5:19.5;
    const to=routeStop.site;
    const bridge=routeStop.level>0&&(isWing(b)&&isWing(to)||isSeniorBlock(b)&&isSeniorBlock(to));
    const floor=b===to?routeStop.level||1:bridge?min(routeStop.level,b.x*to.x<=0?4:5,b.levels):1;
    const targetY=(floor-1)*H;
    const side=Math.sign(targetY-P.y);
    if(!side)add(u,-1.7);
    else if(v< -9.9){
     const exit=hub-.75*side;
     if(abs(u-exit)>.44)add(exit,-10.55);
     else add(exit,-1.7)
    }else if((u-hub)*side>0)add(hub+.75*side,-10.55);
    else add(hub-.75*side,-1.7)
   }else add(nav.x,(nav.room||nav.stairs)?-4.32:nav.z);
   if(!nav.stairs&&!nav.room&&!nav.bridge&&nav.z===0)add(0,2.1)
  }
  return way
 }
 function item(place,level,room,title,label,act,extras={}){
  const site=byId[place],at=place==='swan'?[40.7,-72.8]:site.levels?pointAt(site,0,gateDepth(site)+(site.id==='office'?13:site.id==='lib'?21.2:site.kind==='food'?7:2.7)):[site.x,site.z];
  return {place,site,at,level:level||0,room:room||0,title,label,act,...extras}
 }
 function lesson(){
  const p=yearProfile();
  let it=week[day].find(t=>t.b>time&&['school','lab'].includes(byId[t.place]?.kind)&&!isRecess(t));
  if(!it)it={...p,place:p.school,name:'自习'};
  const {level,room}=destination(byId[it.place],it);
  return item(it.place,level,room,byId[it.place].name+' '+level+'0'+room,
   it.a>time?'等到 '+fmt(it.a)+' · '+it.name:'参加'+it.name,()=>{
    if(it.a>time)setCampusTime(day,it.a);
    classMenu()
   },{subject:it.name})
 }
 function lunch(q){
  const place=q?.place||'food',level=q?.level||1,room=q?.room||2;
  return item(place,level,room,byId[place].name+' '+level+'0'+room,
   !q?'刷卡用餐':q.start>time?'等到 '+fmt(q.start)+' · 一起吃饭':'和'+q.name+'一起吃饭',()=>{
    if(!q)return meal();
    if(q.start>time)setCampusTime(day,q.start);
    mealInvites.open()
   })
 }
 function next(){
  if(sideTrip)return sideTrip;
  if(visit==='dorm'){
   const {b,level,room}=bedtime.room(true);
   return item(b.id,level,room,b.name+' '+level+'0'+room,'宿舍日常',()=>{release('dorm');dormLife.open()})
  }
  if(visit==='class'){
   const p=brotherRoom();
   return item(p.school,p.level,p.room,'高三（10）班 · '+p.level+'0'+p.room,'和大哥聊聊',()=>bestFriend.talk())
  }
  if(visit==='hoops')return item('westNorth',0,0,'西区篮球场 · 大哥的约球','和大哥投五球',()=>basketball(),{near:()=>!!westBasket()});
  if(daily){
   const c=chapter();
   if(c.id!==daily.id)daily=null;
   else if(c.n!==daily.n){daily=null;if(c.q){today(true);return daily.stop}}
   else return daily.stop
  }
  if(invitation){
   const q=mealInvites.outing();
   if(q?.id===invitation.id&&q.date===invitation.date&&q.record?.state==='accepted')return lunch(q);
   invitation=null
  }
  return paused?null:storyTarget()
 }
 function storyTarget(){
  if(chapterPath.finished())return null;
  switch(chapterPath.info().i){
   case 0:return item('walk',0,0,'升旗广场 · 阿杰','接下校庆邀请',()=>chapterPath.intro(),{radius:6});
   case 1:return lesson();
   case 2:return lunch(mealInvites.outing());
   case 3:return chapterPath.pond()?
    item('swan',0,0,'天鹅池南岸','喂鸭子',duckPond.start,{at:[-7,-70.32],near:duckPond.near}):
    item('westNorth',0,0,'西区篮球场','五球投篮',()=>basketball(),{near:()=>!!westBasket()});
   case 4:return item('walk',0,0,'广场 · 义卖摊','制作节目封面',cover,{at:[-8.4,27.5],radius:4});
   case 5:return item('walk',0,0,'广场 · 校庆舞台','点亮舞台',()=>schoolFair.enter(0),{at:[0,28.5],radius:3});
   case 6:return item('walk',0,0,'校庆舞台','录下谢幕词',chapterPath.finale,{at:[0,28.5],radius:5});
  }
  return null
 }
 function cover(){
  novel.show({title:'节目封面 · 义卖摊',actor:'林溪',lines:[
   ['林溪','我给磁带画了个边框，可中间还是空的。'],
   ['小v','我们社团都换好衣服了！要不要把大家一起拍进封面？','smile'],
   ['林溪','或者用手作当主角？你选吧。','smile']
  ],choices:[['去动漫社拍合影',()=>schoolFair.enter(3)],['去爱心义卖挑手作',()=>schoolFair.enter(2)]]})
 }
 function reached(q){
  if(!q)return false;
  if(q.near)return !!q.near();
  if(q.site.levels&&q.level)return inside(activeB)&&activeB===q.site&&activeF===q.level&&
   abs(P.y-(q.level-1)*H)<.05&&(q.room?roomAt(activeB)===q.room:localZ(activeB,P.z)>-2.9||activeB===byId.gym);
  return abs(P.y)<.24&&(q.radius?dist(P.x,P.z,...q.at)<q.radius:atOutdoorGoal(q.site))
 }
 function update(){
  if(manual){
   const invite=typeof currentInvite==='function'&&currentInvite();
   const person=invite?.site===manual?invite:null;
   routeStop=item(manual.id,person?.level||+!!manual.levels,person?.room,person?.where||manual.name,person?person.title:'查看地点',()=>person?friendBoard.travel():taskMenu(),{group:person?'同学邀约':'地图标记'})
  }else routeStop=next();
  if(!routeStop)return;
  if((routeStop.prepare||routeStop.place==='walk'&&routeStop.at[1]>20)&&dist(P.x,P.z,0,22)<36&&P.y<.3&&fair.prepare())anchor=''
 }
 function guidance(){
  const q=routeStop;
  if(!q)return null;
  if(reached(q))return {here:true,text:'已到达',path:[]};
  const nav=navigation(),indoors=inside(activeB);
  if(!indoors&&residences.onDeck()){
   const path=residences.deckExit(),[x,z]=path[0];
   return {here:false,text:'沿二楼连廊返回宿舍',path,angle:Math.atan2(x-P.x,P.z-z)+P.yaw}
  }
  const onDeck=!indoors&&(P.y>.3||P.x>75&&isSeniorBlock(q.site))&&inGallery(P.x,P.z,activeF);
  let path=indoors?indoor(nav):onDeck?gallery(q):outside(q);
  if(!path.length)path=[q.at];
  const look=indoors?path[0]:path[min(path.length-1,2)];
  const angle=Math.atan2(look[0]-P.x,P.z-look[1])+P.yaw;
  const text=indoors||onDeck?nav.text:!q.site.levels||dist(P.x,P.z,...q.at)>2?Math.ceil(METRE*dist(P.x,P.z,...q.at))+' m':'进门';
  return {here:false,text,path,angle}
 }
 function trace(c,big){
  if(!routeStop||inside(activeB))return;
  const hint=guidance();
  if(!hint.path.length)return;
  c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(P.x,P.z);
  for(const [x,z] of hint.path)c.lineTo(x,z);
  c.lineWidth=big?2.8:3.7;c.strokeStyle='#fffbea';c.stroke();
  c.lineWidth=big?1.5:2.2;c.strokeStyle='#ed7825';c.setLineDash([3.6,2.7]);c.stroke();c.restore()
 }
 // Only arrival plus an explicit interaction runs a remote activity.
 // No coordinates, clock changes or rewards are applied while choosing it.
 function to(place,level=0,room=0,title='',label='',act=null,extras={}){
  const b=byId[place];
  if(!b)return;
  const name=title||b.name+(level?' · '+level+(room?'0'+room:' 楼'):'');
  const stop=item(place,level,room,name,label||'结束指引',()=>{
   if(sideTrip===stop){sideTrip=null;update()}
   closeMenu();
   if(act)return act();
   toast('已到达 · '+name)
  },{group:'步行目标',...extras});
  // Plain map pins can be restored safely without saving callbacks or coordinates.
  if(!act&&!extras.near&&!extras.at)stop.pin=true;
  if(!level&&b.levels&&!stop.near&&!stop.radius)stop.radius=1.8;
  if(reached(stop)){sideTrip=null;update();return stop.act()}
  visit='';manual=invitation=daily=null;
  paused=true;sideTrip=stop;anchor='';selected();
  toast('沿金线步行 · '+name)
 }
 function selected(){
  closeMenu();update();focus=!!routeStop
 }
 function takeFocus(){const value=focus;focus=false;return value}
 function follow(){
  visit='';sideTrip=null;
  daily=invitation=null;paused=false;manual=null;selected();
  if(routeStop)toast('沿金线步行 · '+routeStop.title)
 }
 function change(){chapterPath.swap();follow()}
 function pause(){focus=false;sideTrip=null;manual=null;visit='';daily=invitation=null;paused=true;routeStop=null;closeMenu();toast('已取消追踪')}
 function visitFriend(to){
  paused=true;sideTrip=null;visit=to;daily=invitation=manual=null;selected();
  toast('沿金线步行 · '+routeStop.site.name+' · '+routeStop.title)
 }
 function release(to){if(visit===to){visit='';update()}}
 function dinner(q){
  visit='';sideTrip=null;
  paused=true;invitation=q;daily=manual=null;selected();
  toast(q.name+'和你并肩出发 · '+byId[q.place].name+'见')
 }
 function today(silent=false){
  const c=chapter(),q=c.q;if(!q)return;
  visit='';sideTrip=null;
  const {place,level,room,item:it}=q;
  const b=byId[place];
  const stop=item(place,level,room,b.name+(level?' '+level+'0'+room:''),'今日 · '+q.title,()=>{
   if(it&&now()!==it)setCampusTime(day,it.a);
   if(q.type==='arrive')return confirmVisit();
   if(q.type==='lesson')return classMenu();
   if(q.type==='meal')return meal();
   if(q.type==='rest')return sleepMenu();
   if(q.type==='sport')return playSport(({track:'run',smalltrack:'run',pool:'swim',volley:'volley'})[q.place]||'basket');
   return result('记下校园里的风景。',5,0,1,0,0,'visit')
  });
  // Aerial photography starts from the player's position, not the library pin.
  if(q.type==='drone'){
   stop.near=()=>true;
   stop.title=q.title;stop.label='起飞无人机';stop.act=()=>droneFly.takeoff()
  }
  paused=true;stop.group='今日安排';daily={id:c.id,n:c.n,stop};invitation=manual=null;
  if(!silent){selected();toast('今日路线 · '+stop.title)}
 }
 function bookmark(){
  const target=sideTrip?.pin?[sideTrip.place,sideTrip.level,sideTrip.room]:undefined;
  return {visit,paused,tracking:!paused,today:!!daily,dinner:invitation?.id,pin:manual?.id,target}
 }
 function resume(mark){
  if(!mark)return;
  paused=mark.tracking!==true||mark.paused===true;
  if(['class','dorm'].includes(mark.visit)||mark.visit==='hoops'&&bestFriend.waiting())visit=mark.visit;
  else if(mark.today)today(true);
  else if(mark.dinner){
   const q=mealInvites.outing();
   if(q?.id===mark.dinner&&q.record?.state==='accepted')invitation=q
  }
  if(typeof mark.pin==='string'&&Object.prototype.hasOwnProperty.call(byId,mark.pin))manual=byId[mark.pin];
  if(Array.isArray(mark.target)){
   const [id,f,n]=mark.target,b=spots.find(v=>v.id===id);
   if(b&&Number.isInteger(f)&&f>=0&&f<=(b.levels||0)&&Number.isInteger(n)&&
      (!n||f&&n>0&&n<=4&&hasRoom(b,f,n)))to(id,f,n,'','',null,{group:'地图标记'})
  }
 }
 function actions(q){
  const cancel=routeStop&&group()==='校庆主线'?btn('取消追踪','walkGuide.pause()'):'';
  if(q.i===0||chapterPath.finished())return btn(q.action+'　›',q.fn,'go')+cancel;
  const stop=(!manual&&!sideTrip&&!visit&&!daily&&!invitation&&!paused)?next():null;
  const here=stop&&reached(stop);
  return btn(here?esc(stop.label):stop?'继续追踪　›':'追踪主线　›',here?'walkGuide.use()':'walkGuide.follow()','go')+
   (q.i===2?btn('邀伴同行','mealInvites.choose()'):'')+chapterPath.other()+cancel
 }
 function use(){update();if(routeStop&&reached(routeStop))routeStop.act()}
 function group(){
  if(manual||sideTrip||daily)return routeStop?.group||'步行目标';
  if(visit)return visit==='dorm'?'宿舍':'好兄弟';
  return invitation?'同行':'校庆主线'
 }
 function objective(){
  if(chapterPath.finished())return null;
  switch(chapterPath.info().i){
   case 0:return '接下阿杰的邀请';
   case 1:return '答完一道课堂练习';
   case 2:return '到饭堂刷卡用餐';
   case 3:return chapterPath.pond()?'喂饱至少一只鸭子':'投完五个球';
   case 4:return '拍合影或挑选手作';
   case 5:return '按顺序点亮四盏灯';
   case 6:return '录下最后一句谢幕词'
  }
 }
 return {storyTarget,to,takeFocus,group,objective,update,guidance,trace,follow,change,pause,dinner,release,today,actions,use,reached,bookmark,resume,
  brother:(to='class')=>visitFriend(to),dorm:()=>visitFriend('dorm'),active:()=>!!routeStop}
})();
