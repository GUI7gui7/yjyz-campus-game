const player={x:START[0],y:0,z:START[1],yaw:.037,pitch:.108,step:0},keys={},stick={x:0,z:0};
const daynames=['周一','周二','周三','周四','周五'];
function getItem(key,init){try{return JSON.parse(localStorage.getItem('yj-game-'+key))??init}catch(e){return init}}
function putItem(key,v){try{localStorage.setItem('yj-game-'+key,JSON.stringify(v));return true}catch(e){return false}}
// Each year remembers both its custom week and whether the example is selected.
const schoolYears=[
 {name:'高一',school:'a',level:3,room:2,dorm:'d3',dormLevel:3,dormRoom:2},
 {name:'高二',school:'lab1',level:3,room:3,dorm:'d2',dormLevel:3,dormRoom:3},
 {name:'高三',school:'t1',level:4,room:2,dorm:'d1',dormLevel:4,dormRoom:2}
];
function homeBuildingIds(year=schoolYear){
 return (year===1?['a','b']:year===2?['lab1','lab2']:year===3?['t1','t2']:[])
}
function checkedHomeroom(year,home){
 if(!home||!homeBuildingIds(year).includes(home.school))return null;
 const {school,level,room,classNo,seat}=home,b=byId[school];
 const nickname=typeof home.nickname==='string'?home.nickname.trim():null;
 if(b?.kind!=='school'||!Number.isInteger(level)||level<1||level>b.levels||
    !Number.isInteger(room)||room<1||room>CX.length||!hasRoom(b,level,room)||
    !Number.isInteger(classNo)||classNo<1||classNo>60||
    !Number.isInteger(seat)||seat<0||seat>39||nickname===null||[...nickname].length>8)return null;
 return {school,level,room,classNo,nickname,seat}
}
function yearProfile(year=schoolYear){
 if(!Number.isInteger(year)||!schoolYears[year-1])return;
 return {...schoolYears[year-1],classNo:1,nickname:'',seat:16,...timetables.years[year-1].home}
}
function isHomeRoom(b,f,n){
 const p=yearProfile();
 return b?.id===p.school&&f===p.level&&n===p.room
}
// Four rooms per floor. A player's custom class takes precedence over the
// default room assignment, including a saved relocation of class 10.
function brotherRoom(){
 const p=yearProfile(3);
 if(p.classNo===10)return p;
 return {school:'t1',level:3,room:p.school==='t1'&&p.level===3&&p.room===2?3:2}
}
function isBrotherClass(b,f,n){
 if(b?.kind!=='school'||!isSeniorBlock(b))return false;
 const p=brotherRoom();
 return b.id===p.school&&f===p.level&&n===p.room
}
// Old weeks have no flag. Only infer a link for the exact previous classroom.
// Mark other classrooms as fixed even if a later transfer puts the class there.
function bindHomeLessons(custom,from,to){
 if(!custom)return;
 for(const list of custom)for(const it of list){
  const b=byId[it.place];
  if(b?.kind!=='school')continue;
  const d=destination(b,it);
  it.followHome=it.followHome!==false&&it.place===from.school&&d.level===from.level&&d.room===from.room;
  if(it.followHome)Object.assign(it,{place:to.school,level:to.level,room:to.room})
 }
}
function saveHomeroom(year,home){
 const next=checkedHomeroom(year,home);
 if(!next)return false;
 const entry=timetables.years[year-1];
 bindHomeLessons(entry.custom,yearProfile(year),next);
 entry.home=next;
 return changeSchoolYear(year)
}
// These are game presets. A custom week is an independent snapshot, so
// selecting a direction must never rewrite previously edited lessons.
function courseTrack(year=schoolYear){
 return timetables.years[year-1].track
}
function setCourseTrack(track){
 if(schoolYear===1||!['arts','science'].includes(track))return false;
 yearSchedule().track=track;
 return edited?putItem('timetables',timetables):activateSchedule()
}
function courseLocation(name,p=yearProfile()){
 if(['午休','就寝'].includes(name))return [p.dorm,p.dormLevel,p.dormRoom];
 if(['早餐','午餐','晚餐'].includes(name))return [name==='晚餐'?'food2':'food',1,2];
 if(['体育','体育与健康','田径','大课间','晨练'].includes(name))return ['track'];
 const special={
  篮球:['court'],足球:['smalltrack'],游泳:['pool'],社团活动:['gym',1,2],
  物理实验:['lab',3,1],化学实验:['lab',2,2],生物实验:['c',2,3],
  信息技术:['lab',1,4],通用技术:['c',1,4],阅读分享:['lib',2,2],专题讲座:['lib',3,2],视频讲演课:['lib',3,2]
 };
 return Object.prototype.hasOwnProperty.call(special,name)?special[name]:[p.school,p.level,p.room]
}
function defaults(year=schoolYear){
 const p=yearProfile(year);
 const periods=[
  [380,410,'早餐'],[420,450,'早读'],
  [460,500],[510,550],[550,580,'大课间'],[580,620],[630,670],
  [675,730,'午餐'],[750,835,'午休'],
  [850,890],[900,940],[955,995],[1005,1045],
  [1050,1110,'晚餐'],[1140,1230,'晚自习一'],[1245,1320,'晚自习二'],[1350,1440,'就寝']
 ];
 const humanities=courseTrack(year)==='arts';
 const plans=[
  ['语文 数学 英语 物理 历史 生物 体育 班会',
   '数学 英语 化学 地理 语文 政治 信息技术 心理健康教育',
   '英语 数学 语文 生物 化学 历史 音乐 体育',
   '数学 语文 英语 物理 政治 通用技术 美术 视频讲演课',
   '语文 数学 化学 英语 地理 体育 劳动 综合实践活动'],
  ['数学 英语 物理 语文 生物 化学实验 体育 班会',
   '语文 语文 数学 英语 生物 物理 信息技术 音乐',
   '英语 化学 数学 物理实验 语文 生物 体育 阅读分享',
   '物理 数学 英语 生物实验 化学 语文 美术 通用技术',
   '数学 物理 语文 英语 劳动 心理健康教育 社团活动 综合实践活动'],
  ['英语 数学 语文 物理 化学 生物 体育 班会',
   '数学 数学 物理 英语 语文 化学 信息技术 音乐',
   '语文 写作训练 数学 生物 英语 物理 化学 综合实践活动',
   '英语 数学 化学 语文 生物 物理 体育 美术',
   '数学 英语 语文 生物 通用技术 劳动 心理健康教育 专题讲座']
 ];
 const arts={物理:'历史',化学:'地理',生物:'政治',物理实验:'历史',化学实验:'地理',生物实验:'政治'};
 return plans[year-1].map(line=>{
  const courses=line.split(' ').map(name=>humanities&&arts[name]||name);
  return periods.map(([a,b,title])=>{
   const name=title||courses.shift(),[place,level,room]=courseLocation(name,p),slot={a,b,name,place};
   if(level)Object.assign(slot,{level,room});
   if(place===p.school)slot.followHome=true;
   return slot
  })
 })
}
function validSchoolDay(items){
 return Array.isArray(items)&&items.length>0&&items.every((it,i)=>it&&
  typeof it.name==='string'&&it.name.trim()&&typeof it.place==='string'&&Object.prototype.hasOwnProperty.call(byId,it.place)&&
  Number.isInteger(it.a)&&Number.isInteger(it.b)&&it.a>=0&&it.b<=1440&&it.a<it.b&&(!i||items[i-1].b<=it.a))
}
function readTimetables(){
 const data=getItem('timetables',null);
 // Keep the earlier single-week save untouched. First use imports it for 高一.
 const old=!data?getItem('time',null):null;
 const years=schoolYears.map((base,i)=>{
  const v=data?.years?.[i],saved=v?.custom??(i===0?old:null);
  const custom=Array.isArray(saved)&&saved.length===daynames.length&&saved.every(validSchoolDay)?saved:null;
  // Preserve the class, seat, and custom week when former 101/104 rooms
  // become open bays. Do this before linking lessons to the homeroom.
  function moveBay(it,id){
   if(it?.level===1&&(it.room===1||it.room===4)&&byId[id]?.kind==='school'&&openSchool(byId[id]))
    it.room=it.room===1?2:3
  }
  if(custom)for(const daily of custom)for(const it of daily){
   if(/^d[456]$/.test(it.place))it.place=byId[it.place].id;
   moveBay(it,it.place)
  }
  moveBay(v?.home,v?.home?.school);
  const home=checkedHomeroom(i+1,v?.home);
  bindHomeLessons(custom,home||base,home||base);
  // Old examples already leaned towards sciences in year two and arts in year three.
  const track=i===0?'general':['arts','science'].includes(v?.track)?v.track:i===1?'science':'arts';
  return {home,custom,track,useCustom:!!custom&&(v?.useCustom===true||!!old&&getItem('edited',true)===true)}
 });
 return {selected:[1,2,3].includes(data?.selected)?data.selected:1,years}
}
const timetables=readTimetables();
let schoolYear=timetables.selected;
function yearSchedule(){return timetables.years[schoolYear-1]}
let edited=yearSchedule().useCustom,week=edited?yearSchedule().custom:defaults();
function signalScheduleChange(){
 if(typeof window!=='undefined'&&typeof CustomEvent==='function')
  window.dispatchEvent(new CustomEvent('campus-schedule-change',{detail:{schoolYear,edited,day,time}}))
}
function activateSchedule(){
 const current=yearSchedule();
 edited=current.useCustom;
 week=edited?current.custom:defaults();
 manual=null;
 const saved=putItem('timetables',timetables);
 signalScheduleChange();
 return saved
}
function changeSchoolYear(year){
 if(!Number.isInteger(year)||!yearProfile(year))return false;
 schoolYear=timetables.selected=year;
 return activateSchedule()
}
function useCustomWeek(on){
 const current=yearSchedule();
 if(on&&!current.custom)current.custom=defaults();
 current.useCustom=!!on;
 return activateSchedule()
}
function setCampusTime(d,minutes){
 if(!Number.isInteger(d)||!daynames[d]||!Number.isInteger(minutes)||minutes<0||minutes>=1440)return false;
 day=d;time=minutes;manual=null;signalScheduleChange();return true
}
let freeAfter=null,freeSlot=null;
function now(){
 const slots=week[day],current=slots.find(it=>time<it.b);
 if(current)return current;
 // A custom day can end before midnight. A stable fallback prevents repeated bells.
 const last=slots[slots.length-1],p=yearProfile();
 if(freeAfter!==last){
  freeAfter=last;
  freeSlot={a:last.b,b:1440,name:'自由活动',place:p.dorm,level:p.dormLevel,room:p.dormRoom}
 }
 return freeSlot
}
// Keep the actual slot object (and therefore saved assignments, teachers and
// diary IDs) intact. Gaps belong to the clock, not to the editable timetable.
function isRecess(it){
 return /^(?:小课间|大课间|课间操|课间|课间休息|下课休息|休息)$/.test(it.name.trim())
}
const courseTopics=new WeakMap();
function courseLabel(it){
 const {name,place}=it;
 if(!['school','lib','lab'].includes(byId[place]?.kind)||isRecess(it)||typeof lectureFor!=='function')return name;
 const cached=courseTopics.get(it);
 if(cached?.year===schoolYear&&cached.name===name)return cached.label;
 const topic=lectureFor(name,schoolYear)[0]?.title.split(' · ')[1];
 const label=topic&&!name.includes(topic)?name+' · '+topic:name;
 courseTopics.set(it,{year:schoolYear,name,label});
 return label
}
function lessonStatus(){
 const it=now(),list=week[day],index=list.indexOf(it);
 if(time<it.a||isRecess(it)){
  const gap=time<it.a,next=gap?it:list[index+1];
  const minutes=Math.ceil((next?.a??it.b)-time);
  const before=list[index-1];
  const title=!gap?it.name:before&&it.a-before.b<=30?'课间休息':
    !before&&['school','lab','lib'].includes(byId[it.place]?.kind)?'课前准备':'自由活动';
  return {title,detail:next?minutes+' 分钟后 · '+next.name:'还剩 '+minutes+' 分钟',rest:true,minutes,next}
 }
 const minutes=Math.ceil(it.b-time),lesson=['school','lab','lib'].includes(byId[it.place]?.kind);
 return {title:courseLabel(it),detail:minutes+' 分钟后'+(lesson?'下课':'结束'),rest:false,minutes,next:index<0?null:list[index+1]}
}
const TIME_RATES=[0,.5,1,3,12,60],WALK_SPEEDS=[1.1,1.52,2.45,3.83],RUN_SPEED=3.15;
// The legacy fast walk is opt-in. Sprint should still accelerate in that mode.
function runPace(){return walkSpeed>RUN_SPEED?4.41:RUN_SPEED}
function rememberedSpeed(key,allowed,defaultSpeed){
 const v=getItem(key,defaultSpeed);
 return allowed.includes(v)?v:defaultSpeed
}
let walkSpeed=rememberedSpeed('walkPace',WALK_SPEEDS,1.52);
let day=0,time=410,rate=rememberedSpeed('dayPace',TIME_RATES,1),started=false,sound=getItem('sound',true)!==false,audioCtx=null,
 progress=getItem('stats',{study:0,health:0,social:0,card:300,visited:[],chats:[]}),manual=null,menu='',action=null,nearPerson=null,graphic=getItem('quality',1)===0?0:1;
