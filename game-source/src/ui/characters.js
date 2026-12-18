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
function teacherPortrait(size=56){let t=lookupMentor();return characterBadge(t.style,t.tint,t.glasses,size)}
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
   putItem('character-v1',character);journal();$('sub').textContent='已更新角色和老师。室外跟随视角可在角色设置中开关。'
 };
 show()
}
function toggleBehind(){character.chase=!character.chase;putItem('character-v1',character);toast(character.chase?'已开启室外跟随视角':'已切换第一人称')}
const playerOutfits=new Map();
let guideTeacher,heroModel,heroSeed,lastTeacher,heroLast=0;
function castTick(){
 const ts=lookupMentor(),room=roomAt(activeB);
 const show=activeB?.kind==='school'&&room&&inside(activeB)&&!air&&!menu;
 if(guideTeacher)guideTeacher.visible=false;
 if(show){
  const offset=worldX(activeB,roomXs(activeB,activeF)[room-1]-3.42);
  if(!guideTeacher||ts!==lastTeacher){
   if(guideTeacher)scene.remove(guideTeacher);
   guideTeacher=makeStudent(teacherSeeds[ts.style],false,{tint:parseInt(uniformColors[ts.tint].slice(1),16),glasses:ts.glasses});
   guideTeacher.scale.multiplyScalar(1.049);scene.add(guideTeacher);lastTeacher=ts
  }
  guideTeacher.position.set(offset,(activeF-1)*H,worldZ(activeB,-6.373));
  guideTeacher.rotation.y=PI/2+.16+(reversed(activeB)?PI:0);guideTeacher.visible=dist(P.x,P.z,guideTeacher.position.x,guideTeacher.position.z)>.69;
  guideTeacher.userData.pose(0,0,gameSec)
 }
 if(heroModel)heroModel.visible=false;
 if(!character.chase||air||menu||P.y>.1||inside(activeB)||inGallery(P.x,P.z,1))return;
 const dx=sin(P.yaw),dz=cos(P.yaw);
 let reach=0;
 for(let d=.12;d<4.97/METRE;d+=.14/METRE){
   const x=P.x+dx*d,z=P.z+dz*d;
   if(!perimeter.inBounds(x,z,.47)||around(x,z,.29)||hit(outsideBlocks,x,z,.18))break;
   reach=d
 }
 if(reach<2.492/METRE)return;
 const equipped=Number.isInteger(character.costume)&&character.costume>=0&&character.costume<6;
 const modelKey=equipped?'suit-'+character.costume:character.sex;
 if(!heroModel||heroSeed!==modelKey){
  if(heroModel)scene.remove(heroModel);heroSeed=modelKey;
  if(!playerOutfits.has(modelKey))playerOutfits.set(modelKey,equipped?makeCosplayer(character.costume):makeStudent(character.sex?7:4));
  heroModel=playerOutfits.get(modelKey);scene.add(heroModel)
 }
 heroModel.visible=true;heroModel.position.set(P.x,P.y+.036+leap.height/HEIGHT_UNIT,P.z);heroModel.rotation.y=P.yaw+PI;
 heroModel.userData.pose(P.step,Math.abs(heroLast-P.step)>.0005?1:0,gameSec,clamp(leap.height/.48,0,1));heroLast=P.step;
 cam.position.set(P.x+dx*reach,Math.max(.5,(2.46+leap.height*.82-reach*METRE*sin(P.pitch))/HEIGHT_UNIT),P.z+dz*reach);cam.rotation.set(clamp(P.pitch-.218,-1,1),P.yaw,0);sky.position.copy(cam.position)
}
