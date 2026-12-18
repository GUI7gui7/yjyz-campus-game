// A school day is anchored to the active timetable. Only completed activities count.
const logBook=getItem('dailyLog',{}),athletics=getItem('athletics',{});
function stages(){
 const list=week[day],student=yearProfile(),missions=[];
 if(edited){
  for(const item of list){
    const b=byId[item.place],d=destination(b,item),loc=item.place;
    let type=['court','track','smalltrack','gym','pool'].includes(loc)?'sport':['school','lab','lib'].includes(b.kind)?'lesson':b.kind==='food'?'meal':b.kind==='dorm'?'rest':['lake','chunhui','swan','zhuangyuan'].includes(loc)?'visit':'arrive';
    const title=item.name;
    if(loc==='lib'&&(d.level===3||d.level===2&&d.room===1))type='lesson';
    const prompt=loc==='swan'?'看天鹅喷泉，或到南岸喂饱五只鸭子。':{sport:'完成一次运动挑战。',meal:'刷卡选一份餐点。',rest:'回寝室休息。',lesson:'完成课程互动或自习。',visit:'在指定地点互动打卡。',arrive:'到达后在任务面板确认打卡。'}[type];
    missions.push({item,title,type,place:loc,...d,prompt})
  }
  return missions
 }
 const pick=(type,title,prompt,find,fallback)=>{
   const it=list.find(find),b=byId[it?it.place:fallback],d=it?destination(b,it):{room:2,level:3};
   missions.push({type,title,prompt,item:it,place:b.id,...d})
 };
 pick('lesson','第一声铃','到教室，跟老师完成课堂练习。',it=>['school','lab'].includes(byId[it.place]?.kind),student.school);
 pick('meal','饭堂见','选一份餐点，刷校园卡用餐。',it=>byId[it.place]?.kind==='food'&&it.a>=600&&it.a<950,'food');
 pick('rest','午间小憩','回到寝室，选择小睡 30 分钟。',it=>byId[it.place]?.kind==='dorm'&&it.a<1000,student.dorm);
 missions.sort((a,b)=>(a.item?.a??({lesson:420,meal:675,rest:750})[a.type])-(b.item?.a??({lesson:420,meal:675,rest:750})[b.type]));
 const exercise=list.find(v=>['pool','court','track','gym','smalltrack'].includes(v.place)&&v.a>=780);
 const checkpoints=['lake','chunhui','zhuangyuan','swan','lake'];
 const finish=checkpoints[day];
 missions.push({type:'sport',title:'课后的约定',prompt:'完成一场投篮、排球接发、短跑或自由泳。',place:exercise?.place||'court',item:exercise},
 {type:'visit',title:'写下今天',prompt:finish==='zhuangyuan'?'走到⑦实验楼东和高三楼之间，在白拱下记下一天。':finish==='swan'?'看天鹅喷泉，或到南岸喂饱五只鸭子。':'走进'+byId[finish].name+'，在亭中小憩。',place:finish});
 const late=list.find(v=>v.a>=1080&&v.name.includes('自习')&&byId[v.place]?.kind==='school');
 if(late)missions.push({type:'lesson',title:'最后一页',item:late,place:late.place,...destination(byId[late.place],late),prompt:'选基础题或圆锥曲线挑战，交卷后完成自习。'});
 return missions
}
function chapter(){
 // Preserve the original diary key for linked lessons, even after moving to a new room.
 const seq=stages(),base=schoolYears[schoolYear-1];
 const id=[schoolYear,day,...seq.map(q=>{
  const address=q.item?.followHome?[base.school,base.level,base.room]:[q.place,q.level,q.room];
  return [...address,q.item?.a,q.item?.b,q.title].join('-')
 })].join('.');
 const n=Math.min(logBook[id]||0,seq.length);
 return {seq,id,n,q:seq[n]}
}
function awardStage(event){
 if(!event)return '';
 const {seq,id,n,q}=chapter();
 if(!q||event!==q.type)return '';
 if(q.item&&(edited||q.type==='lesson')&&now()!==q.item)return '';
 if(edited&&event==='sport'&&({pool:'swim',court:'basket',track:'run',smalltrack:'run',gym:'basket'})[q.place]!==arguments[1])return '';
 if(event==='arrive'){
    if(q.level?(q.place!==activeB?.id||q.level!==activeF||q.room!==roomAt(activeB)):dist(P.x,P.z,byId[q.place].x,byId[q.place].z)>7)return ''
 }else if(event==='visit'){
   if(arguments[1]==='ducks'){
    if(q.place!=='swan'||!duckPond.near()||!duckPond.complete())return ''
   }else if(q.place==='zhuangyuan'?!onZhuangyuan(P.x,P.z,P.y):dist(P.x,P.z,byId[q.place].x,byId[q.place].z)>(q.place==='swan'?10:4.1))return '';
 }else if(event!=='sport'){
   if(q.place!==activeB?.id||q.level!==activeF||q.room!==roomAt(activeB))return ''
 }
 logBook[id]=n+1;putItem('dailyLog',logBook);updateQuestBtn();
 if(n+1===seq.length){progress.social+=2;progress.health+=2;return '日记已完成 · 交友和活力各 +2'}
 return '已完成「'+q.title+'」 · 下一站 '+byId[seq[n+1].place].name
}
function updateQuestBtn(){
 if(!$('journalBtn'))return;
 const {n,seq}=chapter();$('jCount').textContent=n+'/'+seq.length;
 $('journalBtn').title='主线任务与运动 (J) · '+n+'/'+seq.length
}
function questFeed(){
 const {q}=chapter();
 if(q?.place!=='swan'||q.type!=='visit')return;
 if(q.item)time=q.item.a;
 manual=null;duckPond.start()
}
function questGo(){
 const {q}=chapter();
 if(!q)return;
 if(q.item){time=q.item.a;manual=null}
 if(q.type==='sport'){if(edited)playSport(({track:'run',court:'basket',pool:'swim',gym:'basket',smalltrack:'run'})[q.place]);else exercise();return}
 go(q.place,q.level||0,q.room||0);toast(q.prompt)
}
function confirmVisit(){
 const r=awardStage('arrive');if(!r){$('sub').textContent='到达本项任务的指定位置后即可打卡。';return}
 save();journal();$('sub').textContent=r
}
function journal(){
 const {seq,n,q}=chapter();
 const invite=currentInvite();
 let h=idCard()+youth.link()+classLink()+'<div class="storyShortcuts"><button onclick="term.home()"><b>学期主线　›</b><small>'+term.title()+'</small></button><button onclick="editMenu(day)"><b>自由排课　›</b><small>'+daynames[day]+' · 自选科目和时间</small></button><button onclick="openBonds()"><b>同窗来信　›</b><small>'+esc(bondProgress())+'</small></button><button onclick="openAlbum()"><b>校园摄影　›</b><small>'+albumProgress()+'</small></button></div><div class="row wrap line" style="margin:8px 0 14px">'+btn(invite?invite.name+' · '+invite.title:'同学邀请','invitations()','go')+btn('校园活动','openEvents()','go')+btn('运动场','exercise()')+btn(homeworkTitle(),'homeworkMenu()',homeworkTitle().includes('老师')?'go':'btn')+btn('围栏外卖','openTakeout()')+(schoolYear===3?btn('高考倒计时','seniorBoard.config()'):'')+btn('调整时间','clockMenu()')+festival.link()+'</div><div class="row between wrap"><b>'+yearProfile().name+' · '+daynames[day]+'　'+n+' / '+seq.length+'</b>'+btn('切换年级与时间','scheduleMenu()')+'</div>';
 h+='<div class="routebar"><i style="width:'+n*100/seq.length+'%"></i></div>';
 if(!q)h+='<div class="card"><h3>这一天，写进了校园日记</h3><p>获得一枚日记印章。已收集 '+Object.entries(logBook).filter(([k,v])=>k.split(".").length-2===v).length+' 枚。下个上学日会有不同的校园终点。</p>'+btn('下一上学日','bedtime.open()','go')+'</div>';
 seq.forEach((e,i)=>{
  const on=i===n;
  h+='<div class="jrow '+(on?'jactive':i<n?'jdone':'')+'"><span>'+(i<n?'✓':i+1)+'</span><div><b>'+esc(e.title)+'</b>　<small>'+(e.item?fmt(e.item.a)+' · ':'')+(e.type==='sport'&&!edited?'任选运动':byId[e.place].name+(e.level?' '+e.level+'0'+e.room:''))+'</small>';
  if(on)h+='<p>'+e.prompt+'</p><div class="row wrap">'+btn(e.type==='sport'?'选择运动':e.item?'按课表时间前往':'直接前往','questGo()','go')+btn('查看地图',"mapMenu('"+e.place+"')")+(e.type==='arrive'?btn('确认打卡','confirmVisit()'):'')+'</div>';
  h+='</div></div>'
 });
 h+='<div class="row between wrap line"><small>按顺序完成互动可获得印章。</small>'+btn('运动场 · 自由练习','exercise()')+'</div>';
 if(getItem('goldenHour',false))h+='<div class="card" style="background:linear-gradient(110deg,#fff0d8,#ffdcd8 64%,#e3d8ed);color:#683c44"><b>收藏 · 那天的晚霞</b><p>放学时抬头，天空正好变成了橘子汽水的颜色。</p></div>';
 modal('journal','校园日记','每日任务跟随课表更新，可直接跳到对应时间和地点。',h)
}
$('journalBtn').onclick=journal;
addEventListener('campus-schedule-change',updateQuestBtn);
updateQuestBtn();
function westBasket(){
 return westPitches.find(q=>abs(P.x-q.x)<6.5&&abs(P.z-q.z)<10.97&&P.y<.25)||null
}
function toPitch(number){
 const q=westPitches.find(v=>v.number===number);
 if(!q)return;
 go(q.id);P.x=q.x;P.z=q.z;updateLayer();move(0);activity();toast('西区 · '+q.number+' 号水泥篮球场')
}
function exercise(){
 const options=[['basket','五球投篮','篮球场','在绿色区域出手，连投五球。'],['run','100 米短跑','大田径场','交替踏步，加速冲线。'],['swim','25 米自由泳','游泳池','蓄力、划水，掌握节奏。'],['volley','五球接发','西侧排球场','看落点提示，左右移动接球。']];
 const h=options.map(([sport,title,place,detail],i)=>'<div class="sportbox"><div><b>'+title+'</b>　<small>'+place+'</small><p>'+detail+'</p><small>'+(athletics[sport]?'上次 · '+esc(athletics[sport]):'尚未挑战')+'</small></div>'+btn('开始'+['投篮','短跑','游泳','接球'][i],"playSport('"+sport+"')",'go')+'</div>').join('');
 modal('sport','校园运动场','选择项目后自动前往场地。完成一场，游戏时间推进 15 分钟。',h+'<div class="line">'+btn('主线任务','journal()')+'</div>')
}
function playSport(mode){
 if(mode==='volley'){go('volley');initSound();return volley.play()}
 const site=mode==='basket'&&westBasket();if(!site)go(({run:'track',swim:'pool',basket:'court'})[mode]);initSound();
 if(mode==='basket')basketball();else startRace(mode)
}
function finishSport(mode,score){
 const titles={basket:'五球投篮',run:'100 米短跑',swim:'25 米自由泳'};
 athletics[mode]=String(score);putItem('athletics',athletics);
 const earned=[awardStage('sport',mode),typeof settleInvite==='function'?settleInvite(mode):'',bondEvent(mode),eventScore(mode,score),youth.note(mode,score)].filter(Boolean).join('　');progress.health+=3;save();closeMenu();advance(15,false);tone(524,.21,0,.04);tone(784,.21,.13,.04);
 modal('podium','挑战完成','活力 +3　·　游戏时间 +15 分钟','<div class="card"><h3>'+titles[mode]+'</h3><p>'+esc(String(score))+'</p><strong>'+earned+'</strong></div><div class="row wrap">'+btn('再来一场',"playSport('"+mode+"')",'go')+btn('换个项目','exercise()')+btn('运动会','schoolFair.enter(1)')+btn('主线任务','journal()')+btn('返回校园','closeMenu()')+'</div>')
}
// Free throws use the actual court, board and rim in the campus scene.
function basketball(){
 if(menu)closeMenu();
 if(document.pointerLockElement)document.exitPointerLock();
 if(guideTeacher)guideTeacher.visible=false;if(heroModel)heroModel.visible=false;
 resetMotion();menu='basket';$('hud').hidden=true;
 const ui=document.createElement('div');ui.id='shots';
 ui.innerHTML='<div id="throwInfo"><b>五球投篮</b>　<span id="ballNo">第 1 球</span>　<span id="goals">进球 0</span></div><button id="bbExit">退出</button><div id="throwFoot"><b id="feedback">指针进绿区时投篮</b><div id="aim"><i></i><em></em></div><button id="shoot">投篮　<span>空格 / 点击</span></button></div>';
 document.body.appendChild(ui);
 if(westBasket())$('throwInfo').querySelector('b').textContent=westBasket().number+' 号场 · 投篮';
 const view=new T.PerspectiveCamera(58,playView.w/playView.h,.045,740);
 const map=texture(512,256,(c,w,h)=>{
  c.fillStyle='#e87825';c.fillRect(0,0,w,h);
  c.fillStyle='#7a2c1d77';for(let v=0;v<h;v+=4)for(let u=0;u<w;u+=4)c.fillRect(u+(v%8?2:0),v,1.5,1.5);
  c.strokeStyle='#332529';c.lineWidth=5;
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo(i*128,256);c.stroke()}
  for(let j of [-1,0,1]){c.beginPath();for(let i=0;i<=512;i++)c.lineTo(i,128+j*(47-26*cos(i/512*4*PI)));c.stroke()}
 });
 const geo=new T.SphereGeometry(.122,32,20),mat=new T.MeshStandardMaterial({map,roughness:.71});
 const orb=new T.Mesh(geo,mat);orb.frustumCulled=false;scene.add(orb);
 const localCourt=westBasket(),origin=localCourt?.x??131,hoopZ=localCourt?localCourt.z-localCourt.rim:-10.74,rimY=localCourt?3.096:3.05,startZ=hoopZ+4.9,h0=1.82,gravity=9.81,arcTime=1.05;
 const cursor=$('aim').querySelector('em'),range=$('aim').querySelector('i'),note=$('feedback');
 let attempts=0,points=0,released=0,startedAt=performance.now(),aim=0,target=.5,off=0,done=false,hit=false;
 const spread=.132;
 function prepare(){
  target=[.5,.42,.62,.54,.39][attempts];
  startedAt=performance.now();released=0;done=false;hit=false;
  range.style.left=(target-spread)*100+'%';range.style.width=spread*200+'%';
  note.textContent='指针进绿区时投篮';$('ballNo').textContent='第 '+(attempts+1)+' 球';$('shoot').disabled=false
 }
 function shoot(){
  if(menu!=='basket'||released)return;
  released=performance.now();off=(aim-target)*.102/spread;hit=abs(off)<=.102;
  $('shoot').disabled=true;note.textContent='';tone(216,.117,0,.02)
 }
 function key(e){if(e.code==='Space'){e.preventDefault();if(!e.repeat)shoot()}}
 addEventListener('keydown',key);
 $('shoot').onclick=shoot;$('bbExit').onclick=closeMenu;
 const oldVisible=walkers.map(w=>w.mesh.visible);
 walkers.forEach(w=>w.mesh.visible=false);
 window.stopShots=()=>{
   window.stopShots=null;removeEventListener('keydown',key);ui.remove();scene.remove(orb);geo.dispose();mat.dispose();map.dispose();
   walkers.forEach((w,i)=>w.mesh.visible=oldVisible[i]);$('hud').hidden=false;
   sky.position.copy(cam.position);renderer.shadowMap.needsUpdate=true
 };
 function frame(t){
  if(menu!=='basket'||!ui.isConnected)return;
  view.aspect=playView.w/playView.h;
  view.fov=view.aspect>1.8?59:66;view.updateProjectionMatrix();view.position.set(origin,1.575,startZ+1.27);view.lookAt(origin,2.588,hoopZ);
  sky.position.copy(view.position);
  if(!released){
   const phase=(t-startedAt)*(.00058+attempts*.000032);
   aim=.5-.5*cos(phase*2*PI);cursor.style.left=aim*100+'%';
   orb.position.set(origin+.19,1.545+.025*cos(t*.005),startZ);orb.rotation.set(.12,.133,-.2)
  }else{
   const age=max(0,(t-released)/1000),p=min(1,age/arcTime),fall=max(0,age-arcTime);
   const vz=(hoopZ-startZ)/arcTime,vy=(rimY-h0)/arcTime+gravity*arcTime*.5;
   const travel=min(age,arcTime);
   orb.position.set(origin+.19*(1-p)+p*off,h0+vy*travel-.5*gravity*travel*travel,startZ+vz*travel);
   orb.rotation.set(7.33*age,.13,-.2);
   if(age>=arcTime){
    if(!done){
     done=true;
     if(hit){points++;note.textContent='空心入网！';tone(784,.17,0,.043);tone(1046,.23,.1,.048)}
     else{note.textContent=off>0?'偏右了 · 下次早点出手':'偏左了 · 再来一次';tone(148,.13,0,.05)}
     $('goals').textContent='进球 '+points
    }
    const rim=!hit&&abs(off)<.37;
    orb.position.z=hoopZ+fall*(hit?.22:rim?1.87:1.01);
    orb.position.x+=fall*(hit?0:Math.sign(off)*1.48);
    const speed=rim?2.09:-3.62,bounceAt=(speed+Math.sqrt(speed*speed+2*gravity*(rimY-.184)))/gravity;
    orb.position.y=fall<=bounceAt?rimY+speed*fall-gravity*fall*fall/2:.184+3.49*(fall-bounceAt)-gravity*(fall-bounceAt)**2/2;
    if(fall>.775){
      if(++attempts===5){
       const record=max(getItem('baskets',0),points);putItem('baskets',record);
       finishSport('basket',points+' / 5 球 · '+points*2+' 分 · 最佳 '+record+' 球');return
      }
      prepare()
    }
   }
  }
  drawCampus(view);requestAnimationFrame(frame)
 }
 prepare();requestAnimationFrame(frame)
}