function save(){
 const ok=putItem('stats',progress);
 save.onChange?.(ok);
 return ok
}
function mark(id){if(!progress.visited.includes(id)&&byId[id]){progress.visited.push(id);save()}}
function advance(mins,ring=true){
 const prev=now();time+=mins;
 if(time>=1440){const late=typeof seniorBoard==='undefined'?'':seniorBoard.next();time=380;day=(day+1)%5;manual=null;if(typeof youth!=='undefined')youth.note('dawn');toast(late||'新的一天 · '+daynames[day]+'  06:20')}
 if(ring&&now()!==prev&&now().a<=time)bell()
}
function initSound(){
 if(!sound||!window.AudioContext)return;
 try{if(!audioCtx)audioCtx=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume()}catch{}
}
function tone(freq,duration,delay,vol){
 if(!sound||!audioCtx)return;
 let t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=freq;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+duration+.03)
}
function bell(){[659,523,587,392].forEach((v,i)=>{tone(v,.98,i*.37,.086);tone(v*2,.39,i*.37,.016)})}
// A map pin temporarily takes priority over the quest. Clearing it resumes the walk.
let routeStop=null;
function goal(){return manual||routeStop?.site||byId[now().place]||byId.a}
function destination(b,it=now()){
 if(arguments.length===1&&b===routeStop?.site)return {level:routeStop.level,room:routeStop.room};
 const side=arguments.length===1&&b===manual&&typeof currentInvite==='function'&&currentInvite();
 if(side&&side.place===b.id&&side.level)return {level:side.level,room:side.room};
 if(!b.levels)return {level:0,room:0};
 const defaultF=b.id==='office'?2:['a','lib','d1'].includes(b.id)?3:1, match=it.place===b.id;
 const level=clamp(match&&Number.isInteger(it.level)?it.level:defaultF,b.id==='office'?2:1,b.levels);
 const room=match&&Number.isInteger(it.room)?it.room:2;
 return {level,room:hasRoom(b,level,room)?clamp(room,1,CX.length):room===1?2:3}
}
function destFloor(s){return s===manual?1:destination(s).level}
function destText(it=now(),b=manual||byId[it.place]){
 const {level,room}=destination(b,it);
 return b.name+(b.levels&&b!==manual?' '+level+'0'+room:'')
}
// The same destination drives the map, the task card and its detail panel.
function isSeniorBlock(b){return b===byId.t1||b===byId.t2}
// Use the same ground footprints for the HUD and the pin. Rounding
// distances is only for the label, never for deciding whether to clear it.
function atOutdoorGoal(b){
 if(!b||b.levels||abs(P.y)>.3)return false;
 const {x,z}=P;
 switch(b.id){
  case 'track':return abs(x-FIELD[0])<33&&abs(z-FIELD[1])<54;
  case 'smalltrack':return abs(x-93)<19&&abs(z-20)<38;
  case 'pool':return abs(x-162)<11&&abs(z-36.5)<28;
  case 'court':return abs(x-132)<18&&abs(z-16)<32;
  case 'zhuangyuan':return onZhuangyuan(x,z,P.y);
  case 'swan':
   if(dist(x,z,40.7,-72.8)<8.72)return true;
   // A fountain invitation specifically requires the east shore.
   return !(typeof currentInvite==='function'&&currentInvite()?.site===b)&&typeof duckPond!=='undefined'&&duckPond.near();
  case 'lake':case 'chunhui':return dist(x,z,b.x,b.z)<4.07;
  default:return dist(x,z,b.x,b.z)<4
 }
}
function navigation(){
 const b=goal(),here=activeB,insideNow=inside(here),{level,room}=destination(b);
 const same=insideNow&&here===b,number=roomAt(here);
 if(!insideNow&&P.y<.3&&b.id==='zhuangyuan'){
  if(onZhuangyuan(P.x,P.z,P.y))return {text:'已到达',arrived:true};
  if(P.x>=77.36&&P.x<=80.68&&P.z>=-78&&P.z<-49.14)return {text:'向南走到白拱',arrived:false}
 }
 if(!insideNow&&inGallery(P.x,P.z,activeF)){
  const senior=P.x>75,side=Math.sign(P.x),crossing=!senior&&side*b.x<=0;
  let text=activeF===1?'从一楼出廊':'先下楼';
  if(senior&&isSeniorBlock(b))text='沿连廊前往';
  if(!senior&&isWing(b)){
   const dz=(crossing?byId.office:b).z-1.68-P.z;
   const turn=crossing?(side<0?'向东进中间楼':'向西进中间楼'):(side<0?'向西进楼':'向东进楼');
   text=crossing&&activeF>4?'先下到四楼':abs(dz)<.83?turn:abs(P.x)>24.04?'走到主廊':dz<0?'沿廊往北':'沿廊往南'
  }
  return {text,arrived:false}
 }
 if(!insideNow){
  const meters=Math.round(METRE*dist(P.x,P.z,...gateAt(b)));
  const arrived=atOutdoorGoal(b);
  return {text:arrived?'已到达':meters+' m',arrived}
 }
 // A stop outside a building has level 0. Exit via 1F without joining
 // another block's gallery or descending towards a nonexistent floor.
 const bridge=level>0&&!same&&(isWing(b)&&isWing(here)||isSeniorBlock(b)&&isSeniorBlock(here)),crossing=bridge&&here.x*b.x<=0;
 const floor=same?(level||1):bridge?min(level,crossing?4:5,here.levels):1,u=localX(here,P.x),v=localZ(here,P.z);
 // activeF changes halfway up the stairs. Finish a floor target on the
 // actual landing, once the player has walked into the corridor.
 const arrived=same&&activeF===level&&abs(P.y-(level-1)*H)<.05&&
  (room?number===room:v> -2.9||here===byId.gym);
 if(arrived)return {arrived:true,text:'已到达',room};
 if(here.kind==='gym')return {arrived:false,text:!same||!level?'沿中轴出馆':activeF!==level?'西侧楼梯 · 去 '+level+' 楼':roomName(here,level,room),x:0,z:-1.7,room};
 const hub=u<0?-19.5:19.5,du=u-hub,onStairs=abs(du)<1.5&&v< -3.1;
 const up=P.y<(floor-1)*H-.01,down=P.y>(floor-1)*H+.01;
 if(up||down||onStairs){
  const side=up?1:down?-1:Math.sign(du),heading=(onStairs?'':hub<0?'左端':'右端')+(up?'上':'下')+'到 '+floor+' 楼';
  const top=v< -9.3,returning=Math.sign(du)!==side||!up&&!down;
  return {text:onStairs?(top?'平台转身':up||down?heading:'走向走廊'):heading,
   stairs:true,x:hub+.75*(onStairs&&(top||returning)?-side:side),
   z:!onStairs?-3.36:top?-10.6:returning?-1.7:-10.6}
 }
 if(!same&&(b.id==='zhuangyuan'||level>0&&(here===byId.lab&&isSeniorBlock(b)||isSeniorBlock(here)&&b===byId.lab))&&(here===byId.lab||isSeniorBlock(here)))return {text:'经一楼状元廊',x:here===byId.t2?-21:21,z:-1.68,bridge:true};
 if(bridge){
  // Connect by the end facing the plaza, even when the next wing is
  // slightly staggered or has exactly the same east-west coordinate.
  const end=isSeniorBlock(here)?(reversed(here)?1:-1):here===byId.office?Math.sign(b.x):-Math.sign(here.x);
  return {text:'沿连廊前往',x:21*end,z:-1.68,bridge:true}
 }
 if(!same||!level)return {text:'从一楼出楼',x:0,z:0};
 if(!room)return {text:'走回本层走廊',x:number?roomXs(here,activeF)[number-1]:u,z:-1.68};
 const x=roomXs(b,floor)[room-1],z=-3.65;
 const meters=number?abs(v+1.7)+abs(roomXs(here,activeF)[number-1]-x)+2:dist(u,v,x,z);
 return {text:number?'先回走廊':meters<1.9?'请进门':Math.ceil(meters*METRE)+' m',x,z,room}
}
function hit(boxes,x,z,r){for(let a of boxes)if(x>a[0]-r&&x<a[2]+r&&z>a[1]-r&&z<a[3]+r)return true;return false}
const P=player;
function around(x,z,margin=0){
 return sites.find(b=>b.kind==='gym'?abs(x-b.x)<21+margin&&abs(z+69)<17+margin:
  abs(localX(b,x,z))<21.28+margin&&localZ(b,z,x)<.65+margin&&localZ(b,z,x)>-12.65-margin)
}
function roomAt(b,x=P.x,z=P.z){
 if(b?.id==='office'&&abs(P.y-H)<.03&&abs(x)<1.8)return 0;
 if(b?.kind==="gym")return arena.room(x,z,Math.round(P.y/H)+1);
 if(!b||localZ(b,z,x)>-3.48||localZ(b,z,x)<-12.38)return 0;
 const r=roomXs(b,Math.round(P.y/H)+1).findIndex(cx=>abs(localX(b,x,z)-cx)<(b.kind==='dorm'?2.05:4.44))+1;
 return hasRoom(b,Math.round(P.y/H)+1,r)?r:0
}
function inside(b){return b?.kind==="gym"?abs(P.x-b.x)<21&&abs(P.z+69)<17:b&&abs(localX(b,P.x))<21&&localZ(b,P.z)<.21&&localZ(b,P.z)>-12.5}
// Separate the surfaces of the upper landing and the open underpass.
function historyWalk(x,z,y){
 const a=abs(x),v=z-byId.office.z,N=northFlight;
 if(a>18||v>4.1||v< -17.3||y>H+.025)return;
 if(v>.3&&v<3.8&&abs(a-6.36)<.97)return false;
 if(v<=-3.03&&v>=-12.765&&a<17.97){
  if(y<.12){
   if(a>17.66)return false;
   if((abs(v+3.54)<.55||abs(v+11.84)<.55)&&[3.08,9,15].some(u=>abs(a-u)<.54))return false;
   return 0
  }
  if(abs(y-H)<.024&&a<2.03)return a<1.295?H:false
 }
 if(v> -12.4||a>N.foot+.22)return;
 const d=abs(v-N.axis);
 if(y<.025&&a<1.78)return 0;
 if(abs(y-H)<.02&&a<2.175&&v>=N.axis)return H;
 if(d<N.half-.32){
   const next=H*clamp((N.foot-a)/(N.foot-N.top),0,1);
   return abs(next-y)<.11?next:false
 }
 if(d<N.half+.17)return false;
 if(y>.011)return false
}


