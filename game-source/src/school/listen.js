// A seated camera uses the actual desk grid. The walking capsule stays at the aisle.
const listening=(()=>{
 let state=null,voice=getItem('readAloud',true)!==false,utter=null,board=null,paint=null;
 const speech=window.speechSynthesis;
 const bar=document.createElement('section');bar.id='lessonBar';bar.hidden=true;
 bar.innerHTML='<div class="listenLine"><div class="row between"><b id="speaking"></b><small id="lessonCount"></small></div><div id="whatTeacherSays" aria-live="polite"></div><div id="classmateLine" hidden></div></div>'+
 '<div id="handAnswers" role="group" aria-labelledby="whatTeacherSays" hidden><button id="handOne"><kbd>1</kbd><span></span></button><button id="handTwo"><kbd>2</kbd><span></span></button></div>'+
 '<div class="listenBtns"><button id="lessonVoice">语音</button><button id="lessonMore">下一句</button><button id="lessonRaise" aria-controls="handAnswers" aria-keyshortcuts="H"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-13 4l-3-5c-.8-1.6.8-3.2 2.1-2Z"/></svg><span id="raiseLabel">举手</span><small id="raiseTotal"></small></button><button id="lessonAsk">随堂练习</button><button id="lessonStand">起身</button></div>';
 document.body.appendChild(bar);
 const hand=raiseHand(bar,say,display);
 function cancel(){if(utter){utter.onend=utter.onerror=null;utter=null;try{speech.cancel()}catch{}}}
 function caption(s){
  if(!state)return;
  $('lessonVoice').textContent=s;
  $('lessonVoice').setAttribute('aria-pressed',String(voice))
 }
 function say(line){
  cancel();caption(voice?'语音开':'语音关');
  if(!voice)return;
  try{
   const voices=speech?.getVoices?.()||[],zh=voices.filter(v=>/^(zh|cmn)/i.test(v.lang)&&v.localService!==false);
   const pick=zh.find(v=>/CN|Hans/i.test(v.lang))||zh[0];
   if(!speech||!window.SpeechSynthesisUtterance||!pick){caption('字幕模式');return}
   const talk=utter=new SpeechSynthesisUtterance(line);
   talk.voice=pick;talk.lang=pick.lang;talk.rate=.98;talk.volume=.93;
   talk.onend=()=>{if(utter===talk){utter=null;if(state)state.deadline=gameSec+1.1}};
   talk.onerror=()=>{if(utter===talk){utter=null;caption('字幕模式')}};
   speech.speak(talk);
  }catch{utter=null;caption('字幕模式')}
 }
 function makeBoard(){
  if(board)return;
  const page=texture(1280,320,c=>{paint=c});
  board=new T.Mesh(geoPlane,new T.MeshBasicMaterial({map:page}));
  board.scale.set(5.135,1.286,1);board.visible=false;scene.add(board)
 }
 function display(i){
  const s=state;if(!s)return;
  s.index=i;
  hand.reset(s);
  const part=s.parts[i];
  $('speaking').textContent=teacherName()+'  ·  '+s.course;
  $('lessonCount').textContent=(i+1)+' / '+s.parts.length+'　'+deskLabel(s.seat);
  $('whatTeacherSays').textContent=part.line;
  $('lessonMore').textContent=i===s.parts.length-1?'再听一遍':'下一句';
  s.at=gameSec;s.deadline=gameSec+max(5.8,part.line.length*.243);
  const c=paint;
  c.fillStyle='#194b43';c.fillRect(0,0,1280,320);
  c.strokeStyle='#e7e4ca44';c.lineWidth=2;
  for(let k=1;k<7;k++){c.fillStyle='#ffffff04';c.fillRect(0,k*45,1280,1.7)}
  c.beginPath();c.moveTo(352,35);c.lineTo(352,285);c.stroke();
  c.fillStyle='#ffecad';c.font='bold 45px KaiTi, Microsoft YaHei';c.textAlign='left';
  c.fillText(s.home?formName(yearProfile(),true):'课堂笔记',36,84,282);
  c.fillStyle='#f8f6df';c.font='42px KaiTi, Microsoft YaHei';c.fillText(s.course,36,173,278);
  c.fillStyle='#c1e5d6';c.font='34px Microsoft YaHei';c.fillText(daynames[day]+'   '+fmt(time),36,258,268);
  c.font='bold 54px KaiTi, Microsoft YaHei';c.fillStyle='#ffebb6';c.fillText(part.title,415,106,802);
  c.font='63px KaiTi, Microsoft YaHei';c.fillStyle='#f7fcf4';c.fillText(part.board,415,218,799);
  c.fillStyle='#e1ca88';c.fillRect(416,248,119,4);board.material.map.needsUpdate=true;
  say(part.line)
 }
 function sit(){
  const b=activeB,n=roomAt(b);
  if(state||b?.kind!=='school'||!n)return;
  if(isRecess(now()))return term.recess();
  closeMenu();resetMotion();
  const p=yearProfile(),home=isHomeRoom(b,activeF,n),ix=p.seat;
  const row=floor(ix/8),col=ix%8,dx=[-2.41,-1.32,.99,2.08,3.17][row]+.432,dz=[-2.97,-.99,.99,2.97][floor(col/2)]+(col%2?.333:-.333);
  const cx=roomXs(b,activeF)[n-1],z=-7.9,h=(activeF-1)*H,x0=worldX(b,cx+dx),z0=worldZ(b,z+dz);
  const slot=now(),course=byId[slot.place]?.kind==='school'?slot.name:'课后自习';
  const yaw=Math.atan2(x0-worldX(b,cx-4.1),z0-worldZ(b,z+.27));
  state={b,n,roomX:cx,seat:ix,home,course,parts:lectureFor(course,schoolYear),at:gameSec,eye:new T.Vector3(x0,h+1.196,z0),yaw,pitch:Math.atan2(.429,Math.hypot(dx+4.1,dz-.27)),prev:[P.yaw,P.pitch]};
  P.yaw=yaw;P.pitch=state.pitch;
  for(const m of indoorPeople){
   const px=reversed(b)?2*b.x-m.position.x:m.position.x,pz=reversed(b)?2*b.z-12.6-m.position.z:m.position.z;
   if(dist(px,pz,x0,z0)<.32){m.visible=false;state.neighbor=m}
  }
  makeBoard();board.visible=true;board.position.set(worldX(b,cx-4.192),h+1.8,worldZ(b,z));
  board.rotation.y=PI/2+(reversed(b)?PI:0);
  $('hud').hidden=true;bar.hidden=false;
  $('lessonAsk').textContent=/考|自习/.test(course)?'进入答题':'随堂练习';
  display(0);frame()
 }
 function frame(){
  const s=state;if(!s)return;
  if(s.b!==activeB||menu||air){stand();return}
  if(!hand.active()&&s.index+1<s.parts.length&&gameSec>s.deadline&&(!utter||gameSec>s.at+18))display(s.index+1);
  if(s.neighbor)s.neighbor.visible=false;
  if(heroModel)heroModel.visible=false;
  cam.position.copy(s.eye);cam.position.y+=sin(gameSec*1.6)*.004;cam.rotation.set(P.pitch,P.yaw,0);
  sky.position.copy(cam.position);
  if(guideTeacher){
   guideTeacher.visible=true;
   const step=gameSec-s.at;
   guideTeacher.position.z=worldZ(s.b,-6.402+.188*sin(gameSec*.65));
   guideTeacher.rotation.y=(reversed(s.b)?PI:0)+1.47+.33*sin(.53*gameSec);
   guideTeacher.userData.lecturePose?.(gameSec,step)
  }
  hand.pose(guideTeacher)
 }
 function stand(){
  if(!state)return;
  cancel();const s=state;state=null;hand.reset(null);board.visible=false;bar.hidden=true;$('hud').hidden=!!air;
  [P.yaw,P.pitch]=s.prev;resetMotion();move(0);activity()
 }
 function practice(){stand();classMenu()}
 function more(){if(state)display((state.index+1)%state.parts.length)}
 $('lessonStand').onclick=stand;$('lessonMore').onclick=more;$('lessonAsk').onclick=practice;
 $('lessonVoice').onclick=()=>{
  if(!state)return;voice=!voice;putItem('readAloud',voice);say(hand.line()||state.parts[state.index].line);
  if($('lessonVoice').textContent==='字幕模式')toast('设备暂时没有可用的本地中文语音，已显示字幕。')
 };
 function key(e){
  if(!state||e.repeat)return;
  if(hand.keypress(e))return;
  if(e.code==='KeyE'||e.code==='Escape')stand();
  else if(e.code==='Space')more();
  else if(e.code==='Enter')practice();
  else if(e.code==='KeyR'){P.yaw=state.yaw;P.pitch=state.pitch}
 }
 function mute(){if(document.hidden||portraitPaused)cancel()}
 document.addEventListener('visibilitychange',mute);window.addEventListener('resize',()=>setTimeout(mute,35));
 window.addEventListener('pagehide',cancel);
 return {sit,frame,stand,key,active:()=>!!state}
})();
