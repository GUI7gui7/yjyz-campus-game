// Progress and timetable keys stay backwards compatible. Store a separate
// return point, never a live scene, pending reward, or an executable action.
const campusSave=(()=>{
 const key='checkpoint-v1';
 let saved=null,ready=false,broken=false,dirty=false,last='',pending=0,hide,notified=0;
 function ping(text){
  const el=$('savePing');
  el.textContent=text;el.hidden=false;
  clearTimeout(hide);hide=setTimeout(()=>{el.hidden=true},2600)
 }
 function label(){
  if(broken)return '未能存档 · 请检查浏览器的本地存储';
  if(!saved)return '在这台设备上自动保存';
  const d=new Date(saved.at),stamp=d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  return '本机已保存 '+stamp+'　·　'+daynames[saved.day]+' '+fmt(saved.time)+'　'+saved.place
 }
 function card(){
  return '<div class="saveCard"><span><b id="saveLabel" role="status">'+esc(label())+'</b><small>自动存档 · 下次用同一浏览器打开，从这里继续</small></span>'+btn('立即存档','campusSave.manual()')+'</div>'
 }
 function place(){
  if(inside(activeB)){
   const n=roomAt(activeB);
   return activeB.name+' '+activeF+(n?'0'+n:' 楼')
  }
  if(residences.onDeck())return 'A栋 · 二楼平台连廊';
  if(inGallery(P.x,P.z,activeF))return '空中连廊';
  if(westBasket())return '西区篮球场';
  if(dist(P.x,P.z,0,18)<18)return '升旗广场';
  return '校园户外'
 }
 function write(remind=false,force=false){
  if(!ready)return;
  const {x,y,z,yaw,pitch}=P;
  const data={x,y,z,yaw,pitch,day,time,year:schoolYear,place:place(),route:walkGuide.bookmark()};
  const stamp=JSON.stringify(data);
  if(!force&&!dirty&&stamp===last)return;
  const item={...data,at:Date.now()};
  const ok=(!(broken||force)||putItem('stats',progress))&&putItem(key,item);
  const firstError=!ok&&!broken;
  broken=!ok;
  if(ok){saved=item;last=stamp;dirty=false}
  const status=$('saveLabel');
  if(status)status.textContent=label();
  if(firstError||force&&!ok)ping('未能存档，请检查浏览器存储');
  if(ok&&(force||remind&&(!notified||item.at-notified>45000))){
   ping('✓ 已存档　'+daynames[day]+' '+fmt(time));notified=item.at
  }
  return ok
 }
 function schedule(ok=true){
  if(!ready)return;
  dirty=true;
  if(!ok)broken=true;
  if(!pending)pending=setTimeout(()=>{pending=0;write(true)},220)
 }
 function restore(){
  const r=getItem(key,null);
  const valid=r&&r.year===schoolYear&&Number.isInteger(r.day)&&r.day>=0&&r.day<5&&
   [r.x,r.y,r.z,r.yaw,r.pitch,r.time,r.at].every(Number.isFinite)&&
   r.y>=0&&r.y<=5*H+.01&&abs(r.pitch)<=1.41&&r.time>=0&&r.time<1440&&
   perimeter.inBounds(r.x,r.z,.48);
  if(valid){
   day=r.day;time=r.time;
   const b=around(r.x,r.z,.15)||around(r.x,r.z,5.5),f=Math.round(r.y/H)+1;
   const original={...P};
   if(!b||f<=b.levels){
    layer(b,f);
    Object.assign(P,{x:r.x,y:r.y,z:r.z,yaw:r.yaw,pitch:r.pitch});
    if(!walkTo(r.x,r.z)||abs(P.y-r.y)>.08)Object.assign(P,original)
   }
   updateLayer();
   walkGuide.resume(r.route);
   saved={...r,place:place()};
   ping('已读档 · '+daynames[day]+' '+fmt(time)+'　'+saved.place)
  }
  ready=true;
  save.onChange=schedule;
  addEventListener('campus-schedule-change',()=>schedule());
  addEventListener('pagehide',()=>{if(started||dirty)write()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&(started||dirty))write()});
  setInterval(()=>{if(started&&!document.hidden)write(true)},15000)
 }
 function manual(){
  const ok=write(true,true);
  if(ok&&$('saveLabel'))$('saveLabel').textContent='✓ '+label()
 }
 return {restore,card,write,manual}
})();
