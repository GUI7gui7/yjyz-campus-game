// Personalised characters are stored with this browser's diary.
const character=getItem('character-v1',{name:'小阳',sex:0,chase:false,teachers:{}});
const uniformColors=['#267976','#526797','#ac5350','#925d98','#405462'];
const teacherStyles=['短发','马尾','齐耳发','束发'],teacherSeeds=[2,1,3,5];
function teacherSubject(){
 const n=now().name;
 return (/晚自习|晚修|早读|班会|晚间自习|夜自习/.test(n)||!n)?'班主任':n
}
const fallbackMentor={name:'陈老师',style:0,tint:0,glasses:true};
function lookupMentor(subject=teacherSubject()){
 return character.teachers['#'+subject]||character.teachers['#班主任']||fallbackMentor
}
function teacherName(){return lookupMentor().name}
function characterBadge(style,tint,glasses,size,isStudent=false){
 const shirt=isStudent?'#2976bc':uniformColors[tint],hair='#332c35';
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100" style="flex-shrink:0;border-radius:50%;background:#d4e8ea" aria-hidden="true">'+
 (style===3?'<circle cx="62" cy="16" r="14" fill="'+hair+'"/>':'')+
 (style===1?'<path d="M65 27Q88 18 84 48T93 75Q61 71 71 42Z" fill="'+hair+'"/>':'')+
 (style===2?'<rect x="20" y="15" width="60" height="59" rx="18" fill="'+hair+'"/>':'')+
 '<path d="M12 102Q14 74 50 74T88 102" fill="'+shirt+'"/><path fill="#fff" d="M36 75L50 83 64 75 57 91 50 85 43 91Z"/><rect x="42" y="62" width="16" height="19" rx="7" fill="#edb092"/>'+
 '<ellipse cx="50" cy="45" rx="26" ry="28" fill="#ffd1a6"/><path fill="'+hair+'" d="M22 50Q14 12 50 10Q85 9 78 49L67 32L51 26L54 33L33 30Z"/>'+
 '<g fill="#352a28"><circle cx="39" cy="46" r="2.65"/><circle cx="61" cy="46" r="2.65"/></g><path d="M44 58Q50 64 56 58" fill="none" stroke="#9e5847" stroke-width="2.5" stroke-linecap="round"/>'+
 (glasses?'<g stroke="#343b4a" stroke-width="2.1" fill="none"><rect x="28" y="39" width="19" height="14" rx="5"/><rect x="53" y="39" width="19" height="14" rx="5"/><path d="M47 44H53"/></g>':'')+'</svg>'
}
function teacherPortrait(size=56){
 const t=lookupMentor();
 if(t!==fallbackMentor&&(t.tint||t.style>1||t.glasses!==!t.style))return characterBadge(t.style,t.tint,t.glasses,size);
 return '<span style="display:block;width:'+size+'px;height:'+size+'px">'+schoolPortrait(t.style?'女教师':'男教师')+'</span>'
}
function idCard(){
 return '<button onclick="characterMenu()" class="pupilCard">'+characterBadge(character.sex?1:0,0,false,44,true)+'<span><b>'+esc(character.name)+'</b><small style="display:block;margin-top:3px">'+yearProfile().name+' · '+(character.sex?'女生':'男生')+'　编辑角色与老师 ›</small></span></button>'
}
function characterMenu(subject='班主任'){
 const opts=[...new Set(['班主任','数学','语文','英语',...week.flat().filter(v=>['school','lab','lib'].includes(byId[v.place]?.kind)).map(v=>v.name),teacherSubject()])];
 const options=opts.map(v=>'<option '+(v===subject?'selected':'')+'>'+esc(v)+'</option>').join('');
 const h='<div class="card"><div class="castRow"><div id="heroPortrait"></div><div><b>我的角色</b><div class="row wrap line"><input aria-label="我的名字" id="heroName" value="'+esc(character.name)+'" maxlength="12" class="castInput"><select id="heroSex" aria-label="选择主角" class="castInput"><option value="0">男生</option><option value="1" '+(character.sex?'selected':'')+'>女生</option></select></div></div></div><label class="castCheck"><input type="checkbox" id="behind" '+(character.chase?'checked':'')+'> 室外跟随视角 · 按 V 切换</label></div>'+
 '<div class="card"><div class="row between wrap"><b>任课老师</b><select id="subject" class="castInput" aria-label="选择课程">'+options+'</select></div>'+
 '<div class="castRow"><div id="teacherIcon"></div><div><div class="row wrap line"><input id="tName" class="castInput" maxlength="12" aria-label="老师称呼"><select class="castInput" id="hairSelect" aria-label="老师发型">'+teacherStyles.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></div><div class="row wrap line"><select id="shirt" class="castInput" aria-label="上衣颜色">'+['青绿','雾蓝','枣红','紫藤','墨灰'].map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select><label><input type="checkbox" id="spec"> 眼镜</label></div></div></div><p class="muted">未单独设置的课程沿用班主任形象。改动只保存在当前浏览器。</p></div>'+
 '<div class="row between">'+btn('取消','journal()')+btn('保存角色','storeCast()','go')+'</div>';
 modal('cast','我的班级','可以逐科设置老师，最后一起保存。',h);
 const draft=JSON.parse(JSON.stringify(character.teachers));
 let sub=$('subject').value;
 const preview=()=>{
  $('heroPortrait').innerHTML=characterBadge(+$('heroSex').value,0,false,69,true);
  $('teacherIcon').innerHTML=characterBadge(+$('hairSelect').value,+$('shirt').value,$('spec').checked,69)
 };
 const show=()=>{
  sub=$('subject').value;const t=draft['#'+sub]||draft['#班主任']||lookupMentor(sub);
  $('tName').value=t.name;$('hairSelect').value=t.style;$('shirt').value=t.tint;$('spec').checked=t.glasses;preview()
 };
 const edit=()=>{
  draft['#'+sub]={name:$('tName').value.trim()||'老师',style:+$('hairSelect').value,tint:+$('shirt').value,glasses:$('spec').checked};preview()
 };
 $('subject').onchange=show;$('heroSex').onchange=preview;
 for(const n of ['tName','hairSelect','shirt','spec'])$(n).oninput=edit;
 window.storeCast=()=>{
   Object.assign(character,{name:$('heroName').value.trim()||'小阳',sex:+$('heroSex').value,chase:$('behind').checked,teachers:draft});
   putItem('character-v1',character);syncViewButton();journal();$('sub').textContent='已更新角色和老师。室外第三人称可在角色设置中开关。'
 };
 show()
}
const viewButton=$('viewBtn'),viewLabel=$('viewLabel'),viewDot=$('cross');
let viewStatus='',insideFollow=false;
function followIndoors(){return !!(P.y>.1||inside(activeB)||inGallery(P.x,P.z,1))}
function syncViewButton(){
 const next=!character.chase?'first':followIndoors()?'indoor':'follow';
 if(next===viewStatus)return;
 viewStatus=next;
 const label=character.chase?'第一人称':'第三人称';
 viewLabel.textContent=label;
 viewButton.setAttribute('aria-pressed',String(!!character.chase));
 viewButton.title=next==='indoor'?'室内暂用第一人称，按 V 关闭室外跟随':'切换到'+label+' (V)';
 viewButton.setAttribute('aria-label',viewButton.title)
}
function toggleBehind(){
 character.chase=!character.chase;putItem('character-v1',character);
 syncViewButton();
 insideFollow=viewStatus==='indoor';
 toast(insideFollow?'楼内暂用第一人称，出楼自动跟随':character.chase?(phoneInput?'第三人称 · 滑动转向':'第三人称 · 移动鼠标转向'):'已切换第一人称')
}
viewButton.onclick=()=>{
 start();toggleBehind();viewButton.blur()
};
syncViewButton();
const playerOutfits=new Map();
let guideTeacher,heroModel,heroSeed,lastTeacher,heroLast=0;
// Keep only nearby static obstacles in the camera sweep. The fair's stage and
// the curved library wall need their own collision checks.
const followRig={near:[],x:Infinity,z:Infinity,radius:0,last:0,stride:0};
function suspendFollow(){
 followRig.radius=followRig.stride=0;
 if(viewDot.hidden)viewDot.hidden=false
}
function followClearance(dx,dz){
 const rig=followRig,limit=4.8;
 if(abs(P.x-rig.x)>.6||abs(P.z-rig.z)>.6){
  rig.x=P.x;rig.z=P.z;rig.near.length=0;
  const margin=limit/METRE+.6+.2;
  for(const box of outsideBlocks){
   if(box[0]<=P.x+margin&&box[2]>=P.x-margin&&box[1]<=P.z+margin&&box[3]>=P.z-margin)rig.near.push(box)
  }
 }
 for(let i=1;i<=24;i++){
  const d=i*limit/24,x=P.x+dx*d,z=P.z+dz*d;
  if(!perimeter.inBounds(x,z,.47)||around(x,z,.29)||hit(rig.near,x,z,.2)||libraryBarrier(x,z,P.y)||fair.wall(x,z))return d-limit/24
 }
 return limit
}
function castTick(){
 bestFriend.draw();
 const ts=lookupMentor(),room=roomAt(activeB);
 const show=activeB?.kind==='school'&&room&&inside(activeB)&&!air&&!menu;
 if(guideTeacher)guideTeacher.visible=false;
 if(show){
  const offset=worldX(activeB,roomXs(activeB,activeF)[room-1]-3.42);
  if(!guideTeacher||ts!==lastTeacher){
   if(guideTeacher)scene.remove(guideTeacher);
   guideTeacher=makeStudent(teacherSeeds[ts.style],false,{tint:parseInt(uniformColors[ts.tint].slice(1),16),glasses:ts.glasses});
   guideTeacher.scale.multiplyScalar(1.049);softShadow(guideTeacher);scene.add(guideTeacher);lastTeacher=ts
  }
  guideTeacher.position.set(offset,(activeF-1)*H,worldZ(activeB,-6.373));
  guideTeacher.rotation.y=PI/2+.16+(reversed(activeB)?PI:0);guideTeacher.visible=dist(P.x,P.z,guideTeacher.position.x,guideTeacher.position.z)>.69;
  guideTeacher.userData.pose(0,0,gameSec)
 }
 if(heroModel)heroModel.visible=false;
 syncViewButton();
 const rig=followRig;
 if(!air&&!menu){
  if(!insideFollow&&viewStatus==='indoor')toast('楼内暂用第一人称，出楼自动跟随');
  insideFollow=viewStatus==='indoor'
 }
 if(viewStatus!=='follow'||air||menu||festival.active||listening.active())return suspendFollow();
 // Orbit around the upper body in real metres. Use the same smoothed yaw and
 // pitch as first person rather than snapping to the latest raw mouse delta.
 const yaw=P.yaw+viewTailX,angle=clamp((P.pitch+viewTailY)*.75-.31,-1.12,.18);
 const dx=sin(yaw)*cos(angle)/METRE,dz=cos(yaw)*cos(angle)/METRE;
 const clearance=followClearance(dx,dz);
 // Pull in immediately, ease back out, and use separate enter/exit distances
 // to prevent flicker as a wall or post passes the camera.
 if(clearance<(rig.radius?1.8:2.3))return suspendFollow();
 if(!viewDot.hidden)viewDot.hidden=true;
 const now=performance.now(),dt=clamp((now-rig.last)*.001,0,.1);
 rig.last=now;
 rig.radius=rig.radius&&clearance>rig.radius?clearance+(rig.radius-clearance)*Math.exp(-dt/.16):clearance;
 const equipped=Number.isInteger(character.costume)&&character.costume>=0&&character.costume<6;
 const modelKey=equipped?'suit-'+character.costume:character.sex;
 if(!heroModel||heroSeed!==modelKey){
  if(heroModel)scene.remove(heroModel);heroSeed=modelKey;
if(!playerOutfits.has(modelKey))playerOutfits.set(modelKey,equipped?makeCosplayer(character.costume):makeStudent(character.sex?7:4));
   heroModel=playerOutfits.get(modelKey);softShadow(heroModel);scene.add(heroModel)
 }
 const floorY=P.y+archLift(P.x,P.z,true),moving=abs(heroLast-P.step)>.0005?1:0;
 rig.stride+=(moving-rig.stride)*(1-Math.exp(-dt/.065));
 heroModel.visible=true;heroModel.position.set(P.x,floorY+.036+leap.height/HEIGHT_UNIT,P.z);heroModel.rotation.y=yaw+PI;
 heroModel.userData.pose(P.step,rig.stride,gameSec,clamp(leap.height/.48,0,1));heroLast=P.step;
 const aim=angle+.085,height=1.4+leap.height*.72-rig.radius*sin(angle);
 cam.position.set(P.x+dx*rig.radius,floorY+height/HEIGHT_UNIT,P.z+dz*rig.radius);
 // drawCampus applies the inverse conversion for non-uniform map units.
 cam.rotation.set(Math.atan2(sin(aim)*METRE,cos(aim)*HEIGHT_UNIT),yaw,0);sky.position.copy(cam.position)
}