function walkTo(x,z){
 if(typeof fair!=='undefined'&&fair.wall(x,z))return false;
 if(!perimeter.inBounds(x,z,.49)||wet(x,z)||libraryBarrier(x,z,P.y))return false;
 if(residences.onDeck(x,z,P.y)){P.x=x;P.z=z;return true}
 const special=historyWalk(x,z,P.y)??arena.walk(x,z,P.y)??mealHalls.walk(x,z,P.y);
 if(special===false)return false;
 if(special!=null){P.x=x;P.z=z;P.y=special;return true}
 let b=around(x,z,.18),y=P.y;
 const f=Math.round(y/H)+1;
 if(y>.3&&abs(y-H*(f-1))<.015&&inGallery(x,z,f)){
  P.x=x;P.z=z;return true
 }
 if(y<.18&&openSchool(b)&&abs(x-b.x)<8.53){
  const m=abs(x-b.x),v=z-b.z;
  if(v<.5&&v>-1.08&&(abs(m-3.08)<.58||abs(m-6.25)<.45))return false;
  P.x=x;P.z=z;P.y=0;return true
 }
 if(abs(x)<5.33&&z>=-46.42&&z< -35.83){
  const next=H*clamp((-z-35.98)/8.9,0,1);
  if(abs(next-y)>.19||abs(x)>5.01||abs(abs(x)-3.08)<.58&&z< -45.51)return false;
  P.x=x;P.z=z;P.y=next;return true
 }
 if(!b||b.kind==="gym"){if(y>.28||hit(outsideBlocks,x,z,.23))return false;P.y=0}
 else{
 const u=localX(b,x,z),v=localZ(b,z,x),a=abs(u);
 if(b===byId.annex&&y<.12&&((v>-.23&&v<.48&&a>2.04&&a<3.03)||(v>-.27&&abs(a-4.4)<.61)))return false;
 if(y>.22&&(a>20.53||(v>-.54&&!(b.id==='office'&&a<5.01&&abs(y-H)<.12))||v< -12))return false;
 if(v< -12.13&&v> -12.75&&a<21.23)return false;
 if(v< -2.98&&v> -12.78&&a>=20.5&&a<21.28)return false;
 if(v<.5&&v>-1.05&&(b.kind==='lib'&&y<.1?[6.25,12,18,20.63]:[3.08,6.25,12,18,20.63]).some(t=>abs(a-t)<(t===3.08||t===20.63?.58:.43)))return false;
 if(a<21.12&&v>=-12.21){
 let base=Math.round(y/H)*H;
 if(v< -3.03){
  if(a>18.27){
   const du=u-Math.sign(u)*19.5;
   if(v> -9.6&&abs(du)<.27)return false;
   const r=clamp((-v-3.35)/6,0,1),e=du>0?r/2:1-r/2,flight=Math.round(y/H-e);
   if(flight<0||flight>b.levels-2)return false;
   base=H*(flight+e)
  }else{
   if(a>17.66)return false;
   if(b.kind==='food'){
    if(abs(v+7.92)<.44&&(a<.35||abs(a-9)<.35))return false
   }else if(a<.29||abs(a-9)<.34)return false;
   // The doorway is 1.77 wide on screen. Keep the walkable gap inside the
   // frame so a player walking in at an angle never snags on a hidden edge.
   if(b.kind!=='food'&&v> -3.77&&!CX.some(cx=>abs(cx-u)<.85))return false;
   if(b===activeB&&(b.id==='lib'?hit(roomBlocks,b.x+u,b.z+v,.195):hit(roomBlocks,x,z,.195)))return false
  }
 }
 if(abs(base-y)>.23)return false;P.y=base
 }
 }
 P.x=x;P.z=z;return true
}
function updateLayer(){
 // Furnish the hall in sight across the forecourt before the player enters.
 const b=around(P.x,P.z,.15)||around(P.x,P.z,5.5)||mealHalls.approach(P.x,P.z);
 layer(b,Math.round(P.y/H)+1);
 if(inside(b)){mark(b.id);let invite=typeof currentInvite==='function'&&manual===b&&currentInvite();if(manual===b&&(!invite||invite.site!==b||!invite.level||activeF===invite.level&&roomAt(b)===invite.room)){toast('已到达'+b.name);manual=null}}
}
// P.y is the traversable surface. Keep feet above it in real metres so that
// an airborne player still uses the same wall, stair and shoreline tests.
const leap={height:0,vy:0,active:false};
function land(){leap.height=leap.vy=0;leap.active=false}
function jump(){
 if(leap.active||menu||air||portraitPaused||festival.active||listening.active()||document.hidden)return;
 start();leap.active=true;leap.vy=3.18
}
function move(dt){
 const oldX=P.x,oldZ=P.z,oldY=P.y;
 let side=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stick.x,front=(keys.KeyW?1:0)-(keys.KeyS?1:0)-stick.z;
 P.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.48;
 P.pitch=clamp(P.pitch+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*1.18,-1.4,1.35);
 const len=Math.hypot(side,front),speed=(keys.ShiftLeft||keys.ShiftRight||keys.Run?runPace():walkSpeed)*dt/(METRE*max(1,len));
 if(len>.02){
 let dx=(side*cos(P.yaw)-front*sin(P.yaw))*speed,dz=(-side*sin(P.yaw)-front*cos(P.yaw))*speed;
 const steps=Math.ceil(max(abs(dx),abs(dz))/.098)||1;
 for(let k=0;k<steps;k++){walkTo(P.x+dx/steps,P.z);walkTo(P.x,P.z+dz/steps)}
 }
 const travel=Math.hypot(P.x-oldX,P.z-oldZ)*METRE;
 if(leap.active&&dt>0){
  leap.height+=(leap.vy-4.905*dt)*dt-(P.y-oldY)*HEIGHT_UNIT;
  leap.vy-=9.81*dt;
  if(leap.height<=0)land()
 }
 if(!leap.active)P.step+=travel*2.55;
 updateLayer();
 const bob=travel>1e-6&&!leap.active?.004*sin(P.step*2):0;
 cam.position.set(P.x,P.y+(1.605+leap.height+bob)/HEIGHT_UNIT+(P.y<.25?archLift(P.x,P.z,true):0),P.z);cam.rotation.set(P.pitch,P.yaw,0);sky.position.copy(cam.position);
 castLight(P.x,P.z);
}
function go(id,level=0,room=0){
 const b=byId[id];if(!b)return;
 closeMenu();manual=null;
 P.x=b.x;P.z=b.z;P.y=0;P.yaw=0;P.pitch=0;
 if(b.levels){
  if(level){
   level=clamp(level,1,b.levels);if(!hasRoom(b,level,room))room=0;
   P.x+=room?roomXs(b,level)[room-1]:0;P.z-=room?4.36:1.83;P.y=(level-1)*H;
   P.yaw=room?(b.kind==='school'&&!isBrotherClass(b,level,room)?.71:0):PI/2;P.pitch=room?-.092:-.04;
  }else{P.z+=gateDepth(b)+(id==='office'?13:id==='lib'?21.2:b.kind==='food'?13.5:5.34);P.pitch=.19;P.x+=id==='lib'||gateDepth(b)||turn(b)||staffB(b)?0:1.04}
  [P.x,P.z]=pointAt(b,P.x-b.x,P.z-b.z);P.yaw+=yawOf(b);
  if(b.kind==='gym'){[P.x,P.z,P.yaw]=arena.spawn(level,room);P.pitch=level?.01:.21}
 }else{
  if(id==='zhuangyuan'){P.yaw=-PI/2;P.pitch=.052}
  if(id==='lake'){P.x=-41.8;P.yaw=-.84}
  if(id==='torch'){P.yaw=Math.atan2(P.x-torchBase.x,P.z-torchBase.z);P.pitch=.215}if(id==='loop'){P.yaw=-2.396;P.pitch=-.06}
  if(id==='swan'){P.pitch=.133;P.yaw=.045}if(id==='chunhui'){P.yaw=1.31}
  if(id==='walk'){P.yaw=.037;P.pitch=.108}
  if(id==='track')P.z=48;
  if(id==='court')P.x=124;
  if(id==='westNorth'||id==='westSouth')P.pitch=.089;
  if(id==='volley')P.pitch=.064;
  if(id==='shelter'){P.yaw=PI;P.pitch=.053}
  mark(id)
 }
 updateLayer();move(0);toast(b.name+(level?' · '+level+' 楼':'')+(room?' · '+roomName(b,level,room):''))
}
const walkers=[],names=['小林','阿乐','小晴','子轩','阿澄','晓雨','小冉','阿杰','小程','柏言','阿昕','嘉琪','文浩','梓欣','雨桐','阿源'];
// One fixed spot per nickname. Keep the original rotating list and invite IDs.
// The postcard classmates are stationed separately: they have their own scenes,
// so they must not take a slot in the road conversation cast.
const campusNicknames={233:'小v',238:'丁真',250:'舍',254:'大哥',258:'分志'};
const studentName=id=>campusNicknames[id]||names[id%names.length];
// Keep the full rig only for nearby students. A stable actor ID keeps the same
// uniform, name and invitations when the player comes back from another area.
const studentPool=Array.from({length:32},()=>[]);
const friendPool=new Map([...Object.keys(friendLooks),...Object.keys(postcardLooks)].map(name=>[name,[]])),shownFriends=new Set();
function rigPool(w){return friendPool.get(w.name)||studentPool[w.i%32]}
function studentRig(w){
 const pool=rigPool(w);
 if(pool.length)return pool.pop();
 const body=friendPool.has(w.name)?makeFriend(w.name):makeStudent(w.i%32);
 softShadow(body);
 return body
}
function walker(i,points,offset,speed,mode=0,zone='plaza',rank=0,face=null){
 const mesh=new T.Group();mesh.visible=false;
 let d=0;
 const segs=points.map(([x,z],j)=>{
  const [X,Z]=points[(j+1)%points.length],len=dist(x,z,X,Z);d+=len;
  return {x,z,dx:X-x,dz:Z-z,end:d,len,angle:Math.atan2(X-x,Z-z)}
 });
 walkers.push({i,mesh,body:null,speed,segs,d,offset,mode,zone,rank,face,phase:i*1.73,angle:null,
  building:mode===2?sites[i-92]:null,side:0,nextPose:0,name:studentName(i)})
}
function lane(x,start,sign){let z1=-23,z2=70;return [ [[x,z1],[x,z2]], sign>0?start-z1:z2-z1+z2-start ]}
// A classmate from the postcard story holds one corner of the campus. Station
// walkers never join the crowd shuffle, so the player always finds them where
// they were left, and they turn to face whoever walks up.
const stationPosts=[];
function stationWalker(i,name,x,z,zone){
 const mesh=new T.Group();mesh.visible=false;
 const station={x,z,angle:0};stationPosts.push(station);
 walkers.push({i,mesh,body:null,speed:0,segs:[],d:0,offset:0,mode:0,zone,rank:0,face:null,phase:i*1.73,angle:null,
  building:null,side:0,nextPose:0,name,station});return walkers[walkers.length-1]
}
// Parallel routes give companions the same pace without putting anyone
// directly behind their friend at a turn. Keep the first IDs used in saves.
for(let i=0;i<22;i++){
 const [p,t]=lane([-2.38,-1.59,1.07,1.89,-.71,.07,2.79,3.29][i%8],[10,10.31,8.03,8.11,-13,-13.36,-4,-4.29,22,22.28,33,32.91,44,44.25,54,54.13,62,62.37,-20,-20.13,4,4.24][i],i%8===4||i%8===5?1:-1);
 walker(i,p,t,1.16+(Math.floor(i/2)%4)*.093,1,'plaza',Math.floor(i/2)/11)
}
// The long east-west paths stay outside planter boxes and the rear staircases.
function stream(first,count,zone,x,z,X,Z,gap=.82,pace=1.29){
 const len=Math.hypot(X-x,Z-z),u=(Z-z)/len,v=(x-X)/len;
 for(let j=0;j<count;j++){
  const group=Math.floor(j/2),pair=j%2,away=(first+group)%4===0;
  const lateral=(away?-1:1)*(gap*.34+pair*gap);
  const a=[x+lateral*u,z+lateral*v],b=[X+lateral*u,Z+lateral*v];
  const fraction=(.13+first*.0761+group*.61803)%1;
  const start=clamp(fraction*len,.5,len-.5)+pair*(group%2?.22:-.16);
  walker(first+j,[a,b],away?2*len-start:start,pace+.059*(group%4),1,zone,(group+.3)/Math.ceil(count/2))
 }
}
stream(22,16,'class',-72,-4.52,72,-4.52,.57);
stream(38,16,'class',-72,26,73,26);
stream(54,10,'class',-72,-33.65,72,-33.65,.48);
stream(64,8,'plaza',-70,69.5,71,69.5);
stream(72,6,'class',-73,65,-73,-88,.64);
stream(78,8,'class',73,64,73,-87,.56);
// Sweep a little wider around the west pavilion parapet on the lakeside walk.
const lakeWalk=shorePath.map(([x,z])=>[x< -38&&z< -77&&z> -84?Math.max(-38.28,x):x,z]);
for(let i=0;i<6;i++)walker(86+i,lakeWalk,39*i+5.4,1.12,1,'lake',.14*i);
for(const b of sites)walker(92+sites.indexOf(b),b.kind==='gym'?[[b.x,-84],[b.x,-54]]:[pointAt(b,-19,-1.68),pointAt(b,19,-1.68)],(sites.indexOf(b)*13.5)%52,1.15,2,'hall');
stream(112,10,'meal',-86.5,-92,-86.5,-142);
stream(122,8,'meal',-99,-92,-46,-92);
stream(130,8,'dorm',-99,-180,-99,-106);
stream(138,6,'dorm',-33,-192,-33,-143);
stream(144,6,'dorm',-132,-179,-33,-179);
// Follow the white arch only as far as the building entrance.
for(let j=0;j<3;j++){
 const d=(j-1)*.36;
 walker(150+j,[[67.65,-47.68+d],[79+d,-47.68+d],[79+d,-57.92+d],[80.35,-57.92+d],[79+d,-57.92+d],[79+d,-47.68+d]],3+j*14.8,1.17+j*.05,1,'class',j*.35)
}
stream(153,6,'lake',-58,-66,54,-66,.66,1.04);
stream(159,6,'dorm',-103,-143.57,39,-143.57,.67);
if(typeof perimeter!=='undefined')for(let j=0;j<12;j++)walker(165+j,perimeter.path,36.21+j*104.4,j%3?2.96:1.32,1,'run',(j%4)/4);
stream(177,8,'meal',-106.6,-110,-86.5,-110,.59,1.13);
stream(185,8,'meal',-85,-117,-68,-117,.59,1.13);
stream(193,6,'dorm',-66,-193,-66,-144);
stream(199,6,'dorm',-165,-180,-165,-93);
stream(205,6,'gym',byId.gym.x-12,-47.35,-145,-47.35,.56);
stream(211,8,'gym',-144,-91,-144,47);
stream(219,8,'gym',-143,-16.2,-73,-16.2);
stream(227,6,'lake',-46.4,-92,-46.4,-65,.57,1.08);
// Conversations at the edge of a path. People look towards one another.
function waitTogether(first,zone,x,z,angle,third=false){
 for(let k=0;k<(third?3:2);k++){
  const a=angle+(third?k*2*Math.PI/3:k*Math.PI),r=third?.59:.48;
  const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
  walker(first+k,[[u,v],[u+.03,v]],0,.01,3,zone,.26,a+Math.PI)
 }
}
waitTogether(233,'plaza',-7.4,11.2,.09,true);
waitTogether(236,'plaza',8.7,-10,.45);
waitTogether(238,'class',-43,24.2,.86,true);
waitTogether(241,'class',42,24.5,1.13);
waitTogether(243,'meal',-96,-112.1,.97,true);
waitTogether(246,'meal',-80.1,-115.4,.31);
waitTogether(248,'dorm',-134.4,-181.35,1.3);
waitTogether(250,'dorm',-64,-187.4,.29);
waitTogether(252,'dorm',-30.2,-196.7,.95);
waitTogether(254,'gym',byId.gym.x+6,-49.35,1.03,true);
waitTogether(257,'lake',-15,-64.3,1.5);
waitTogether(259,'lake',46,-67.1,.27);
// The postcard classmates wait where their story says they would be. The
// player meets them on foot, the way they meet in the diary. Every post sits
// inside a spot the walking guide already treats as reached, so the guide can
// always walk the player to them.
stationWalker(300,'林溪',44.6,-68.4,'lake');
stationWalker(301,'周遥',0,-33,'class');
stationWalker(302,'许棠',45.8,-82.4,'lake');
stationWalker(303,'陆扬',-97.5,12.2,'gym');
// Keep the lake-bound students on the ground as the player climbs above them.
for(const side of [-1,1])for(let i=0;i<2;i++){
 const lane=side*(10.92+.085*i),cross=-53.17-side*.81,under=side*.53;
 const path=[[lane,-40.17],[lane,cross],[under,cross],[under,-65.34],[under,cross],[lane,cross]];
 const p=walkers.length;
 walker(p,path,i?49.84+side*3.7:17.86-side*4.12,1.15+i*.086,1,'lake',i?.448:.19);
 walkers[p].groundHall=true
}
let gameSec=0;
const crowdRhythm={
 // Arrival, class, break, meal, nap, dismissal, lights out.
 plaza:[1,.11,.91,.43,.08,.56,0],
 class:[.98,.09,1,.73,.06,.7,0],
 meal:[.47,.08,.43,1,.09,.21,0],
 dorm:[.82,.06,.35,.81,.12,1,.08],
 gym:[.55,.09,1,.47,.12,.2,0],
 lake:[.72,.13,1,.73,.18,.35,0],
 run:[.78,.12,1,.59,.16,.46,0],
 hall:[1,.34,1,.76,.18,.68,0]
};
function crowdPeriod(){
 const it=now(),kind=byId[it.place]?.kind,doing=it.a<=time;
 if(time>=1350||time<340)return 6;
 if(doing&&kind==='food')return 3;
 if(doing&&['school','lab','lib'].includes(kind)&&!isRecess(it))return 1;
 if(time>=1320)return 5;
 if(doing&&kind==='dorm'&&time>=715&&time<850)return 4;
 if(time<450)return 0;
 return 2
}
const crowdNearby=[],crowdShown=[],crowdView=new T.Vector3();
function people(dt){
 const period=crowdPeriod(),compact=!graphic||typeof phoneInput!=='undefined'&&phoneInput;
 const aerial=typeof air!=='undefined'&&air;
 const limit=compact?19:32,range=compact?38:53,canChat=!activeB||localZ(activeB,P.z)>=-3.2||activeB===byId.office&&P.y<.1&&abs(P.x)<17.65;
 const px=aerial?.x??P.x,pz=aerial?.z??P.z,dir=cam.getWorldDirection(crowdView);
 nearPerson=null;let nearest=2.8,nearestPost=null,postDist=4.4;
 const partner=typeof mealInvites!=='undefined'?mealInvites.companion?.()?.name:null;
 shownFriends.clear();
 if(activeB?.kind==='school')classmates.tick(period,partner,shownFriends);
 crowdNearby.length=crowdShown.length=0;
 for(const w of walkers){
  const {segs,d,zone}=w;
  w.keep=false;
  if(w.station){
   if(w.routine)w.routine(dt);
   // A story classmate watches the player come closer.
   w.pace=0;w.x=w.station.x;w.z=w.station.z;
   w.segmentAngle=w.station.walking?w.station.angle:Math.atan2(P.x-w.x,P.z-w.z)
  }else{
   w.pace=w.face===null?w.speed*(period===0||period===5?1.08:period===3&&zone==='meal'?1.15:1):0;
   w.offset=(w.offset+dt*w.pace/METRE+d)%d;
   w.phase+=dt*w.pace*5.03;
   if(w.i===254||w.name===partner)continue; // Keep IDs for contacts without duplicating a special character.
   if(w.rank>=crowdRhythm[zone][period]||w.mode===2&&(period===1||period===4)&&w.building!==activeB)continue;
   let s=segs[w.segment||0];
   if(w.offset>=s.end||w.offset<s.end-s.len){
    w.segment=segs.findIndex(k=>k.end>w.offset);s=segs[w.segment]||segs[0]
   }
   const t=1-(s.end-w.offset)/s.len;
   w.x=s.x+t*s.dx;w.z=s.z+t*s.dz;w.segmentAngle=w.face??s.angle
  }
  const dx=w.x-px,dz=w.z-pz,d2=dx*dx+dz*dz;
  if(d2>range*range||!aerial&&d2>85&&dx*dir.x+dz*dir.z<-.1*Math.sqrt(d2))continue;
  w.y=w.station?0:w.building&&w.building===activeB&&inside(activeB)?(activeF-1)*H:0;
  w.distance=Math.sqrt(d2);
  w.priority=w.distance+(abs(P.y-w.y)>1.8?6:0)-(w.body?2.5:0);
  crowdNearby.push(w)
 }
 crowdNearby.sort((a,b)=>a.priority-b.priority);
 for(const w of crowdNearby){
  if(crowdShown.length>=limit&&!w.station)break;
  if(shownFriends.has(w.name))continue;
  if(w.station){
   // A story classmate keeps the spot it was given: no sidestep, no push.
   w.cx=w.station.x;w.cz=w.station.z;w.keep=true;crowdShown.push(w);continue
  }
  // Preserve a small gap to the player and other walkers. Lateral offsets
  // are tested against the static campus and temporary fair separately.
  let x=w.x,z=w.z;
  const y=w.y,theta=w.segmentAngle,nx=cos(theta),nz=-sin(theta);
  const avoidPlayer=abs(P.y-y)<1.3;
  let desired=0;
  function giveWay(ax,az,r){
   const dx=ax-x,dz=az-z;
   if(abs(dx)>r||abs(dz)>r||dx*dx+dz*dz>r*r)return;
   const side=dx*nx+dz*nz;
   const push=(side>.01?-1:1)*(r-abs(side))*(1-Math.sqrt(dx*dx+dz*dz)/r);
   if(abs(push)>abs(desired))desired=push
  }
  if(avoidPlayer)giveWay(P.x,P.z,1.32);
  for(const q of crowdShown)if(abs(q.y-y)<1)giveWay(q.cx,q.cz,.83);
  // Give the story classmates their own space, so a passing student does not
  // walk through the girl the player came to talk to.
  for(const f of stationPosts)giveWay(f.x,f.z,.92);
  let side=desired||w.side*max(0,1-dt*4);
  if(abs(side)<.01)side=0;
  function clearPath(u,v){
   if(avoidPlayer&&(P.x-u)**2+(P.z-v)**2<.45**2)return false;
   for(const q of crowdShown)if(abs(q.y-y)<1&&(q.cx-u)**2+(q.cz-v)**2<.392**2)return false;
   if(typeof fair!=='undefined'&&fair.wall(u,v))return false;
   if(u===x&&v===z)return true;
   if(w.groundHall&&v<=-49.05&&v>=-63.02)return historyWalk(u,v,0)===0;
   if(w.building)return abs(localZ(w.building,v,u)+1.68)<1.2&&w.building.kind!=='gym';
   return !libraryBarrier(u,v,y)&&!around(u,v,.24)&&perimeter.inBounds(u,v,.38)&&!wet(u,v)&&!hit(outsideBlocks,u,v,.27)&&
    (mealHalls.walk(u,v,0)??0)===0&&arena.walk(u,v,0)===null
  }
  if(!clearPath(x+side*nx,z+side*nz)){
   const other=side>=0?-.62:.62;
   if(clearPath(x+other*nx,z+other*nz))side=other;
   else if(clearPath(x,z))side=0;
   else continue
  }
  w.side=side;x+=nx*side;z+=nz*side;
  if(friendPool.has(w.name))shownFriends.add(w.name);
  w.cx=x;w.cz=z;w.keep=true;crowdShown.push(w)
 }
 for(const w of walkers){
  if(w.keep||!w.body)continue;
  scene.remove(w.mesh);w.mesh.remove(w.body);w.mesh.visible=false;
  rigPool(w).push(w.body);w.body=null;w.angle=null;w.side=0
 }
 for(const w of crowdShown){
  const {mesh,cx:x,cz:z,y}=w;
  if(!w.body){
   w.body=studentRig(w);mesh.add(w.body);scene.add(mesh);mesh.visible=true;
   w.angle=w.segmentAngle;w.nextPose=0
  }
  const r=w.segmentAngle;
  w.angle+=Math.atan2(sin(r-w.angle),cos(r-w.angle))*min(1,dt*9);
  mesh.position.set(x,y+(y<.25?archLift(x,z):0),z);
  mesh.rotation.y=w.angle+(w.mode===3?.14*sin(gameSec*1.25+w.i):0);
  const dis=dist(x,z,P.x,P.z);
  if(!aerial&&dis<nearest&&abs(P.y-y)<1.2&&canChat){nearPerson=w;nearest=dis}
  // A classmate who is waiting for the player is worth more than a passer-by
  // who happens to stand a little closer.
  if(!aerial&&w.station&&dis<postDist&&abs(P.y-y)<1.2&&canChat){nearestPost=w;postDist=dis}
  if(gameSec>=w.nextPose){
   w.body.userData.pose(w.phase,w.station?(w.station.walking?1:0):w.mode===3?0:1,gameSec);
   w.nextPose=gameSec+(w.distance<10?0:w.distance<21?.04:.083)
  }
 }
 if(activeB?.kind!=='school')for(let m of indoorPeople){const [x,z]=pointAt(activeB,m.position.x-activeB.x,m.position.z-activeB.z);m.visible=dist(x,z,P.x,P.z)<14;if(m.visible)m.userData.pose(0,0,gameSec)}
 if(nearestPost)nearPerson=nearestPost;
}
function lighting(){
 const dusk=clamp((time-1030)/87,0,1),night=max(clamp((time-1100)/62,0,1),clamp((399-time)/78,0,1)),morning=clamp((421-time)/55,0,1);
 let shade=max(dusk,morning*.55,night);streets.tick(time);
 const mood=(c,a,b,d)=>c.set(a).lerp(col.set(b),shade).lerp(col.set(d),night);
 mood(skies.zen.value,0x3f9add,0x866999,0x102344);
 mood(skies.hor.value,0xd6eff9,0xffbd89,0x415077);mood(skies.cloud.value,0xfffefa,0xf7b19a,0x344867);mood(scene.fog.color,0xc1e3f6,0xffc698,0x253859);
 sun.intensity=2.16-shade*.83-night*1.13;sun.color.set(0xffeed9).lerp(col.set(0xffac74),shade);
 hemi.intensity=1.87-shade*.46-night*(inside(activeB)?.04:.91);hemi.color.set(0xe3f1ff).lerp(col.set(0x8daaff),night);
 skies.clock.value=gameSec;skies.night.value=night;skies.shade.value=shade;flagMotion(gameSec);fountainMotion(gameSec)
}
