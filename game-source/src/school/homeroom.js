function formName(p=yearProfile(),short=false){
 return p.name+'（'+p.classNo+'）班'+(!short&&p.nickname?' · '+p.nickname:'')
}
function deskLabel(i){return (floor(i/8)+1)+' 排 '+(i%8+1)+' 座'}
function classLink(){
 const p=yearProfile();
 return '<div class="classLink"><button onclick="homeroom.open()"><strong>我的班级</strong><span>'+esc(formName(p))+'　›</span></button><button class="btn" onclick="homeroom.enter(false)">回教室</button></div>'
}
const homeroom=(()=>{
 function enter(study){
  const p=yearProfile();go(p.school,p.level,p.room);
  if(study)listening.sit();else toast(formName(p)+'　'+deskLabel(p.seat)+' · 互动可坐下听课')
 }
 function open(y=schoolYear){
  const items=(values,selected,show=v=>v)=>values.map(v=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+show(v)+'</option>').join('');
  const p=yearProfile(y);
  const field=(name,html)=>'<label>'+name+html+'</label>';
  const html='<div class="classGrid"><section><div class="hcCard"><small>阳江一中　/　学生证</small><h3 id="classHead"></h3><span>'+esc(character.name)+'　·　班主任 '+esc(lookupMentor('班主任').name)+'</span></div>'+
   '<div class="classFields">'+field('年级','<select id="classYear">'+items([1,2,3],y,i=>schoolYears[i-1].name)+'</select>')+
   field('班号','<input id="classNumber" type="number" min="1" max="60" inputmode="numeric" value="'+p.classNo+'">')+
   field('班名（选填）','<input id="classNickname" maxlength="8" value="'+esc(p.nickname)+'" placeholder="如 海风">')+
   field('教学楼','<select id="classBuilding">'+items(homeBuildingIds(y),p.school,id=>byId[id].name)+'</select>')+
   field('楼层','<select id="classFloor"></select>')+field('教室','<select id="classRoom"></select>')+'</div>'+
   '<p class="muted hcNote">每个年级可单独设置。早读、普通课程和晚自习随班走，手动指定的其他教室会保留。</p></section>'+
   '<section class="classPlan"><div class="row between"><b>我的座位</b><span id="seatLabel"></span></div><div class="hcBoard">讲　台</div>'+
   '<input type="hidden" id="classSeat" value="'+p.seat+'"><div class="deskMap">'+Array.from({length:40},(_,i)=>'<button type="button" data-seat="'+i+'" aria-label="'+deskLabel(i)+'" aria-pressed="'+(i===p.seat)+'">'+(i+1)+'</button>').join('')+
   '</div><div class="row between hcEnds"><span>走廊</span><span>窗边</span></div><div id="hcLocation"></div></section></div>'+
   '<div class="classFoot"><span id="hcStatus" role="status"></span><div class="row wrap"><button class="btn" id="visitClass">回教室</button><button class="btn" id="classListen">坐下听课</button><button class="go" id="saveClass">保存班级</button></div></div>';
  modal('homeroom','我的班级','为自己选一间教室，再挑个喜欢的座位。',html,false);
  const fieldAt=id=>$('class'+id),building=fieldAt('Building'),fl=fieldAt('Floor'),room=fieldAt('Room'),seat=fieldAt('Seat'),status=$('hcStatus');
  function data(){return {school:building.value,level:+fl.value,room:+room.value,classNo:+fieldAt('Number').value,nickname:fieldAt('Nickname').value.trim(),seat:+seat.value}}
  function sync(){
   const q=data();
   $('classHead').textContent=formName({...p,...q});
   $('hcLocation').textContent=byId[q.school].name+' · '+q.level+'0'+q.room+' 教室';
   $('seatLabel').textContent=deskLabel(q.seat);
   status.textContent='';
   document.querySelectorAll('[data-seat]').forEach(el=>el.setAttribute('aria-pressed',String(q.seat===+el.dataset.seat)))
  }
  const rooms=n=>{const b=byId[building.value];room.innerHTML=items([1,2,3,4].filter(v=>hasRoom(b,+fl.value,v)),n,v=>fl.value+'0'+v);sync()};
  function levels(f,n){fl.innerHTML=items(Array.from({length:byId[building.value].levels},(_,j)=>j+1),f,v=>v+' 楼');rooms(n)}
  fieldAt('Year').onchange=e=>open(+e.currentTarget.value);
  building.onchange=()=>levels(+fl.value,+room.value);fl.onchange=()=>rooms(+room.value);room.onchange=sync;
  fieldAt('Number').oninput=fieldAt('Nickname').oninput=sync;
  for(const el of document.querySelectorAll('[data-seat]'))el.onclick=()=>{seat.value=el.dataset.seat;sync()};
  levels(p.level,p.room);
  function commit(action){
   const q=data();
   if(!checkedHomeroom(y,q)){status.textContent='请填写 1 到 60 的整数班号，班名最多 8 个字。';return}
   const saved=saveHomeroom(y,q);
   status.textContent=saved?'已保存 · '+formName(yearProfile(),true):'本次已生效，浏览器存储不足';
   if(action)enter(action===2)
  }
  $('saveClass').onclick=()=>commit(0);$('visitClass').onclick=()=>commit(1);$('classListen').onclick=()=>commit(2)
 }
 window.addEventListener('campus-schedule-change',()=>{
  if(activeB?.kind==='school'){currentLayerKey='';layer(activeB,activeF)}
 });
 return {open,enter}
})();

