function buySnack(street){
 const cart=street&&nearbyCart(P.x,P.z,P.y);
 if(street&&!cart)return;
 const choices=street?[[cart.name,cart.price]]:[['矿泉水',2],['运动饮料',4],['牛奶面包',5]];
 const items=choices.map(([name,cost])=>btn(name+'　¥'+cost,"result('买到了"+name+"。',"+(street?15:4)+",0,2,0,"+cost+",'"+(street?'meal':'snack')+"')")).join('');
 modal('snack',street?'三饭 · 栏杆外的'+cart.name+'摊':'体育馆 · 小卖部','校园卡余额 ¥'+progress.card+'　·　游戏内消费','<div class="choices">'+items+'</div>')
}
function meal(){
 let html='<div class="choices">'+[['白粥配鸡蛋',4],['番茄炒蛋饭',7],['鸡腿时蔬饭',10]].map(([v,c])=>btn(v+'　¥'+c,"result('用餐结束。',20,0,2,0,"+c+",'meal')")).join('')+btn('模拟充值 ¥50',"result('校园卡已充值。',0,0,0,0,-50)")+'</div>';
 modal('meal','饭堂点餐','校园卡余额 ¥'+progress.card+'　·　游戏内用餐 20 分钟',html+'<div class="line">'+btn('同学纸条 · 围栏边的外卖','openTakeout()')+'</div>')
}
function sleepMenu(){
 modal('sleep','寝室休息','把书包放好，室友正在整理床铺。','<div class="choices">'+dormLife.link()+btn('小睡 30 分钟',"result('睡醒了。',30,0,3,0,0,'rest')")+btn('休息到下个上课时段','nap()')+bedtime.options()+'</div>')
}
function nap(){let t=week[day].find(v=>v.a>time&&['school','lab','lib'].includes(byId[v.place]?.kind));if(t)result('准备去上课。',max(1,t.a-time-5),0,3,0,0,'rest');else bedtime.open()}
function tomorrow(){if(menu==='sleep'&&activeB?.kind==='dorm'&&roomAt(activeB)){awardStage('rest');settleInvite('rest');bondEvent('rest');save()}let d=(day+1)%5,late=seniorBoard.next();time=week[d][0].a;day=d;manual=null;youth.note("dawn");result(late||'早安，今天是'+daynames[day]+'。',0,0,5);if(late)homeworkMenu()}
function scenic(){result('在湖畔看了一会儿小鸭。',10,0,1)}
function activity(){
 const b=activeB,insideB=inside(b),n=roomAt(b),u=b?localX(b,P.x):0,v=b?localZ(b,P.z):0;
 let location='升旗广场',label='',fn=null;
 if(abs(P.x)<12.86&&abs(P.z+61.25)<1.67&&P.y<=H+.02){
  const below=abs(P.x)<1.95&&P.y<.09;
  location='中间楼 · '+(below?'北面通道':abs(P.x)<=2.61?'北梯平台':P.x>0?'北梯东段':'北梯西段');
  label=below?'查看架空层':'查看南北楼梯';fn=()=>floorMenu('office')
 }else if(b===byId.office&&insideB&&abs(u)<17.9&&(activeF===1||activeF===2&&abs(u)<1.5)){
  location=activeF===1?'中间楼 · 一楼架空层':'中间楼 · 二楼通道';
  label=activeF===1?'查看架空层':'查看校史展与楼梯';fn=()=>floorMenu('office')
 }else if(insideB&&b?.kind==='gym'){
  location='体育馆 · '+(n?roomName(b,activeF,n):activeF+' 楼');
  label=n?'参加运动':'查看场馆楼层';fn=n?exercise:()=>floorMenu(b.id)
 }else if(!insideB&&residences.onDeck()){
  location='A栋 · '+(localZ(byId.d3,P.z)>39.1?'门顶平台':'二楼连廊');
  label='查看寝室';fn=()=>dormWardens.rooms('d3')
 }else if(!insideB&&inGallery(P.x,P.z,Math.round(P.y/H)+1)){
  location='教学连廊 · '+(Math.round(P.y/H)+1)+' 楼';
  label='查看连廊方向';fn=galleryHelp
 }else if(insideB&&n){
  location=(isBrotherClass(b,activeF,n)?'高三（10）班':isHomeRoom(b,activeF,n)?formName(yearProfile(),true):b.name)+' · '+activeF+'0'+n;
  [label,fn]=({school:['坐下听课',()=>listening.sit()],dorm:['宿舍日常和休息',sleepMenu],food:['刷卡用餐',meal],lab:['做随堂练习',classMenu],lib:[activeF===3?'听讲座':'在图书馆自习',activeF===3?()=>result('做了一页讲座笔记。',30,2,0,0,0,'lesson'):classMenu],gym:['参加运动',exercise],office:activeF===2?['参观校史展',()=>result('从阳江学堂读到城南校园，写下了一段校史笔记。',10,2)]:['向老师请教',()=>result('弄懂了一道难题。',10,2)],admin:['校园卡模拟充值',()=>result('校园卡已充值 50 元。',0,0,0,0,-50)],flat:['参观样板间',()=>result('参观了公寓样板间。',5)]})[b.kind]
  if(b.kind==='lib'&&activeF===2&&n===1){label='看学生美术作品展';fn=()=>result('看完展览，在日记里画下了最喜欢的风景。',15,1,1,0,0,'lesson')}
  if(b.kind==='dorm'){
   const handed=n%2?-1:1,side=handed*(u-roomXs(b,activeF)[n-1]),depth=v+7.9;
   if(depth< -1.39){
    location+=' · 阳台';
    if(side< -.92){
     label=depth< -2.91?'蹲厕间 · 冲凉':'淋浴间 · 冲凉';
     fn=()=>result('冲完凉，换上干净的衣服。',10,0,1)
    }else if(side>.54){label='洗漱';fn=()=>result('洗了把脸，精神好了一些。',5,0,1)}
    else {label='查看阳台';fn=()=>modal('balcony','生活阳台','房间布局随门牌左右镜像。','<div class="card">'+(handed===1?'右':'左')+'侧是洗漱台和上下两层开放柜。另一侧有独立淋浴间，靠外的隔间内有蹲厕和花洒。</div>'+btn('继续走动','closeMenu()','go'))}
   }else if(abs(side)>.42&&abs(depth-1.49)<.78){label='整理四格柜';fn=()=>result('叠好衣服，放回柜子。',4)}
  }
 }else if(b&&((abs(abs(u)-19.5)<1.58&&v<1.5&&v> -12.4)||(abs(u)<2.8&&v<3.9&&v>-3.03&&!(openSchool(b)&&activeF===1)))){
  let stair=v< -3.38;location=b.name+' · '+activeF+' 楼';
  label=stair?(v< -9.32?'转身走另一侧楼梯':'楼梯间')+' · 选层':b.name+' · 选择楼层';fn=()=>floorMenu(b.id)
 }else if(insideB){
  location=b.name+' · '+activeF+' 楼';const j=roomXs(b,activeF).findIndex(x=>abs(x-u)<1.85);
  if(openSchool(b)&&activeF===1&&abs(u)<9){
   location=b.name+' · 一楼架空层';label='查看架空层';fn=()=>floorMenu(b.id)
  }else if(j!=-1){
   // Standing at a dorm door: offer the room itself instead of the floor map,
   // so the entrance never reads as a wall the player cannot get through.
   if((b.kind==='dorm'||b.kind==='flat')&&v> -3.1&&v< -.2){
    location=b.name+' · '+roomName(b,activeF,j+1)+'门口';
    label='进入 '+roomName(b,activeF,j+1);fn=()=>go(b.id,activeF,j+1)
   }else{label='楼层导览 · '+roomName(b,activeF,j+1);fn=()=>floorMenu(b.id)}
  }
  else{label='查看本层房间';fn=()=>floorMenu(b.id)}
 }else{
  const lake=coast.some(q=>dist(P.x,P.z,q.x,q.z)<6)?1:3;
  const vista=['zhuangyuan','lake','chunhui','swan'].map(id=>byId[id]).find(q=>q.id==='zhuangyuan'?onZhuangyuan(P.x,P.z,P.y):q.id==='swan'?dist(P.x,P.z,40.7,-72.8)<8.72:dist(P.x,P.z,q.x,q.z)<4.07);
  if(vista){location=vista.name;mark(vista.id);label=vista.id==='zhuangyuan'?'漫步状元廊':vista.id==='swan'?'看天鹅喷泉':'在亭里小憩';fn=()=>result(vista.id==='zhuangyuan'?'从⑦楼走到高三楼，白拱下掠过一阵风。':vista.id==='swan'?'水花落下，天鹅的倒影晃了晃。':'在'+vista.name+'吹了会儿风。',5,0,1,0,0,'visit')}
  else if(dist(P.x,P.z,torchBase.x,torchBase.z)<9.25){location='行政楼前 · 火炬手雕像';mark('torch')}
  else if(perimeter.distance(P.x,P.z)<3.88&&!(P.z>67&&abs(P.x)<19)){location='环校路';mark('loop')}
  else if(westBasket()){
   const court=westBasket();location='西区 · '+court.number+' 号水泥篮球场';
   label='五球投篮';fn=()=>playSport('basket');mark(court.id);mark('court')
  }
  else if(abs(P.x+107.75)<31.75&&P.z>=-85&&P.z<62){
   if(P.z< -52)location='西区 · 北篮球场旁';
   else if(P.z< -30&&abs(P.x+107.75)<8.8){location='西区 · 排球场';label='接发球';fn=()=>volley.play();mark('volley')}
   else if(P.z>47.4){location='有棚停车场';mark('shelter')}
   else location=P.z>3?'西区 · 场边':'西区 · 水泥空地'
  }
  else if(b)location=b.name+'附近';else if(dist(P.x,P.z,-5.85,-119)<23.8)location='图书馆';
  else if(duckPond.near()){location='天鹅池 · 南岸';label='喂鸭子';fn=duckPond.start}
  else if(lake<1.28){location='环湖彩道';label='湖边小憩';fn=scenic}
  else if(abs(P.x-byId.gym.x)<19.46&&abs(P.z+75)<9.93){location='体育馆 · 室内球场';label='参加运动';fn=exercise;mark('gym')}
  else if((abs(P.x-FIELD[0])<33&&abs(P.z-14)<54||abs(P.x-93)<19&&abs(P.z-20)<38)){location=P.x>0?'小足球场':'大田径场';label='参加运动';fn=exercise;mark(P.x>0?'smalltrack':'track')}
  else if(abs(P.x-162)<11&&abs(P.z-36.5)<28){location='游泳池';label='参加游泳';fn=()=>startRace('swim');mark('pool')}
  else if(abs(P.x-132)<18&&abs(P.z-16)<32){location='篮球场';label='参加运动';fn=exercise;mark('court')}
  else if(P.z>67&&abs(P.x)<19){location='南门';mark('entry');label='围栏边的外卖';fn=()=>openTakeout()}
  else if(P.z< -95)location='生活区';else if(P.z< -10)location='教学区';else if(abs(P.x)>15)location='校园小路';
  if(P.x>57.5&&P.x<77.5&&abs(P.z+67.3)<4.85){location='高三楼外';label='查看高考倒计时';fn=seniorBoard.config}
  else if(P.x>80.9&&P.x<116&&abs(P.z+67.3)<4.85){location='高三庭院';label='去楼外看大屏';fn=seniorBoard.show}
  if(fair.near()){location='校庆广场';label='参加校园活动';fn=openEvents}
  const friend=nearPerson?campusFriends.sceneOf(nearPerson.name):null;
  if(friend){
   // A classmate standing here outranks the place itself. A person is more
   // interesting than the view she happens to be looking at.
   label=friend.label;fn=friend.act
  }else if(nearPerson&&!vista&&!fn){
   const w=nearPerson,event=encounters.offer(w);
   label=event?.label||'和'+w.name+'同学说话';fn=event?.act||(()=>chat(w))
  }
  if(manual&&atOutdoorGoal(manual)){toast('已到达'+manual.name);manual=null}
 }
 const cart=nearbyCart(P.x,P.z,P.y);
 if(cart){
  location='三饭 · 围墙边';label='买'+cart.name;fn=()=>buySnack(true)
 }else if(P.y<.2&&arena.atShop(P.x,P.z)){
  location='体育馆 · 一楼北门';label='小卖部买东西';fn=()=>buySnack(false)
 }else if(insideB&&b.kind==='food'&&abs(u)<17.65&&v<0){
  location=b.name+' · '+activeF+' 楼用餐区';label='刷卡用餐';fn=meal
 }
 if(!routeStop&&chapterPath.info().i===0&&P.y<.3&&atOutdoorGoal(byId.walk)){
  label='接下校庆邀请';fn=chapterPath.intro
 }
 if(walkGuide.active()&&walkGuide.reached(routeStop)){
  label=routeStop.label;fn=walkGuide.use
 }
 if(bestFriend.near()&&(!walkGuide.reached(routeStop)||routeStop.label==='和大哥聊聊')){label='和大哥聊聊';fn=bestFriend.talk}
 if(nearPerson===comicClub.actor&&comicClub.near()&&!walkGuide.reached(routeStop)){
  label='小满 · '+comicClub.title();fn=comicClub.talk
 }
 const duty=dormWardens.near();
 if(duty&&!walkGuide.reached(routeStop)){
  location=byId[duty].name+' · 值班处';label='和宿管'+dormDuty[duty].name+'说话';fn=()=>dormWardens.talk(duty)
 }
 action=fn;
 if(tip!==label){tip=label;$('action').hidden=!label;$('action').innerHTML='<kbd>E</kbd>'+esc(label)}
 if(location!==placeTitle){placeTitle=location;$('location').innerHTML=icon('pin',16)+location}
}
let nextNotice=0,mailKey='',jobKey='',lastMapDraw=0;
function jobHud(){
 mealInvites.tick();
 const food=mealInvites.summary(),heart=heartStory.summary(),q=chapterPath.info();
 const friend=campusFriends.notice();
 const done=chapterPath.finished(),exam=term.preview(),spot=campusAgenda.current();
 const group=routeStop?walkGuide.group():'';
 const story=group==='校庆主线'||!group&&!done;
 const name=story?walkGuide.objective():routeStop?.pin&&!walkGuide.reached(routeStop)?'跟随金线到达标记':routeStop?.label||exam.title;
 const kind=story?'校庆主线':group||'学期主线';
 const alert=$('examAlert'),featured=$('highlight');
 alert.hidden=!exam.urgent||exam.done||exam.title.includes(spot.title);
 if(!alert.hidden&&alert.textContent!==exam.title)alert.textContent=exam.title;
 featured.hidden=kind===spot.title;
 const mark=(spot.done?'✓ ':'')+spot.title+'　›';
 if(featured.textContent!==mark){
  featured.textContent=mark;
  featured.title=spot.period+' · '+spot.detail+' · 下一场 '+spot.next
 }
 const nextJob=[schoolYear,name,q.count,kind].join('|');
 if(jobKey!==nextJob){
  jobKey=nextJob;
  $('jCount').textContent=story?q.count+'/'+chapterPath.places.length:!group?term.part()+'/3':'';
  $('jobKind').textContent=kind;
  $('jobTitle').textContent=name;
  $('journalBtn').title='任务和全部功能 (Tab) · '+name
 }
 const comic=comicClub.notice();
 const msg=food.alert?food:comic||friend||(heart.alert?heart:null);
 const key=msg?msg.title+'|'+msg.detail:'';
 if(mailKey!==key){
  mailKey=key;
  const ping=$('mailPing');
  ping.hidden=!msg;
  if(msg){
   const isFriend=!!friend&&msg===friend;
   ping.classList.toggle('love',isFriend||msg===heart);
   ping.innerHTML='<i></i><b>'+esc(msg.title)+'</b><span>'+(isFriend?'带你去 ›':'查看 ›')+'</span>';
   ping.title=msg.detail;
   ping.onclick=msg===comic?comicClub.open:isFriend?()=>campusFriends.guide():msg===food?mealInvites.open:heartStory.open
  }
 }
}
function hud(){
 walkGuide.update();
 const t=now(),tstr=fmt(time),period=lessonStatus(),guide=walkGuide.guidance();
 campusTrail.update(guide);
 const title=guide?routeStop.title:period.rest?period.title:t.name;
 const desc=guide?'':period.rest?period.minutes+' 分':fmt(t.a),dis=guide?(guide.here?(phoneInput?'点互动':'按 E'):guide.text):period.rest?period.next?.name||'':navigation().text,key=[desc,title,dis].join('|');
 const arrow=$('courseArrow');arrow.toggleAttribute('hidden',!guide||guide.here);
 if(guide&&!guide.here)arrow.style.transform='rotate('+guide.angle+'rad)';
 $('task').classList.toggle('guiding',!!guide);
 const hint=guide?(period.rest?period.title+' · '+period.minutes+' 分':t.name+' · '+period.minutes+' 分'):'';
 if($('lessonBrief').textContent!==hint)$('lessonBrief').textContent=hint;
 if(capTitle!==key){
  capTitle=key;$('taskHead').textContent=desc;
  $('taskName').textContent=title;$('taskPlace').textContent=dis;
  $('task').title=(guide&&!guide.here?'点箭头或按 G 对准路线 · ':'')+(manual?manual.name:guide?routeStop.title:destText())+' · '+dis
 }
 if(used!==tstr+day+weatherLabel()){showPace();used=tstr+day+weatherLabel();$('hour').textContent=tstr;$('day').textContent=daynames[day];$('skyTag').textContent=weatherLabel();$('sunIcon').innerHTML=icon(time>1110||time<370?'moon':'sun',24)}
 const stamp=performance.now();
 if(stamp>=nextNotice){jobHud();nextNotice=stamp+240}
 if(!lastMapDraw||stamp-lastMapDraw>145){paintMap($('mini'));lastMapDraw=stamp}
 activity()
}
