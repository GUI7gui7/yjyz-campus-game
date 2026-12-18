const icons={
 map:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2"/>',
 gear:'<circle cx="12" cy="12" r="3.3"/><path d="M9.6 3l.7-1h3.4l.7 2 2.1 1.1 2.1-.5 2.2 3-1.1 2.1.4 2.1 1.8 1.6-1.3 3.5-2.3.2-1.6 1.6-.5 2.1-3.5.9-1.6-1.7-2.4-.5-1.8.9-2.8-2.7.9-2.2-.4-2.1L2.1 12l.6-3.6 2.3-.8L6.3 6l.1-2.1z"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 sun:'<circle cx="12" cy="12" r="5" fill="#ffce68" stroke="none"/><path stroke="#ffdd88" stroke-width="2" d="M12 1v2.5M12 20.5V23M1 12h2.5M20.5 12H23M4.2 4.2l1.7 1.7m12.2 12.2 1.7 1.7M4.2 19.8 6 18.1M18.1 5.9l1.7-1.7"/>',
 moon:'<path d="M19.7 15.5a8.8 8.8 0 0 1-11-11.2 9.1 9.1 0 1 0 11 11.2" fill="#ffdf85" stroke="#ffdf85"/>',
 book:'<path d="M2 4q5-1 10 2 5-3 10-2v15q-6-1-10 2-4-3-10-2zM12 6v15"/>',
};
const icon=(k,s=20)=>'<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'">'+icons[k]+'</svg>';
$('mapBtn').innerHTML=icon('map')+'<span>地图</span>';$('timeBtn').innerHTML=icon('cal')+'<span>课表</span>';$('prefs').innerHTML=icon('gear',23);$('close').innerHTML=icon('close');
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let noticeTimer,tip='',placeTitle='',capTitle='',used='';function toast(msg){clearTimeout(noticeTimer);$('toast').textContent=msg;$('toast').style.opacity=1;noticeTimer=setTimeout(()=>$('toast').style.opacity=0,3000)}
function indoorMap(canvas){
 const c=canvas.getContext('2d'),b=activeB,f=activeF,nav=navigation();
 const X=x=>180+x*8,Z=z=>173+z*10,u=localX(b,P.x),v=localZ(b,P.z);
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 function label(text,x,y,size,color){c.font='bold '+size+'px "Microsoft YaHei",sans-serif';c.fillStyle=color;c.fillText(text,x,y)}
 c.save();c.textAlign='center';c.textBaseline='middle';
 box(0,0,360,216,'#f4f8f2');box(0,0,360,44,'#174359');
 label(b.name+'  ·  '+f+' 楼',180,23,24,'#fff');
 box(10,48,340,128,'#739594');box(13,51,334,122,'#fff8de');
 for(const [i,x] of roomXs(b,f).entries()){
  const goal=nav.room===i+1,left=X(x)-36;
  if(!hasRoom(b,f,i+1)){box(left+1,49,70,95,'#dbe9d2');label('架空',X(x),90,22,'#356653');continue}
  box(left+1,50,70,89,'#739594');box(left+3,52,66,85,goal?'#ffdaa4':'#c9e5df');
  box(X(x)-9,132,18,8,goal?'#f28a29':'#fff8de');
  label(f+'0'+(i+1),X(x),72,25,goal?'#913f10':'#245162')
 }
 for(let x of [-19.5,19.5]){
  const u=X(x);
  box(u-12,50,24,87,'#739594');box(u-10,52,20,85,'#eef3ed');
  for(let j=0;j<7;j++)box(u-10,80+j*8,20,2,'#afc6c5');
  label('梯',u,65,18,'#234d5f');
  if(f<b.levels)label('↑',u,91,22,'#315769');
  if(f>1)label('↓',u,116,22,'#315769')
 }
 if(!nav.arrived){
  const x=X(nav.x),z=Z(nav.z),n=roomAt(b);
  c.beginPath();c.moveTo(X(u),Z(v));
  if(n){c.lineTo(X(roomXs(b,f)[n-1]),Z(v));c.lineTo(X(roomXs(b,f)[n-1]),Z(-1.7))}
  if(v>=-3.35||n)c.lineTo(x,Z(-1.7));
  c.lineTo(x,z);c.strokeStyle='#df8133';c.lineWidth=4;c.setLineDash([6,5]);c.stroke();c.setLineDash([]);
  c.beginPath();c.arc(x,z,8,0,TAU);c.fillStyle='#ee8428';c.strokeStyle='#fff';c.stroke();c.fill()
 }
 const caption=nav.bridge?'沿连廊前往'+goal().name:nav.arrived?'已到达 '+f+'0'+nav.room:nav.room?'前往 '+f+'0'+nav.room:nav.text;
 label(caption,180,196,23,nav.arrived?'#086d62':'#905026');
 c.translate(clamp(X(u),18,342),clamp(Z(v),60,171));c.rotate(-P.yaw+yawOf(b));
 c.beginPath();c.moveTo(0,-17);c.lineTo(12,12);c.lineTo(0,6);c.lineTo(-12,12);c.closePath();
 c.lineWidth=5;c.lineJoin='round';c.strokeStyle='white';c.stroke();c.fillStyle='#086c9d';c.fill();c.restore()
}
function paintMap(canvas,big=false){
 if(!big){
  const indoor=!!inside(activeB)&&activeB.kind!=="gym",height=indoor?216:360;
  if(canvas.height!==height){canvas.height=height;$('miniBtn').classList.toggle('indoor',indoor)}
  if(indoor&&activeB.kind!=='gym')return indoorMap(canvas)
 }
 let c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=big?w/431:w/108,l=big?h/362:k,x0=big?-18:P.x,z0=big?-83:P.z;
 c.fillStyle='#b9d9ad';c.fillRect(0,0,w,h);c.save();c.translate(w/2-x0*k,h/2-z0*l);c.scale(k,l);
 function rect(x,z,w,d,t){c.fillStyle=t;c.fillRect(x-w/2,z-d/2,w,d)}
 function dot(x,z,r,d,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,z,r,d,0,0,TAU);c.fill()}
 function border(ps,ink,width,fill){
 c.beginPath();for(let [x,z] of ps)c.lineTo(x,z);c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=ink;c.lineWidth=width;c.stroke()
 }
 border(perimeter.wall,'#698776',1.28,'#d2e5b7');for(let a of paths)rect(...a,'#fdf5dc');
 border(perimeter.path,'#c17862',7.2);border(perimeter.path,'#fffae9',5.1);
 rect(-107.75,-11.5,63.5,147,'#cdc7bd');
 for(const {x,z} of westPitches){
  rect(x,z,10.71,20,'#fffbec');rect(x,z,9.94,19.22,'#b6afa3');rect(x,z,10.71,.45,'#fffbec');
  for(const side of [-1,1])rect(x,z+side*7.4,3.5,4.21,'#c48c74')
 }
 rect(-107.75,-42,9,18,'#fffbed');rect(-107.75,-42,8.28,17.3,'#c0b8a5');rect(-107.75,-42,10.6,.59,'#485462');
 rect(-107.75,55,23.4,7,'#59889c');rect(-107.75,55,23.4,.49,'#d3e4f2');
 rect(-170,-69,42,34,'#fcfbf7');rect(-172,14,65,106,'#bf7055');rect(-172,14,53,88,'#83b46b');rect(94,20,34,77,'#c9545c');rect(94,20,24,46,'#95bc75');rect(131,18,38,66,'#bcb4ab');for(let i=0;i<3;i++)for(let z of [0,36.6])rect(118.3+i*12.67,z,11.39,25.5,'#d7d2c9');rect(162,36,17,45,'#73bbe6');rect(84,-67,6,16,'#d99477');for(let x of [155.7,166.36])rect(x,-17,8.7,50,'#62928d');
 if(!big)for(let [x,z,q] of treePoints){dot(x,z,q*2.74,q*2.74,'#7ab684');dot(x-.52,z-.4,q*2.07,q*2.07,'#95c389')}
 c.beginPath();for(let v of coast)c.lineTo(v.x,v.z);c.closePath();c.strokeStyle='#cf8862';c.lineWidth=5;c.stroke();c.fillStyle='#72b5be';c.fill();
 for(let s of [-1,1]){
  const spine=23*s;
  rect(spine,-15.7,3.1,67,'#e7bc96');
  for(const b of sites)if(isWing(b)&&(b.x===0||Math.sign(b.x)===s)){
   const end=b.x===0?s*20.8:b.x-s*20.8;
   rect((spine+end)/2,b.z-1.68,abs(end-spine)+.2,2.72,'#e7bc96')
  }
 }
 for(let b of sites){
  if(b.id==='lib'){libraryMark(c);continue}
  const [xx,zz,w,d]=footprint(b),[u,v]=gateAt(b);
  rect(xx+.67,zz+.68,w+.5,d+.56,'#86a69b');rect(xx,zz,w,d,b.kind==='dorm'?'#bc7154':'#c38465');
  rect(xx,zz,w-1.9,d-2.32,b.kind==='gym'?'#f8f6ee':'#f1d5b6');
  if(gateDepth(b)){
   const [cx,cz]=pointAt(b,0,(gateDepth(b)-9)/2);
   rect(cx,cz,b.id==='d1'?33.4:gateDepth(b)-12.75,b.id==='d1'?gateDepth(b)-12.75:28,'#98c888');
   rect((cx+u)/2,(cz+v)/2,abs(u-cx)+4.73,abs(v-cz)+4.73,'#fff8de')
  }
  rect(u,v,turn(b)?3.4:6.2,turn(b)?6.2:3.4,'#fffcf6')
 }
 dot(85,-101,2.7,2.7,'#ba7334');dot(85,-101,1.34,1.34,'#ffe699');
 rect(79,-67.3,3.1,21.5,'#e7bc96');
 for(const s of [-1,1])for(const [z,d] of [[-56.305,14.31],[-41.375,9.67]])rect(73+s*3.18,z,2.12,d,'#bd755d');
 rect(73,-50,4.24,37.04,'#c2c2bb');
 rect(79,-52.16,3.38,11.73,'#f7f5ed');rect(73.79,-47.68,13.55,3.54,'#fffdf5');
 c.beginPath();c.moveTo(67,-47.68);c.lineTo(79,-47.68);c.lineTo(79,-57.92);c.strokeStyle='#bb7241';c.lineWidth=1.16;c.stroke();dot(40.7,-72.8,4.16,4.16,'#3592a4');
 let targetPlace=goal(),[gx,gz]=gateAt(targetPlace),g={x:gx,z:gz};if(gateDepth(targetPlace)&&Math.abs(localX(targetPlace,P.x))<19&&localZ(targetPlace,P.z)<gateDepth(targetPlace))g=targetPlace;
 if(!big){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#244956';c.font='bold 5px Microsoft YaHei';
  for(let s of spots)if(s.id!=='walk'){let [x,y]=s.levels?footprint(s):[s.x,s.z+(s.id==='zhuangyuan'?6.13:0)];if(dist(P.x,P.z,x,y)>8)c.fillText(s.name,x,y,31)}
  for(let a of walkers)if(a.mesh.visible&&abs(a.mesh.position.y-P.y)<1.5)dot(a.mesh.position.x,a.mesh.position.z,.9,.9,'#567b8999');
  let r=min(1,44/(dist(P.x,P.z,g.x,g.z)||1)),x=P.x+(g.x-P.x)*r,z=P.z+(g.z-P.z)*r;
  dot(x,z,3.3,3.3,'white');dot(x,z,2.37,2.37,'#ed8540');
 }
 if(big){c.restore();return}
 c.translate(P.x,P.z);c.rotate(-P.yaw);
 if(!big){c.beginPath();c.moveTo(0,0);c.arc(0,0,17,-PI*.68,-PI*.32);c.closePath();c.fillStyle='#126bba40';c.fill()}
 c.lineWidth=1.36;c.lineJoin='round';c.strokeStyle='#fff';c.fillStyle='#086c9d';c.beginPath();c.moveTo(0,-5.65);c.lineTo(4.12,4.33);c.lineTo(0,2.33);c.lineTo(-4.12,4.33);c.closePath();c.stroke();c.fill();c.restore();
 if(!big){c.fillStyle='#163648';c.beginPath();c.arc(w/2,23,18,0,TAU);c.fill();c.textAlign='center';c.fillStyle='#fff';c.font='bold 23px Arial';c.fillText('N',w/2,31)}
}
function modal(key,title,sub,html,small=true){
 if(listening.active())listening.stand();
 if(document.pointerLockElement)document.exitPointerLock();
 menu=key;resetMotion();$('panel').className=small?'small':'';$('overlay').hidden=false;
 $('title').textContent=title;$('sub').textContent=sub;$('content').innerHTML=html;$('content').scrollTop=0;
}
function closeMenu(){if(window.stopShots)window.stopShots();menu='';$('overlay').hidden=true;resetMotion()}
function btn(text,fn,cls='btn'){return '<button class="'+cls+'" onclick="'+fn+'">'+text+'</button>'}
// All shortcuts use the same landings as physical movement. From a stair
// approach the player only needs to walk forward to climb the first flight.
function readingSpot(){
 go('lib',1,2);[P.x,P.z]=pointAt(byId.lib,-4.71,-5.41);P.yaw=libYaw-.72;P.pitch=-.09;move(0);toast('图书馆 · 一楼阅览室')
}
function historySpot(index){
 const a=[
  [12.9,-54.48,0,1.70,-.002,'到北面沿平台下的通道去湖边'],
  [0,-32.68,0,0,.246,'沿南面大台阶上二楼，直行可到北梯'],
  [0,-61.25,H,0,-.122,'面向湖边，左手向西下楼，右手向东下楼'],
  [14.1,-61.25,0,PI/2,.153,'东梯口 · 向西上楼'],
  [-14.1,-61.25,0,-PI/2,.153,'西梯口 · 向东上楼'],
  [0,-65.74,0,PI,.085,'穿过平台下方可到架空层']
 ][index];if(!a)return;
 go('office');[P.x,P.z,P.y,P.yaw,P.pitch]=a;move(0);toast(a[5])
}
function historyButtons(){
 return '<div class="row wrap line">'+['一楼架空层','南侧大梯','北梯平台','东梯口','西梯口','北面通道'].map((label,j)=>btn(label,'historySpot('+j+')')).join('')+btn('参观校史展',"go('office',2,2)",'go')+'</div>'
}
function diningView(id,view){
 const b=byId[id];if(b?.kind!=='food'||!['stair','white','balcony','front','lunch'].includes(view))return;
 const sign=turn(b),side=id==='food2'?-1:1;
 if(view==='lunch'){
   go(id,1,1);P.yaw=sign>0?.706:.706-PI;P.pitch=-.025;move(0);toast(b.name+' · 一楼取餐窗');return
 }
 const shots={
   stair:[b.x+sign*4.85,b.z+side*21.12,0,side===1?0:PI,.21,'门旁外梯 · 向前上楼'],
   white:[b.x+sign*1.5,b.z+sign*22,0,sign*PI/2,.215,(sign>0?'南侧 · 向西上楼':'北侧 · 向东上楼')+'，走到顶再左转'],
   front:[b.x+sign*8.65,b.z+sign*26.4,0,sign>0?.624:.624-PI,.165,'左边的贴墙梯通往二楼'],
   balcony:[b.x+sign*1.54,b.z+sign*17.88,H,sign>0?-.045:PI-.045,-.013,'二楼外廊 · 向前走到中段可进餐厅']
 };
 const loc=shots[view];if(!loc)return;
 go(id);[P.x,P.z,P.y,P.yaw,P.pitch]=loc;updateLayer();move(0);toast(b.name+' · '+loc[5])
}
function mapMenu(id=goal().id){
 let html='<div class="row between" style="margin-bottom:10px"><span class="muted">从广场、湖畔或空中看校园</span><button class="go" onclick="aerialView()">3D 鸟瞰</button></div><div id="bigmap"><canvas width="1485" height="1247" id="atlas"></canvas>';
 for(let b of spots){
 let [cx,cz]=b.levels?footprint(b):[b.x,b.z],x=50+(cx+18)/4.31,z=50+(cz+83)/3.62;
 html+='<button class="marker '+(id===b.id?'selected':'')+'" style="left:'+x+'%;top:'+z+'%" onclick="mapMenu(\''+b.id+'\')">'+b.name+'</button>'
 }
 html+='<svg id="mapPlayer" aria-label="你的位置" viewBox="-16 -16 32 32" style="left:'+(50+(P.x+18)/4.31)+'%;top:'+(50+(P.z+83)/3.62)+'%;transform:translate(-50%,-50%) rotate('+(-P.yaw)+'rad)"><path d="M0 -14 11 11 0 6 -11 11Z" fill="#086c9d" stroke="white" stroke-width="2.8"/></svg>';
 let b=byId[id],where=inside(b)&&b===activeB?'当前在 '+activeF+' 楼':Math.round(METRE*dist(P.x,P.z,...gateAt(b)))+' 米';
 html+='</div><select id="pickPlace" aria-label="按名称选择地点" style="width:100%;border:1px solid #c3d6d3;border-radius:10px;background:#fff;padding:9px;margin:12px 0 0" onchange="mapMenu(this.value)">'+spots.map(s=>'<option value="'+s.id+'" '+(s===b?'selected':'')+'>'+s.name+(s.levels?' · '+s.levels+' 层':'')+'</option>').join('')+'</select><div id="mapctrl"  class="row between wrap"><div><strong>'+b.name+'</strong><div class="muted">'+b.note+' · '+where+'</div></div><div class="row wrap">'+btn('设为目标',"targetSite('"+id+"')")+btn(b.levels?'去楼前':'到这里',"go('"+id+"')",'go')+'</div></div>';
 if(id==='office')html+=historyButtons();
 if(id==='swan')html+='<div class="row wrap line">'+btn('喂鸭子','duckPond.start()','go')+'<span class="muted">南岸 · 让五只鸭子吃饱</span></div>';
 if(id==='lib')html+='<div class="row wrap line">'+btn('西偏南大门',"go('lib')")+btn('缺口圆楼俯瞰',"districtAir('library')")+btn('阅览室 · 书墙',"readingSpot()",'go')+'</div>';
 if(b.kind==='food'){
  const show=(text,v)=>btn(text,"diningView('"+b.id+"','"+v+"')");
  html+='<div class="row wrap line">'+btn(b.id==='food2'?'东门正面':'西门正面',"go('"+id+"')",'go')+show('楼梯全景','front')+show(id==='food2'?'南侧贴墙梯':'北侧贴墙梯','white')+show('门旁外梯','stair')+show('二楼外廊','balcony')+show('一楼取餐窗','lunch')+'</div>'
 }
 if(id==='westNorth'||id==='westSouth')html+='<div class="row wrap line"><span class="muted">直达球场</span>'+westPitches.filter(q=>q.id===id).map(q=>btn(q.number+' 号场','toPitch('+q.number+')')).join('')+'</div>';
 if(id==='zhuangyuan')html+='<div class="row wrap line">'+btn('白拱正面','archStart(0)','go')+btn('从⑦楼出发','archStart(1)')+btn('从高三楼出发','archStart(2)')+'</div>';
 if(isSeniorBlock(b)||id==='lab')html+='<div class="row wrap line">'+btn('查看状元廊',"mapMenu('zhuangyuan')")+'</div>';
 if(isSeniorBlock(b))html+='<div class="row wrap line">'+btn('楼外 · 高考倒计时','seniorBoard.show()','go')+btn('调日期','seniorBoard.config()')+'</div>';
 if(b.levels)html+='<div class="row wrap" style="margin-top:12px"><span class="muted">直达走廊</span>'+Array.from({length:b.levels},(_,i)=>btn(i+1+' 楼',"go('"+id+"',"+(i+1)+")")).join('')+'</div>';
 modal('map','校园地图','点选地点查看楼层。蓝色箭头是你，建筑位置及楼层为游戏示意。',html,false);paintMap($('atlas'),true);
 const arrow=$('mapPlayer'),box=$('bigmap');
 for(const label of box.querySelectorAll('.marker')){
  if(label.textContent.startsWith('西区'))label.dataset.brief=label.textContent[2]+'篮球场';
  else if(/^[ABC]栋/.test(label.textContent))label.dataset.brief=label.textContent[0]+'栋'+label.textContent[2]+'宿';
  else if(label.textContent.startsWith('教工宿舍'))label.dataset.brief='教'+label.textContent[4]+(label.textContent[5]||'');
  else if(label.textContent.length>=5)label.dataset.brief=label.textContent.replace('⑦实验楼','实验');

 }
 const w=box.clientWidth,h=box.clientHeight,context=$('atlas').getContext('2d');
 const busy=[{x:parseFloat(arrow.style.left)*w/100,y:parseFloat(arrow.style.top)*h/100,w:arrow.clientWidth||22,h:arrow.clientHeight||22}];
 const tags=Array.from(box.querySelectorAll('.marker')).map((el,i)=>({el,x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight,i}));
 // Place labels close to each point without covering another touch target.
 context.save();context.scale($('atlas').width/w,$('atlas').height/h);
 context.lineWidth=1;context.strokeStyle='#205660b0';
 // Give the selected arch priority in the crowded gap between the two buildings.
 if(id==='zhuangyuan')tags.sort((a,b)=>(spots[b.i]===byId.zhuangyuan)-(spots[a.i]===byId.zhuangyuan));
 for(const tag of tags){
   const {el,x,y,w:W,h:H}=tag;
   const accept=(u,v)=>u>=W*.5+1&&u<=w-W*.5-1&&v>=H*.5&&v<=h-H*.5&&busy.every(b=>abs(u-b.x)>=(W+b.w)*.5+2||abs(v-b.y)>=(H+b.h)*.5+2);
   let u=x,v=y,found=accept(x,y);
   for(let r=1;!found&&r<100;r++){
    for(let j=0;j<24;j++){
     const a=j*TAU/24,xx=x+sin(a)*r,yy=y+cos(a)*r;
     if(accept(xx,yy)){u=xx;v=yy;found=true;break}
    }
   }
   busy.push({x:u,y:v,w:W,h:H});
   if(u!==x||v!==y){
     el.style.left=u/w*100+'%';el.style.top=v/h*100+'%';
     context.beginPath();context.moveTo(x,y);context.lineTo(u,v);context.stroke();
     if(spots[tag.i]===byId.zhuangyuan){
      context.fillStyle='#be5d27';context.beginPath();context.arc(x,y,3.4,0,TAU);context.fill()
     }
   }
 }
 context.restore()
}
function archStart(end){
 closeMenu();manual=byId.zhuangyuan;
 const [x,z,yaw,pitch,text]=[
  [73,-35.35,0,.098,'前方白拱下是状元廊'],
  [63.4,-47.68,-PI/2,.048,'沿白拱向东，左转进入高三楼连廊'],
  [85,-57.92,PI/2,.042,'出①楼后左转，走到白拱下再右转']
 ][end];
 Object.assign(P,{x,z,y:0,yaw,pitch});updateLayer();move(0);toast(text)
}
function targetSite(id){manual=byId[id];closeMenu();toast('已标记 '+manual.name+' · 小地图上的橙色圆点')}
function galleryHelp(){
 if(P.x>75){modal('gallery','高三连廊','两栋高三楼西侧的连廊贯通各层。','<div class="card">往南是①高三楼，往北是②高三楼。沿一楼连廊向南走到底，右转穿过白色状元廊可以到⑦实验楼东。</div>'+btn('继续走','closeMenu()'));return}
 const current=Math.round(P.y/H)+1;
 modal('gallery','教学连廊 · '+current+' 楼','沿廊道走到楼牌前，再转入走廊。','<div class="card"><h3>从校门往湖边</h3><p>从南门朝湖边看，广场左侧是⑤⑥高一楼，右侧是③④高二楼。沿两侧连廊往里直走可达东西实验楼，在尽头向广场中间转，可进入中间楼。一楼是架空层，二楼为校史展。</p><p>'+(current>4?'中间建筑设有四层，请先下到四楼。':'在中间建筑转入横向走廊，可以走到广场对面。')+'</p></div>'+btn('继续走','closeMenu()','go'))
}
function floorMenu(id){
 let b=byId[id],f=b===activeB?activeF:1;
 let html='<div class="floors">'+Array.from({length:b.levels},(_,i)=>btn(i+1+' 楼<span>'+(i+1===f?'当前楼层':b.id==='office'&&i===0?'架空层':b.id==='a'&&i===0?'102 – 103':(i+1)+'01 – '+(i+1)+'04')+'</span>',"go('"+id+"',"+(i+1)+")",'floor '+(i+1===f?'active':''))).join('')+'</div>';
 if(id==='office')html+=historyButtons();
 html+='<h3>'+((id==='office'&&f===1)?'一楼为开放通道':'这一层')+'</h3><div class="row wrap">'+CX.map((_,j)=>!hasRoom(b,f,j+1)?'':btn(roomName(b,f,j+1),"go('"+id+"',"+f+","+(j+1)+")")).join('')+'</div><br>'+btn('回到楼外',"go('"+id+"')")+' '+btn('校园地图',"mapMenu('"+id+"')");
 if(id==='zhuangyuan')html+='<div class="row wrap line">'+btn('白拱正面','archStart(0)','go')+btn('从⑦楼出发','archStart(1)')+btn('从高三楼出发','archStart(2)')+'</div>';
 if(isSeniorBlock(b)||id==='lab')html+='<div class="row wrap line">'+btn('查看状元廊',"mapMenu('zhuangyuan')")+'</div>';
 if(isSeniorBlock(b))html+=btn('查看高三连廊','galleryHelp()')+btn('高考倒计时','seniorBoard.show()','go');
 if(isWing(b))html+='<p class="muted">'+(b===byId.a&&f===1?'一楼中央架空，102、103 教室靠近左右楼梯。':'')+'沿走廊往广场内侧可进入教学连廊。'+(f===5?'去校史展请先下到四楼。':'')+'</p>'+btn('查看连廊方向','galleryHelp()');
 modal('floor',b.name+' · '+f+' 楼',id==='office'?'南面大梯通往二楼。从二楼中间穿到北面，平台向东、西两边下楼。':b.kind==='gym'?'南北两侧都有楼梯，沿台阶向西上二楼。':b.kind==='food'?(b.id==='food2'?'南侧贴墙梯从东向西上楼。走到顶，沿二楼外廊回餐厅。':'北侧贴墙梯从西向东上楼。走到顶，沿二楼外廊回餐厅。'):'楼梯在走廊两端。面向梯间，右侧上楼、左侧下楼。也可以选择楼层直接到达。',html)
}
function timetableNotice(saved,text){
 const el=$('timetableNote');
 el.textContent=saved?text:'浏览器无法保存更改，当前设置仅在本次游戏内有效。';
 el.style.color=saved?'#0b7064':'#a74231'
}
function pickYear(year,d){
 const saved=changeSchoolYear(year);
 scheduleMenu(d);
 if(!saved)timetableNotice(false)
}
function pickWeek(custom,d){
 const saved=useCustomWeek(custom);
 scheduleMenu(d);
 if(!saved)timetableNotice(false)
}
function scheduleMenu(d=day){
 const p=yearProfile(),hasCustom=!!yearSchedule().custom;
 const label=p.name+' · '+(edited?'自定义':'示例');
 const hint=edited?'各年级单独保存。切回示例课表时，会保留这里的修改。':
  (hasCustom?'这份示例不会覆盖已保存的课表。点“我的课表”即可切回。':'课程和时刻为游戏示例，可按自己的作息调整。');
 const home=byId[p.school].name+' '+p.level+'0'+p.room+'　·　'+byId[p.dorm].name+' '+p.dormLevel+'0'+p.dormRoom;
 const choice=(name,action,chosen)=>'<button type="button" aria-pressed="'+chosen+'" onclick="'+action+'">'+name+'</button>';
 let html=`<style>
 .weekbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
 .weekbar>div{display:flex;align-items:center;background:#e6efed;border-radius:12px;padding:3px;gap:2px}
 .weekbar button{flex:1;white-space:nowrap;padding:7px 16px;border-radius:9px;color:#325560;background:transparent;font-size:14px;font-weight:700}
 .weekbar button[aria-pressed=true]{background:#126f68;color:white;box-shadow:0 2px 4px #214d4e24}
 .weekbar>div+div button[aria-pressed=true]{background:white;color:#09655c}
 #weekCard{padding:12px 14px;margin-bottom:12px}
 #weekCard b{display:block;margin:9px 0 1px;font-size:14px;line-height:1.55;color:#28545e}
 #weekDays{margin-bottom:10px;gap:4px}#weekDays button{min-width:0}
 #weekTools button{white-space:nowrap}
 #weekItems{margin:10px 0}.course strong{overflow-wrap:anywhere}
 @media(max-width:530px){
  #weekCard{padding:9px}#weekCard b{font-size:13px}
  .weekbar{gap:5px}.weekbar>div{flex-grow:1}
  .weekbar button{padding:7px 4px;font-size:13px}
  #weekTools{gap:4px}#weekTools button{padding:9px 7px;font-size:13px;flex-grow:1}
 }
 @media(max-width:600px){
  #weekItems .course{grid-template-columns:91px minmax(0,1fr) 65px;row-gap:0;padding:7px 3px}
  #weekItems .course .muted{display:block;grid-column:2;grid-row:2;font-size:11px}
  #weekItems .course .time,#weekItems .course .btn{grid-row:1/3}
  #weekItems .course .btn{grid-column:3;padding:7px 4px;white-space:nowrap}
  #weekItems .course strong{grid-column:2;grid-row:1;font-size:13px}
 }
 </style>`;
 html+='<div id="weekCard" class="card"><div class="weekbar"><div role="group" aria-label="年级">'+
  schoolYears.map((item,i)=>choice(item.name,'pickYear('+(i+1)+','+d+')',i+1===schoolYear)).join('')+
  '</div><div role="group" aria-label="课表类型">'+choice('示例课表','pickWeek(false,'+d+')',!edited)+choice('我的课表','pickWeek(true,'+d+')',edited)+'</div></div>'+
  '<div class="classLink"><button id="openClass" onclick="homeroom.open()"><strong>我的班级</strong><span>'+esc(formName(p))+'　›</span></button><button class="btn" onclick="homeroom.enter(true)">坐下听课</button></div><b>'+home+'</b><div id="timetableNote" role="status" class="muted">'+hint+'</div></div>';
 html+='<div id="weekDays" class="tabs row">'+daynames.map((t,i)=>btn(t,'scheduleMenu('+i+')',i===d?'active':'')).join('')+'</div>';
 html+='<div id="weekTools" class="row wrap between">'+btn('调整时间','clockMenu('+d+')')+btn('编辑作息与课程','editMenu('+d+')')+btn('前往当前地点','jumpNow()','go')+'</div><div id="weekItems">';
 const current=now();
 week[d].forEach((it,i)=>{
  const b=byId[it.place],dst=destination(b,it);
  html+='<div class="course '+(day===d&&it===current?'here':'')+'"><span class="time">'+fmt(it.a)+' – '+(it.b===1440?'24:00':fmt(it.b))+'</span><strong>'+esc(it.name)+'</strong><span class="muted">'+b.name+(b.levels?' '+dst.level+'0'+dst.room:'')+'</span>'+btn('快进至此','skip('+d+','+i+')')+'</div>'
 });
 html+='</div><div class="muted">选择周几可预览当天安排。点“快进至此”切换到该时段，周五结束后回到周一。</div>';
 modal('time','一周课表 · '+label,'游戏时间 '+daynames[day]+' '+fmt(time)+'　打开面板时游戏暂停',html,false)
}
function clockMenu(d=day,settingsEntry=false){
 const list=daynames.map((t,i)=>'<option value="'+i+'" '+(i===d?'selected':'')+'>'+t+'</option>').join('');
 const html='<div class="card"><div class="row" style="gap:14px"><label style="flex:1"><b>星期</b><select aria-label="星期" id="campusWeekday" style="display:block;width:100%;margin-top:6px;height:44px">'+list+'</select></label>'+
  '<label style="flex:1"><b>时分</b><input id="campusClock" aria-label="时分" type="time" step="60" required value="'+fmt(time)+'" style="display:block;width:100%;margin-top:6px;height:44px"></label></div>'+
  '<div class="muted" style="margin-top:12px">可调至周一到周五的任意时刻。位置、课表和成长记录保持不变，导航将跟随新日程。</div>'+
  '<div class="row wrap" style="margin:12px 0">'+[['早读前','06:50'],['午饭','11:45'],['黄昏','18:20'],['亮灯后','19:35']].map(([t,v])=>btn(t+' · '+v,"$('campusClock').value='"+v+"'")).join('')+'</div>'+
  '<div id="clockError" role="alert" style="color:#a74231"></div></div>'+
  '<div class="row between">'+btn('取消',settingsEntry?'settings()':'scheduleMenu('+d+')')+btn('应用时间','applyCampusTime()','go')+'</div>';
 modal('clock','调整游戏时间','当前为 '+daynames[day]+' '+fmt(time)+'　·　'+yearProfile().name,html)
}
function applyCampusTime(){
 const d=Number($('campusWeekday').value),minutes=$('campusClock').valueAsNumber/60000;
 if(!setCampusTime(d,minutes)){$('clockError').textContent='请选择星期并填入 00:00 至 23:59 的有效时间。';return}
 closeMenu();toast(daynames[day]+' '+fmt(time)+' · '+(now().a>time?'下一项　':'')+now().name)
}
function jumpNow(){let b=byId[now().place],d=destination(b);go(b.id,d.level,d.room)}
function skip(d,i){if(!setCampusTime(d,week[d]?.[i]?.a))return;closeMenu();bell();toast(daynames[day]+' '+fmt(time)+' · '+now().name)}
function roomOptions(it){
 const b=byId[it.place],d=destination(b,it);
 if(!b.levels)return '<option value="0">室外</option>';
 let html='';
 for(let f=1;f<=b.levels;f++)for(let r=1;r<=CX.length;r++)if(hasRoom(b,f,r))
  html+='<option value="'+(100*f+r)+'" '+(d.level===f&&d.room===r?'selected':'')+'>'+f+'0'+r+'</option>';
 return html
}
function updateRooms(el){
 const list=el.nextElementSibling;
 list.innerHTML=roomOptions({place:el.value});list.disabled=!byId[el.value].levels
}
function editRow(it){
 return '<div class="editRow" data-follow-home="'+(it.followHome?'1':'0')+'"><input aria-label="开始时刻" type="time" value="'+fmt(it.a)+'"><input aria-label="结束时刻" type="time" value="'+fmt(it.b)+'"><input aria-label="课程名称" maxlength="14" value="'+esc(it.name)+'"><select aria-label="地点" onchange="this.parentElement.dataset.followHome=0;updateRooms(this)">'+spots.map(s=>'<option value="'+s.id+'" '+(it.place===s.id?'selected':'')+'>'+s.name+'</option>').join('')+'</select><select aria-label="楼层及房号" onchange="this.parentElement.dataset.followHome=0" '+(byId[it.place].levels?'':'disabled')+'>'+roomOptions(it)+'</select>'+btn('×','this.parentNode.remove()','close danger')+'</div>'
}
function editMenu(d){
 const custom=yearSchedule().custom;
 const note=custom?'已载入这个年级的自定义内容。':'将以这个年级的示例为底稿。';
 const controls='<div style="position:sticky;top:0;z-index:1;background:#f7faf8;padding:0 0 8px"><div class="row between wrap">'+
  btn('＋ 添加时段','addRow()')+btn('还原当天示例','resetDay('+d+')')+btn('取消','scheduleMenu('+d+')')+btn('保存当天','saveDay('+d+')','go')+
  '</div><div id="notice" role="status" style="font-size:13px"></div></div>';
 const rows='<div id="rows">'+(custom||week)[d].map(editRow).join('')+'</div>';
 modal('edit','编辑'+yearProfile().name+' · '+daynames[d]+'作息',note+'保存只更新当天。楼层和房号可选，结束时间 00:00 代表当天 24:00。',controls+rows,false);installCourses()
}
function addRow(){
 $('rows').insertAdjacentHTML('beforeend',editRow({a:360,b:380,name:'晨练',place:'track'}));
 $('rows').lastElementChild.scrollIntoView({block:'nearest'})
}
function resetDay(d){
 $('rows').innerHTML=defaults()[d].map(editRow).join('');
 $('notice').textContent='已填入'+yearProfile().name+'示例。点“保存当天”后才会替换当天的自定义安排。';
 $('content').scrollTop=0
}
function saveDay(d){
 const parsed=[...document.querySelectorAll('#rows .editRow')].map(row=>{
  const [a,b,c,p,loc]=row.children;
  const slot={a:a.valueAsNumber/60000,b:b.value==='00:00'?1440:b.valueAsNumber/60000,
   name:c.value.trim(),place:p.value,level:floor(loc.value/100),room:loc.value%100};
  const site=byId[slot.place];
  if(site?.kind==='school')slot.followHome=row.dataset.followHome==='1'&&isHomeRoom(site,slot.level,slot.room);
  return slot
 }).sort((a,b)=>a.a-b.a);
 if(!validSchoolDay(parsed)){
  $('notice').textContent='请至少保留一个时段，填全时间与名称，确认起止顺序正确且时段没有重叠。';return
 }
 const current=yearSchedule();
 current.custom??=defaults();
 current.custom[d]=parsed;
 const saved=useCustomWeek(true);
 scheduleMenu(d);
 timetableNotice(saved,'已保存'+yearProfile().name+daynames[d]+'的自定义课表。切换年级后仍会保留。')
}
function setCampusPace(clock,s){
 if(clock&&TIME_RATES.includes(s)){rate=s;putItem('dayPace',s)}
 if(!clock&&WALK_SPEEDS.includes(s)){walkSpeed=s;putItem('walkPace',s)}
 settings()
}
// Credits are opened explicitly. Nothing in this view changes access or progress.
function authorCard(){
 const privateCode=document.getElementById('campusAuthorCode');
 const gallery=document.querySelector('meta[name="campus-album"]');
 return '<div class="diaryCredit"><div><strong>校园日记</strong><span>作者 规7.　·　免费游玩</span></div><div class="row wrap">'+
  (gallery?'<a href="'+gallery.content+'" class="btn" target="_blank" rel="noopener">校园影集</a>':'')+
  btn(privateCode?'自愿打赏':'作者的话','authorNote()','btn authorLink')+'</div></div>'
}
function authorNote(){
 const privateCode=document.getElementById('campusAuthorCode');
 const note='<article class="diaryNote"><h3>下课了，一起走吧。</h3>'+
  '<p>从⑤楼走过连廊，到饭堂替朋友留个座，再绕去天鹅池看一眼晚霞。那些上学时绕过的远路，后来倒成了最想再走一次的路。</p>'+
  '<p>谢谢你来逛一中。愿你在这里碰见一个熟悉的瞬间。</p><footer>规7.</footer></article>';
 const actions='<div class="row wrap authorActions">'+btn('继续游戏','closeMenu()','go')+
  (privateCode?btn('当面打赏','showAuthorCode()'):'')+btn('返回设置','settings()')+'</div>';
 modal('author','校园日记','完整游戏免费，所有内容均可直接体验。',note+actions);
}
function showAuthorCode(){
 const code=document.getElementById('campusAuthorCode');
 if(!code||menu!=='author')return;
 modal('author','自愿支持 · 规7.','面对面打赏 · 金额自选',
  '<div class="authorPreview"><div id="privateCode"></div><div><p>游戏完全免费。自愿支持不会解锁额外内容或改变进度。</p>'+
  '<p class="muted">仅限当面使用，请勿转发收款码。</p><div class="row wrap">'+btn('继续游戏','closeMenu()','go')+btn('返回','authorNote()')+'</div></div></div>');
 $('privateCode').append(code.content.cloneNode(true))
}
function settings(){
 const stats=[['学习',progress.study],['活力',progress.health],['交友',progress.social],['校园卡','¥'+progress.card],['到访楼栋',progress.visited.filter(s=>byId[s]?.levels).length+'/'+sites.length]];
 const speedChoices=TIME_RATES.map(s=>btn(s===1?'1× 实时':s?s+'×':'暂停','setCampusPace(true,'+s+')',s===rate?'go':'btn')).join('');
 const walkChoices=WALK_SPEEDS.map((s,i)=>btn(['散步','自然步行','快走','原版步速'][i],'setCampusPace(false,'+s+')',s===walkSpeed?'go':'btn')).join('');
 const paceHint=rate?'现实 1 分钟，校园里过去 '+(rate===.5?'30 秒':rate+' 分钟')+'。':'校园时钟已暂停，可以自由走动。';
 const html=turnPanel()+authorCard()+schoolMusic.card()+idCard()+classLink()+weatherSettings()+'<div class="statbox">'+stats.map(([k,v])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div>'+
 '<div class="card"><strong>游戏时间</strong><div class="row wrap line">'+speedChoices+'</div><p class="muted">'+paceHint+' 上课、吃饭和休息会单独推进时间。</p><strong>步行速度</strong><div class="row wrap line">'+walkChoices+'</div><p class="muted">步行每秒 '+walkSpeed+' 米，按住奔跑每秒 '+runPace()+' 米。设置会自动保存。</p>'+frameOptions()+'<div class="row wrap line">'+btn(sound?'音效已开':'音效已关','sound=!sound;initSound();settings()')+btn(graphic?'标准画质':'流畅画质','switchGraphics();settings()')+btn('回到起点',"go('walk')")+'</div><div class="row wrap" style="padding-top:12px">'+btn('调整时间','clockMenu(day,true)')+btn('高考倒计时','seniorBoard.config()')+btn('下一时段','nextSlot()')+btn('查看课表','scheduleMenu()','go')+'</div></div>'+
 '<div class="card"><h3>怎样逛校园</h3><p>按 WASD 行走，按住 Shift 跑步，按空格跳跃，落地后可以再次起跳。移动鼠标直接转头，移到界面或菜单上暂停转头。也可改为按住拖动。按 E 与附近的同学、房间或楼梯互动。按 M 打开地图，T 查看课表，H 打开这里，Esc 退出面板。</p><p>课表可切换高一、高二和高三，每个年级可单独编辑。点日程卡直接前往当前地点。走到走廊任一端，从梯间右侧上楼，在平台转身走另一段。</p><p>手机横屏用左侧摇杆走路、滑动右侧看四周，点「跳跃」可以边走边跳。进入房间后点互动提示。学习、吃饭、午休和运动会推进游戏时间。</p><span class="muted">本机保存课程修改、成长记录和校园卡。重新打开时从周一早晨出发。</span></div>'+
 '<div class="card muted"><h3>校园原型与资料</h3><p>以广东省阳江市第一中学城南高中部为背景。参照校园分布图和航拍，搭建教学连廊、中心湖、两座饭堂和宿舍区。前后座用来区分游戏中的入口。状元廊按白拱照片与卫星图摆放，首层通行路线、各处尺寸、假山与亭子点位均为推定。楼栋位置、楼层、室内格局、校服、人物和日程均为游戏设计，未经学校核实，不能作为现实导览或上课依据。</p><a href="https://www.sohu.com/a/146065617_689062" target="_blank" rel="noopener">招生简章</a><a href="https://yj.bendibao.com/news/2023718/7481.shtm" target="_blank" rel="noopener">新生报到</a><a href="https://static.nfnews.com/content/202506/11/c11387428.html?enterColumnId=2214" target="_blank" rel="noopener">校园景观</a><a href="https://pc.nfnews.com/83/2381918.html" target="_blank" rel="noopener">课堂报道</a></div>';
 modal('settings','阳江一中 · 校园日记','第一人称校园生活模拟　/　体验版',html)
}
function nextSlot(){
 let i=week[day].findIndex(v=>v.a>time);if(i<0)skip((day+1)%5,0);else skip(day,i)
}
function taskMenu(){
 const b=goal(),f=destFloor(b),t=now(),active=!manual;
 modal('task',active?t.name:'地图标记',destText()+' · '+navigation().text,
 '<div class="card">'+(active?'<h3>'+daynames[day]+'　'+fmt(t.a)+' – '+(t.b===1440?'24:00':fmt(t.b))+'</h3><p>'+(t.a>time?'还有 '+Math.ceil(t.a-time)+' 分钟开始。':'当前活动还有 '+Math.ceil(t.b-time)+' 分钟。')+(b.levels?'走到楼梯口可按 E 选层，进房间后按 E 互动。':'到达后按 E 互动。')+'</p>':'<p>在小地图上找到橙色圆点，朝它走。</p>')+
 '<div class="row wrap">'+btn('查看地图',"mapMenu('"+b.id+"')")+btn('直接前往',active?'jumpNow()':"go('"+b.id+"')",'go')+btn(active?'下一时段':'取消标记',active?'nextSlot()':'manual=null;closeMenu()')+'</div></div>')
}
function result(text,minutes=0,learn=0,sport=0,friend=0,cost=0,event=''){
 if(progress.card<cost){toast('校园卡余额不足');return}
 const award=awardStage(event),invite=event?settleInvite(event):'',stamp=event==='lesson'?term.study():'',note=bondEvent(event),work=hwClass(event,now().name),story=youth.note(event);
 if(award||invite||note||stamp||work||story)text=[award||invite?'':text,award,invite,note,stamp,work,story].filter(Boolean).join('　');
 progress.study+=learn;progress.health+=sport;progress.social+=friend;progress.card-=cost;save();closeMenu();advance(minutes,false);tone(659,.22,0,.035);tone(880,.23,.1,.025);
 toast(text+(learn?'　学习 +'+learn:'')+(sport?'　活力 +'+sport:'')+(friend?'　交友 +'+friend:'')+(cost?'　余额 ¥'+progress.card:''))
}
// Save identities only. Resolve destinations and rewards from the game data.
const friendBoard=(()=>{
 const offers=[
  {id:'lunch',event:'meal',title:'一起吃饭',place:'food',level:1,room:2,
   ask:'我在靠窗那桌留了个位。今天想吃番茄炒蛋，你呢？',step:'刷校园卡点一份餐，记得留点余额。',done:'给你留了个鸡蛋！'},
  {id:'hoops',event:'basket',title:'打篮球',place:'court',
   ask:'球我带了。你投五个，我给你捡球，投完换我。',step:'完成一轮五球投篮，进几个都算。',done:'下回试试从底角投！'},
  {id:'reading',event:'lesson',title:'去图书馆自习',place:'lib',level:2,room:2,
   ask:'我把上周的错题本带来了。咱俩各看一页，等会儿交换一下？',step:'到二楼 202，完成一次自习或课堂练习。',done:'这题我终于想通了。'},
  {id:'sprint',event:'run',title:'陪我练起跑',place:'track',
   ask:'上回我光顾着看旁边，起跑慢了半拍。你陪我再跑一趟吧。',step:'完成一次 100 米短跑。',done:'这次咱俩都冲过线啦！'},
  {id:'fountain',event:'visit',title:'去湖边听水声',place:'swan',
   ask:'上次路过太赶，只看清了最上面那只白鸟。一起去天鹅池数一数？',step:'在天鹅池边选择「看天鹅喷泉」。',done:'原来水边还藏着一只！'},
  {id:'nap',event:'rest',title:'午睡前互相提醒',home:'dorm',
   ask:'我拉窗帘，你帮忙定个闹钟。睡醒了咱们一起下楼。',step:'进约好的寝室，选择小睡 30 分钟。',done:'睡醒啦，别忘了带水杯。'},
  {id:'swimming',event:'swim',title:'一起游 25 米',place:'pool',
   ask:'今天先别比速度。我在岸边给你数划了几次水。',step:'游完一趟 25 米自由泳。',done:'最后几下节奏好稳！'},
  {id:'review',event:'lesson',title:'交换课堂笔记',home:'school',
   ask:'黑板右边那道题我少抄了一步，能借你的笔记对照一下吗？',step:'回约好的教室，完成一次学习。',done:'找到了，我漏了个负号！'},
  {id:'supper',event:'meal',title:'晚饭坐一桌',place:'food2',level:1,room:2,
   ask:'我从西门那边绕过来，先去占座。吃完给你讲今天体育课的趣事。',step:'到第一饭堂一楼 102，刷卡用餐。',done:'那颗球真飞进了老师的帽子里。'}
 ];
 const sports=['basket','run','swim'];
 let rotation=0;
 const count=()=>Number.isSafeInteger(progress.inviteCount)&&progress.inviteCount>0?progress.inviteCount:0;
 const offset=()=>day*2+Math.floor(time/120)+count();
 function resolve(data){
  if(!data||!Number.isSafeInteger(data.actor)||data.actor<0)return null;
  const offer=offers.find(q=>q.id===data.id);
  if(!offer)return null;
  const profile=yearProfile(data.year)||yearProfile();
  let {place,level=0,room=0}=offer;
  if(offer.home==='dorm'){place=profile.dorm;level=profile.dormLevel;room=profile.dormRoom}
  if(offer.home==='school'){place=profile.school;level=profile.level;room=profile.room}
  const site=byId[place];
  if(!site)return null;
  const name=names[data.actor%names.length],bonus=offer.event==='lesson'?'study':sports.includes(offer.event)?'health':null;
  return {...offer,actor:data.actor,name,place,level,room,bonus,site,
   where:site.name+(level?' · '+level+'0'+room:''),
   reward:bonus?'交友 +2　'+(bonus==='study'?'学习':'活力')+' +1':'交友 +3'}
 }
 function current(){return resolve(progress.invite)}
 function card(q,active=false){
  const id=offers.findIndex(t=>t.id===q.id);
  const actions=active?
   btn(sports.includes(q.event)?'前往并开始':'直达约定地点','friendBoard.travel()','go')+
   btn('追踪地点','friendBoard.track()')+btn('放弃','friendBoard.cancel()'):
   btn(current()?'改约这位同学':'接受邀请','friendBoard.accept('+id+','+q.actor+')','go');
  return '<div class="card friendCard'+(active?' promise':'')+'"><div class="row wrap between"><strong>'+
   esc(q.name)+' · '+q.title+'</strong><small>'+esc(q.where)+'</small></div>'+
   '<p>“'+(active?reminder(q):q.ask)+'”</p><div class="muted">'+q.step+'</div>'+
   '<div class="row between wrap"><small>奖励　'+q.reward+'</small><div class="row wrap">'+actions+'</div></div></div>'
 }
 function reminder(q){
  if(atDestination(q))return ['你来了！正好，我刚放下书包。','来得正好，咱们开始吧。'][q.actor%2];
  return ['好呀！我先过去，到那儿见。','说定了，我在那边等你。','我把书包收拾一下，待会儿见！'][q.actor%3]
 }
 const styles='<style>.friendCard{padding:13px 15px}.friendCard.promise{background:#eaf7f2;border-color:#86bfb1}.friendCard p{font-size:15px;margin:7px 0 4px}.friendCard small{font-size:12px;color:#226b64}.friendCard .muted{margin-bottom:10px}.friendCard button{padding:7px 11px}.friendCard strong{font-size:16px}.friendCard .row{gap:6px}</style>';
 function list(){
  const active=current(),shift=offset()+rotation;
  let html=styles+(active?card(active,true):'');
  html+='<div class="row between" style="margin:4px 0 10px"><strong>同学邀请板</strong>'+btn('换一批','friendBoard.rotate()')+'</div>';
  const choices=offers.filter(t=>t.id!==active?.id);
  for(let j=0;j<3;j++){
   const offer=choices[(shift*3+j)%choices.length];
   let actor=(5*shift+3*j)%names.length;
   if(names[actor]===active?.name)actor=(actor+1)%names.length;
   html+=card(resolve({id:offer.id,actor,year:schoolYear}))
  }
  const last=resolve(progress.lastInvite);
  if(last)html+='<div class="muted">上次和'+esc(last.name)+' · '+last.title+'　“'+last.done+'”</div>';
  modal('invitations',active?'约好了 · '+active.name:'同学的邀请','已赴约 '+count()+' 次　·　完成约定的互动即可领奖。',html)
 }
 function accept(index,actor,confirmed=false){
  const record={id:offers[index]?.id,actor,year:schoolYear},q=resolve(record),old=current();
  if(!q)return list();
  if(old&&!confirmed){
   modal('invitations','改约'+q.name+'？','原来的约定会取消。','<div class="card">原约定　'+esc(old.name)+' · '+old.title+
    '<br>新约定　'+esc(q.name)+' · '+q.title+'</div><div class="row wrap">'+btn('保留原约定','invitations()')+
    btn('确认改约','friendBoard.accept('+index+','+actor+',true)','go')+'</div>');return
  }
  progress.invite=record;manual=q.site;save();
  modal('invitations','说定了 · '+q.name,'已在小地图标记 '+q.where,styles+card(q,true)+
   '<div class="row wrap">'+btn('自己走过去','closeMenu()')+btn('查看邀请板','invitations()')+'</div>')
 }
 function cancel(confirmed=false){
  const q=current();if(!q)return list();
  if(!confirmed){
   modal('invitations','取消这次约定？',q.name+' · '+q.title,'<div class="card">这次先不去了，下回再约。</div>'+
    '<div class="row wrap">'+btn('保留约定','invitations()')+btn('确认放弃','friendBoard.cancel(true)','btn danger')+'</div>');
   return
  }
  if(manual===q.site)manual=null;
  delete progress.invite;save();list()
 }
 function track(){
  const q=current();if(!q)return list();
  manual=q.site;closeMenu();toast(q.name+'约你去'+q.where+'　'+q.step)
 }
 function travel(){
  const q=current();if(!q)return list();
  if(sports.includes(q.event))return playSport(q.event);
  go(q.place,q.level,q.room);toast(q.name+'在等你　'+q.step)
 }
 function atDestination(q){
  if(q.level)return activeB===q.site&&activeF===q.level&&roomAt(activeB)===q.room;
  if(Math.abs(P.y)>.3)return false;
  switch(q.event){
   case 'basket':return Math.abs(P.x-132)<18&&Math.abs(P.z-16)<32;
   case 'swim':return Math.abs(P.x-162)<11&&Math.abs(P.z-36.5)<28;
   case 'run':return Math.abs(P.x-FIELD[0])<33&&Math.abs(P.z-14)<54;
   case 'visit':return dist(P.x,P.z,40.7,-72.8)<8.72;
   default:return false
  }
 }
 function settle(event){
  const q=current();
  if(!q||q.event!==event||!atDestination(q))return '';
  progress.lastInvite=progress.invite;delete progress.invite;
  progress.inviteCount=count()+1;
  progress.social+=q.bonus?2:3;
  if(q.bonus)progress[q.bonus]++;
  if(manual===q.site)manual=null;
  save();
  return q.name+'说“'+q.done+'”　'+q.reward
 }
 function talk(w){
  const active=current(),same=active?.actor===w.i;
  const offer=offers[(w.i+day+count())%offers.length];
  const q=same?active:resolve({id:offer.id,actor:w.i,year:schoolYear});
  const last=resolve(progress.lastInvite);
  const greeting=same?'还记得我们的约定吗？':last?.actor===w.i?'上次和你碰面挺开心的，今天还约吗？':
   time<480?'早呀！刚才在楼梯口就看见你了。':time>=1110?'晚自习前还有空吗？':'刚好遇到你，想跟你商量件事。';
  modal('chat',w.name+'同学',greeting,styles+card(q,same)+'<div class="row wrap">'+
   btn('聊一会儿','finishChat('+w.i+')')+btn('看邀请板','invitations()')+btn('回头见','closeMenu()')+'</div>')
 }
 return {current,list,talk,accept,cancel,track,travel,settle,rotate(){rotation++;list()}}
})();
function currentInvite(){return friendBoard.current()}
function invitations(){friendBoard.list();$('content').insertAdjacentHTML('afterbegin','<div class="row between card"><b>室友约你去拿外卖</b>'+btn('去看看','openTakeout()')+'</div>')}
function settleInvite(event){return friendBoard.settle(event)}
function chat(w){friendBoard.talk(w)}
function finishChat(i){
 const add=progress.chats.includes(i)?0:1;
 if(add)progress.chats.push(i);
 result('你们聊了五分钟，挥手道别。',5,0,0,add)
}
