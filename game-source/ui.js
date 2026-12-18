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

// Insert between finishChat and meal. All quiz state lives inside this closure.
const yjClassroom=(()=>{
 const q=(subject,title,answers,key,why)=>({subject,title,answers:answers.split('|'),key,why});
 const easy=[
  q('数学','若 2x − 3 = 7，x 等于多少？','2|5|7',1,'两边同时加 3，得到 2x = 10，再除以 2。'),
  q('语文','“海内存知己”的下一句是？','天涯若比邻|长河落日圆|江清月近人',0,'“海内存知己，天涯若比邻”出自王勃《送杜少府之任蜀州》。'),
  q('英语','图书馆的英文是什么？','Classroom|Laboratory|Library',2,'Library 是图书馆，classroom 是教室，laboratory 是实验室。'),
  q('物理','用 60 秒走完 120 米，平均速率是多少？','0.5 米/秒|2 米/秒|60 米/秒',1,'平均速率是路程除以时间，120 ÷ 60 = 2。'),
  q('化学','一个水分子中有几个氢原子？','2 个|1 个|3 个',0,'水的化学式为 H₂O。H 右下角的 2 表示两个氢原子。'),
  q('生物','绿叶中进行光合作用的主要细胞器是？','线粒体|细胞核|叶绿体',2,'叶绿体含有吸收光能的光合色素。'),
  q('地理','地图上标明上北下南，向右走是朝哪个方向？','西|东|南',1,'将北方放在上方时，东方位于右侧。'),
  q('数学','直角三角形的两个锐角中，一个是 35°，另一个是多少？','55°|65°|145°',0,'三角形内角和是 180°，两个锐角合计 90°。'),
  q('英语','选词填空。She ___ to school every day.','go|going|goes',2,'一般现在时中，主语 She 是第三人称单数，谓语用 goes。'),
  q('历史','以下朝代中，哪个出现得最早？','唐朝|秦朝|宋朝',1,'按建立时间由早到晚依次是秦、唐、宋。'),
  q('数学','校园卡有 30 元，买两份各 7 元的午餐，还剩多少元？','16 元|23 元|14 元',0,'两份共 14 元，余额为 30 − 14 = 16 元。'),
  q('信息技术','二进制数 101 表示十进制的几？','3|4|5',2,'从右到左各位的权值为 1、2、4，所以 101₂ = 4 + 0 + 1 = 5。')
 ];
 const conics=[
  q('椭圆 · 面积最值','过 P(1, 0) 作不过原点的直线，与椭圆 x²/9 + y²/4 = 1 交于 A、B。两点处的切线交于 T。求 △TAB 面积的最小值。',
   '8√2|32√2 / 3|16√2|64√2 / 3',1,[
    '把椭圆化为圆。令 X = x/3，Y = y/2。新图中的曲线是单位圆，P 变为 (1/3, 0)。直线与相切关系保留，原图面积是新图的 6 倍。',
    '设圆心到弦的距离为 d，则 0 < d ≤ 1/3。旋转坐标轴使弦方程为 X = d，弦端点为 (d, ±√(1−d²))。两条切线 dX ± √(1−d²)Y = 1 交于 (1/d, 0)。',
    '新图面积为 √(1−d²) · (1/d−d)。两个因子都为正，且随 d 增大而减小，所以 d = 1/3 时面积最小。',
    '还原面积得 6 × √(8/9) × (3−1/3) = 32√2 / 3。原图中的弦 x = 1 正好能取到这个值。'
   ]),
  q('抛物线 · 等长弦','过 P(2, 2) 的直线与抛物线 y² = 4x 交于 A、B，且 |AB| = 4√5。满足条件的两条直线对应的 △OAB 面积为 S₁、S₂，O 为原点。求 S₁S₂。',
   '8√5|20|24√5|16√5',3,[
    '设 A = (s², 2s)，B = (t², 2t)，记 k = s+t，p = st。由两点求弦方程 2x − ky + 2p = 0。代入 P 得 p = k−2。',
    '弦长平方为 (s−t)²(k²+4) = (k²−4k+8)(k²+4)。令 h = (k−1)²，原式化为 h²+6h+25 = 80。舍去负根 −11，得 h = 5，故 k = 1 ± √5。',
    '对每个 k，(s−t)² = k²−4k+8 = 10 ∓ 2√5，都大于零，确有两条不同的弦。用行列式求面积，S = |s²·2t−t²·2s|/2 = |p|·|s−t|。',
    '两组 |p| 的乘积为 |(−1+√5)(−1−√5)| = 4。两组 |s−t| 的乘积为 √(100−20) = 4√5。因此 S₁S₂ = 16√5。'
   ]),
  q('双曲线 · 直角与轨迹','A、B 为双曲线 x²/4 − y²/9 = 1 上两点，O 为原点，OA ⟂ OB。A、B 两点处的切线交于 T(u, v)。求 9u + 4v 的最大值。',
   '6√5|9√5|6√10|12√3',2,[
    '双曲线在 (a, b) 处的切线为 ax/4 − by/9 = 1。代入切线交点 T，可知 A、B 都在 ux/4 − vy/9 = 1 上。',
    '把弦方程左边的平方代替双曲线方程右边的 1，得到 OA、OB 两直线的联合方程 x²/4 − y²/9 − (ux/4 − vy/9)² = 0。',
    '两条直线均不竖直。除以 x² 后，关于斜率 y/x 的二次方程两根乘积为 −1，故 x² 与 y² 系数之和为 0。即 u²/16 + v²/81 = 5/36，整理得 (9u)² + (4v)² = 180。',
    '因此 (9u+4v)² ≤ 2 × 180。取 9u = 4v = 3√10 时，弦为 x−y = 12/√10。令 d = 12/√10，代回双曲线得 5x²+8dx−4d²−36 = 0，有两个不同实根且对应斜率互为负倒数。最大值 6√10 可以取得。'
   ])
 ];
 // Each row progresses from 高一 to 高三. Related custom names share the subject.
 const bank=[
  [/语文|早读|晨读|写作|阅读|文学/,[
   easy[1],
   q('语文','“月光像流水一般，静静地泻在这一片叶子和花上。”主要运用了哪种修辞？','借代|比喻|反问',1,'句中把月光比作流水，“像”点明了比喻关系。'),
   q('语文','“师者，所以传道受业解惑也”中的“所以”应怎样理解？','因此|事情的原因|用来……的',2,'这里说明老师的作用，“所以”相当于“用来……的”。')
  ]],
  [/数学|几何|代数/,[
   q('数学','函数 f(x) = x² − 4x + 5 的最小值是多少？','1|2|5',0,'配方得 f(x) = (x−2)² + 1，x = 2 时取得最小值 1。'),
   q('数学','等比数列首项为 3，公比为 2。前 5 项的和是多少？','48|93|96',1,'前五项为 3、6、12、24、48，和为 3 × (2⁵−1) = 93。'),
   q('数学','函数 f(x) = x³ − 3x 在闭区间 [−2, 1] 上的最大值是多少？','−2|0|2',2,'f′(x) = 3(x²−1)。比较端点与驻点，f(−2) = f(1) = −2，f(−1) = 2。')
  ]],
  [/英语|外语|English/i,[
   q('英语','Which is correct? I have lived here ___ 2020.','for|since|during',1,'since 接起始时间点，for 接一段时间。'),
   q('英语','The girl ___ won the race is my classmate.','who|whose|whom',0,'先行词指人，关系词在从句中作主语，应选 who。'),
   q('英语','Had I known about the meeting, I ___ earlier.','arrive|will arrive|would have arrived',2,'Had I known 是 If I had known 的倒装形式。对过去的虚拟用 would have done。')
  ]],
  [/物理/,[
   q('物理','质量 2 kg 的小车受到 6 N 的合力，加速度大小是多少？','12 m/s²|3 m/s²|8 m/s²',1,'由 F = ma，a = 6 ÷ 2 = 3 m/s²。'),
   q('物理','同一电阻两端的电压增为原来的 2 倍，电阻值不变，电功率变为几倍？','4 倍|2 倍|1 倍',0,'由 P = U²/R，电压翻倍后电功率变为 4 倍。'),
   q('物理','质量相等的两车，一辆速度为 v，另一辆静止。碰撞后粘在一起，外力冲量为零。损失了初动能的几分之几？','1/4|3/4|1/2',2,'动量守恒得共同速度 v/2。总动能由 mv²/2 降至 mv²/4。')
  ]],
  [/化学/,[
   q('化学','0.5 mol 水的质量是多少？取 H 为 1，O 为 16。','9 g|18 g|36 g',0,'水的摩尔质量为 18 g/mol，质量为 0.5 × 18 g。'),
   q('化学','反应达到化学平衡时，正、逆反应速率怎样？','均为零|相等且不为零|前者大于后者',1,'化学平衡是动态平衡，正、逆反应仍在进行且速率相等。'),
   q('化学','恒温下，气相平衡 N₂ + 3H₂ ⇌ 2NH₃。压缩容器使体积减半，平衡向哪边移动？','不移动|向左|向右',2,'增压有利于气体分子数较少的一侧，右侧的化学计量数之和较小。')
  ]],
  [/生物/,[
   easy[5],
   q('生物','Aa 与 Aa 杂交，子代出现 aa 的理论概率是多少？','1/2|1/4|3/4',1,'双方各有 1/2 的机会传递 a，相乘得 1/4。'),
   q('生物','两对基因独立遗传，AaBb 与 aabb 杂交。子代恰有一对杂合基因的概率是多少？','1/4|3/4|1/2',2,'Aabb 与 aaBb 均符合条件，两者各占 1/4。')
  ]],
  [/历史/,[
   easy[9],
   q('历史','《史记》的主要体例是哪一种？','纪传体|编年体|国别体',0,'《史记》通过本纪、列传等体例记叙历史，以人物为中心。'),
   q('历史','研究某年某地的粮价，哪项证据最直接？','后世改编的戏剧|当地当年的粮行账簿|虚构的历史小说',1,'同时同地的交易记录能直接反映成交价格，还应与其他账簿交叉核对。')
  ]],
  [/地理/,[
   q('地理','一幅地图的比例尺为 1∶50 000。图上 2 厘米相当于实地多远？','100 米|1 千米|10 千米',1,'实地距离为 100 000 厘米，即 1 千米。'),
   q('地理','两地经度相差 30°，地方时相差多久？','30 分钟|1 小时|2 小时',2,'地球平均每小时自转 15°，30° 对应 2 小时。'),
   q('地理','在等高距、比例尺相同的地形图上，哪处坡更陡？','等高线密集处|等高线稀疏处|两处坡度相同',0,'相同的高差对应更小的水平距离，意味着坡度更大。')
  ]],
  [/政治|思政/,[
   q('政治','某商品的需求不变，供给增加，其他条件不变，均衡价格通常如何变化？','上升|下降|不变',1,'供给曲线右移，新的均衡点对应较低的价格。'),
   q('政治','学校要改进午餐，哪种调查方式更能代表全体学生？','只问好友|只问同桌|各年级按比例随机抽样',2,'分层随机抽样覆盖各年级，能减少样本选择偏差。'),
   q('政治','若 A 则 B。现在已知 B 为假，可推出什么？','A 为假|A 为真|A 与 B 无关',0,'原命题与逆否命题等价。否定后件可以否定前件。')
  ]]
 ];
 const extras=[
  [/美术|艺术/,q('艺术','表现远近关系时，同样大小的物体离观察者越远，在画面上通常怎样？','越大|越小|不变',1,'近大远小是透视的重要特征。')],
  [/音乐/,q('音乐','一小节 3/4 拍的时值相当于几个四分音符？','2 个|3 个|4 个',1,'分母 4 表示四分音符为一拍，分子 3 表示每小节有三拍。')],
  [/信息|编程|计算机/,easy[11]],
  [/班会|社团/,q('班会','小组要准备一次班级分享，怎样让各项工作容易跟进？','只约定主题|等展示当天再准备|列明分工、截止时间和检查点',2,'把任务、负责人和反馈时间记下来，便于全组及时调整。')]
 ];
 // Insert inside yjClassroom after q is declared. Items with the same subject
// are in year order. Shorter sets may be cycled across years.
const MORE_SUBJECTS=[
 q('体育与健康','跑完一圈 400 米用时 100 秒，照这个速度跑 1000 米需要多久？','3 分 20 秒|4 分 10 秒|4 分 40 秒',1,'1000 米是 2.5 圈，用时 250 秒，即 4 分 10 秒。'),
 q('体育与健康','一次篮球练习投了 20 球，命中 8 球。再投 10 球，至少命中几球才能使总命中率达到 50%？','5 球|6 球|7 球',2,'30 球的一半是 15 球，已经命中 8 球，还需命中 7 球。'),
 q('体育与健康','接力队四人的分段用时依次为 13.2、12.9、13.1、12.8 秒。若只把最慢一段缩短到 13.0 秒，总用时是多少？','51.8 秒|52.0 秒|51.6 秒',0,'原总用时 52 秒，第一段缩短 0.2 秒，得到 51.8 秒。'),
 q('通用技术','设计一款可放进课桌抽屉的收纳盒。确定盒子外形尺寸前，应先取得哪组数据？','教室层高|抽屉内部尺寸和开口尺寸|课桌总重量',1,'盒子需要通过抽屉开口，并能在内部正常放置。'),
 q('通用技术','图纸按 1∶5 绘制，支架的图上长度为 48 毫米。实际长度是多少？','9.6 毫米|53 毫米|240 毫米',2,'比例是图上长度与实际长度之比。用 48 乘以 5，得到 240 毫米。'),
 q('通用技术','三根定长直杆首尾铰接成三角形。与四根直杆铰接的普通四边形相比，它为什么更不易变形？','三边长度确定后，三角形形状随之确定|三角形一定更轻|铰链不能转动',0,'在同一平面内，三边长度给定的三角形形状确定。普通四边形还可以改变内角。'),
 q('技术','想让桌面支架更方便折叠，做了两版模型。哪项测试最能直接比较折叠效率？','比较外包装|比较模型颜色|请同一组同学分别折叠两版并记录完成时间',2,'用相同条件下的完成时间比较操作效率，还可交换试用次序以减少熟练度的影响。'),
 q('劳动','班级要为 7 张长桌更换桌布，每张需要 1.8 米，另留 0.9 米备用。共准备多少米？','13.5 米|12.6 米|14.4 米',0,'7×1.8 + 0.9 = 13.5 米。'),
 q('劳动','校菜园里要比较两个品种的收成，种植面积不同。哪项数据更便于比较？','总收成|每平方米的收成|花圃编号',1,'按面积统一口径，可以减少种植面积不同对结果的影响。'),
 q('劳动','两位同学独立完成同样一批书的编号，分别用 30 分钟和 60 分钟。效率恒定且分工无重复，合作需要多久？','15 分钟|45 分钟|20 分钟',2,'每分钟合计完成 1/30 + 1/60 = 1/20 批，一批需要 20 分钟。'),
 q('综合实践活动','调查全校同学最常用的阅读场所，哪种取样方式更合适？','只问图书馆里的同学|从各年级按人数比例随机抽取|只问读书社成员',1,'在各年级抽样能覆盖更多群体，只在阅读场所取样会遗漏不去那里的人。'),
 q('综合实践活动','想比较校园里不同地面的午间温度，哪种记录方式最有可比性？','同一时段用同类仪器在相同光照条件下重复测量|草地只测早晨，水泥地只测中午|只记下每种地面最热的一次',0,'控制测量时段、光照与仪器差异，再比较重复测量结果。'),
 q('综合实践活动','问卷题“你是否喜欢图书馆的座位和开放时间”最适合怎样修改？','把“喜欢”换成“特别喜欢”|删掉所有否定选项|将座位和开放时间拆成两题',2,'一题同时询问两件事，受访者对两者评价不同时就难以作答。'),
 q('研究性学习','研究午间阅览室的使用率，哪一项最适合作为直接观测指标？','每天午间固定时刻已使用座位数占可用座位数的比例|阅览室的楼层|管理员的人数',0,'固定时刻记录占座比例，便于比较不同日期的使用情况。'),
 q('社会实践','调查社区居民对公交线路的需求，哪种做法最能减少遗漏？','只在一个站点访问候车者|在不同片区和时段访问使用与不使用公交的居民|只问每天坐车的人',1,'访问不同片区和出行习惯的人，能了解更多没有被现有线路满足的需求。'),
 q('志愿服务','校园志愿服务需要 3 名同学同时值岗，每班 40 分钟，连续安排 4 班。累计服务时长是多少人时？','2 人时|6 人时|8 人时',2,'3×40×4 = 480 人分钟，换算后为 8 人时。'),
 q('生涯规划','对建筑设计感兴趣，想了解这个职业的日常任务，哪种做法最直接？','只看办公楼外观|只看职业名称|访谈从业者，请对方介绍一个项目的工作流程',2,'询问真实项目的工作流程，有助于了解岗位职责、协作方式和所需技能。'),
 q('专题讲座','要在讲座结束后核对讲者引用的一项调查，笔记中最好记下什么？','调查名称、发布机构和年份|投影幕布的宽度|讲台的颜色',0,'调查名称、机构和年份能够帮助定位原始报告。'),
 q('错题整理','把一道错题抄下之后，哪项记录最有助于发现同类错误？','记录原题页码即可|标出第一处出错的步骤，并写出修正理由|只抄最后答案',1,'找到推理从哪一步出错，才能在同类题中检查相同环节。'),
 q('试卷讲评','一道 6 分题，全班 40 人共得到 180 分。全班这道题的得分率是多少？','60%|70%|75%',2,'全班满分合计 40×6 = 240 分，180÷240 = 75%。'),
 q('校本课程','为校园导览制作一张无文字底图，想让读者知道地图上的符号各指什么，应增加什么？','图例|插画边框|摄影日期',0,'图例说明颜色、线条与符号各自代表的对象。'),
 q('校本课程','制作校园口述史时，两名校友记忆中的开幕日期不同，怎样处理更严谨？','只留下先采访的一位的说法|查阅同期材料并标记尚未核实的差异|挑一个好记的日期',1,'保留来源并交叉核对，让读者能分辨口述记忆与已核实的记录。'),
 q('校本课程','布置校史展时，希望参观者能区分复印件和原件。展签应怎样写？','一律写成原件|只注明展柜编号|注明原件来源与当前展品的复制情况',2,'展签交代来源和复制情况，参观者才能判断眼前展品的性质。'),
 q('心理健康','同桌说“上台前我有点紧张”。哪种回应更能表达倾听？','这有什么好紧张的|听起来你很在意这次展示，想和我说说吗|我比你紧张多了',1,'先回应对方的感受，再让对方决定是否愿意多说。'),
 q('心理健康','以下哪句话只描述了可观察到的事实？','小组成员一定不喜欢我|他们肯定故意忽略了我的消息|截至午休结束，这条消息还没有回复',2,'是否收到回复可以核对，别人的动机需要进一步了解。'),
 q('心理健康','组员意见不同，哪句话同时表达了自己的需要并提出了具体请求？','我需要时间复核数据，能把定稿时间改到周三吗|你们从不考虑别人|算了，随便你们',0,'这句话说清了需要，也给出了可以讨论的时间安排。'),
 q('美术','素描里，要表现球体由亮到暗的过渡，最直接要调整哪一项？','明度|纸张尺寸|画框厚度',0,'明度反映亮暗程度，连续的明暗变化能表现球面的转折。'),
 q('美术','平视一条向远处延伸的笔直长廊。中心透视中，两条平行的地砖边线看起来会怎样？','越来越远|向同一消失点汇聚|始终保持相同的画面间距',1,'朝纵深延伸的同向平行线，在透视图上汇聚到同一消失点。'),
 q('美术','用相同光源给静物写生，想突出主体的亮部，哪种处理能直接增强它与背景的明暗反差？','提高背景明度至与亮部相同|把亮部和背景都画成中灰|保持亮部明度并压暗附近背景',2,'保持亮部不变、降低相邻背景的明度，能拉开两者的明度差。'),
 q('音乐','在 4/4 拍中，一个二分音符后接两个四分音符，合计占几拍？','3 拍|4 拍|6 拍',1,'二分音符占两拍，两个四分音符合计占两拍。'),
 q('音乐','以四分音符为一拍，每分钟 120 拍。连续演奏 8 个完整的 3/4 拍小节需要多久？','12 秒|16 秒|24 秒',0,'共 24 拍，每秒两拍，因此用时 12 秒。'),
 q('音乐','一段旋律整体上移纯八度，节奏不变。按十二平均律，原来频率为 220 Hz 的音会变成多少？','330 Hz|880 Hz|440 Hz',2,'相隔一个纯八度的两个音频率比为 2∶1。'),
 q('艺术','制作无对白短片，想让观众先注意到桌上的一封信，哪种镜头最直接？','操场全景|天空远景|信封特写',2,'特写让信封占据画面主要位置，能突出它的细节。'),
 q('艺术','舞台上演员静止，只有灯光由蓝逐渐转成橙。这里主要改变的是哪一项视觉要素？','色相|舞台宽度|演员数量',0,'蓝与橙属于不同色相，舞台空间和人数没有改变。'),
 q('艺术','要研究同一段画面配不同音乐时的情绪效果，哪组对照最合适？','同时改变音乐和剪辑节奏|画面完全相同，只替换配乐|音乐相同，换两段画面',1,'只替换音乐，可以把观看感受的差异与配乐变化联系起来。'),
 q('信息技术','一幅宽 640 像素、高 480 像素的图像含有多少像素？','1120|307200|153600',1,'总像素数为宽乘高，即 640×480 = 307200。'),
 q('信息技术','设 x 初值为 1，连续三次执行 x = 2x + 1，最后 x 为多少？','7|9|15',2,'每次使用上一次的结果，x 依次变为 3、7、15。'),
 q('信息技术','将 8 个数按升序排列后，采用标准二分查找，每次检查一个中间元素。成功找到目标最多检查几个元素？','4 个|3 个|8 个',0,'较长的候选区间规模可依次为 8、4、2、1，因此最坏情况检查 4 个元素。'),
 q('日语','选出“图书馆”的日语读音。','としょかん|たいいくかん|きょうしつ',0,'図書館读作としょかん。体育館是たいいくかん，教室是きょうしつ。'),
 q('日语','填入表示动作发生场所的助词。図書館（　）本を読みます。','を|で|の',1,'で 表示读书这个动作发生的地点。'),
 q('日语','把「昨日は雨です」改成表示过去的礼貌说法，应选哪句？','昨日は雨でしょう。|昨日は雨ではありません。|昨日は雨でした。',2,'名词句的肯定过去式把 です 变为 でした。'),
 q('俄语','俄语中，哪个词表示“学校”？','книга|школа|окно',1,'школа 是学校，книга 是书，окно 是窗户。'),
 q('德语','选词填空。Wir ___ heute Deutsch.','lernen|lernt|lernst',0,'主语 wir 为第一人称复数，lernen 的现在时形式为 lernen。'),
 q('法语','选词填空。Nous ___ au lycée.','vas|va|allons',2,'aller 的直陈式现在时第一人称复数为 allons。'),
 q('西班牙语','选词填空。Ella ___ un libro.','leo|lee|leemos',1,'主语 ella 是第三人称单数，leer 在直陈式现在时变成 lee。'),
 q('班会','班级要投票选出一个活动方案，怎样做能让每名同学有同样的投票权？','每人一票并事先公开计票规则|按座位远近分配票数|允许少数人重复投票',0,'一人一票让每个人拥有相同票数，事先说明规则方便全班核对。'),
 q('班会','班会确定下周举办旧书交换，哪条会议记录最方便直接执行？','大家都很赞同|下周办好活动|周三午休前，宣传组张贴交换规则',2,'记录包含负责人、截止时间和具体任务。'),
 q('班会','三项方案分别获 20、15、9 票。按超过有效票一半才能通过的规则，结果如何？','第一项通过|没有方案通过|前两项都通过',1,'有效票共 44 张，必须至少 23 票。最高只有 20 票。'),
 q('社团活动','摄影社想把一年四季拍成一组可对比的照片，拍摄时最该保持什么一致？','每次选择不同地点|相机位置、朝向和取景范围|每次换一种滤镜',1,'保持机位和构图一致，能更清楚地对比同一地点的季节变化。'),
 q('社团活动','社团展演安排 5 个节目，每个 6 分钟，相邻节目间换场 2 分钟。总时长是多少？','38 分钟|40 分钟|42 分钟',0,'节目共 30 分钟，5 个节目之间只有 4 次换场，另需 8 分钟。'),
 q('社团活动','校刊编辑部要判断改版后读者是否更容易找到栏目，哪项测试最直接？','比较两版的页数|统计封面的颜色种类|记录读者在两版中找到同一栏目所需时间',2,'对同一查找任务计时，可直接比较定位栏目的效率。')
];

 function question(name){
  const n=name.replace(/\s/g,'');
  const special=[[/西班牙语|西语/,'西班牙语'],[/日语|日文/,'日语'],[/俄语/,'俄语'],[/法语/,'法语'],[/德语/,'德语'],[/信息|编程|计算机/,'信息技术'],[/通用技术|通技/,'通用技术'],[/技术/,'技术'],[/心理/,'心理健康'],[/体育|篮球|足球|游泳|田径|晨练/,'体育与健康'],[/艺术鉴赏/,'艺术'],[/综合实践/,'综合实践活动'],[/校本/,'校本课程'],[/社团/,'社团活动']].find(([re])=>re.test(n))?.[1]||MORE_SUBJECTS.find(v=>n.includes(v.subject))?.subject;
  const more=MORE_SUBJECTS.filter(v=>v.subject===special);if(more.length)return more[(schoolYear-1)%more.length];
  const row=bank.find(([test])=>test.test(name));
  if(row)return row[1][schoolYear-1];
  return extras.find(([test])=>test.test(name))?.[1]||easy[(day+schoolYear*3+progress.study)%easy.length]
 }
 const css=`<style>
 .yjlesson{overflow-wrap:anywhere}
 .yjlesson .board{background:linear-gradient(115deg,#154947,#166c60);border-radius:16px;color:#f8fff9;padding:13px 16px;margin-bottom:13px;gap:14px}
 .yjlesson .board .portrait{flex:0 0 66px;line-height:1}
 .yjlesson .board strong{display:block;font-size:16px}
 .yjlesson .board small{color:#dcf7ec;font-size:13px}
 .yjlesson .prompt{font-weight:700;font-size:17px;line-height:1.75;margin:8px 0 14px}
 .yjlesson .choices button{display:flex;align-items:center;gap:11px;min-height:45px;padding:10px 13px;border:1px solid #d2e2df;background:#f5f9f7;color:#173e46}
 .yjlesson .choices button[aria-pressed=true],.yjlesson .choices button:hover{background:#e0f2eb;border-color:#17766a}
 .yjlesson .choices button[aria-pressed=true] b{background:#10766f;color:white}
 .yjlesson .choices b{display:grid;place-items:center;flex:0 0 28px;height:28px;border-radius:50%;font-size:14px;background:#dcece8;color:#175d55}
 .yjlesson .sets{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}
 .yjlesson .sets button{background:white;border:1px solid #c9ded7;text-align:left;padding:17px;border-radius:15px;line-height:1.7}
 .yjlesson .sets button:hover{border-color:#10766f}
 .yjlesson .sets button:last-child{background:#fff9ed;border-color:#eddbb4}
 .yjlesson .sets strong{display:block;color:#0c655b;font-size:18px}
 .yjlesson .sets button:last-child strong{color:#96521d}
 .yjlesson .sets small{display:block;font-size:13px;color:#507079;padding-top:5px}
 .yjlesson .index{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin:9px 0}
 .yjlesson .index button{background:#e6eded;color:#455d69;border-radius:7px;min-height:34px;font-size:13px;padding:0}
 .yjlesson .index button.filled{background:#d3eee2;color:#175e54}
 .yjlesson .index button[aria-current=true]{background:#13685f;color:white;font-weight:700}
 .yjlesson .index.short{grid-template-columns:repeat(3,1fr)}
 .yjlesson .correct{color:#0e7063}.yjlesson .miss{color:#a2472e}
 .yjlesson .notes{border-left:3px solid #d1a148;padding:10px 14px;border-radius:0 10px 10px 0;background:#fff7e8;margin-top:10px;line-height:1.86}
 .yjlesson .notes p:last-child{margin-bottom:0}
 .yjlesson details>summary{cursor:pointer;font-weight:700;font-size:15px}
 .yjlesson .reviewTools{position:sticky;top:0;padding:6px 0 9px;background:#f7faf8;z-index:1;margin-bottom:5px}
 .yjlesson .mark{font-size:26px;font-weight:800;color:#12685d}
 @media(max-width:600px){
 .yjlesson .index{grid-template-columns:repeat(6,minmax(0,1fr))}
 .yjlesson .sets{grid-template-columns:1fr;gap:9px}.yjlesson .sets button{padding:13px}
 .yjlesson .card{padding:12px}.yjlesson .prompt{font-size:15px}
 .yjlesson .board{padding:10px 12px;gap:10px}.yjlesson .choices button{padding:8px 11px}
 }
 </style>`;
 let session=null;
 const letter=i=>String.fromCharCode(65+i);
 const valid=()=>session&&menu==='learn'&&session.slot===now()&&session.day===day&&session.year===schoolYear;
 const isReview=()=>valid()&&session.submitted;
 function header(line){
  const teacher=typeof teacherName==='function'?teacherName():'值班老师';
  const portrait=typeof teacherPortrait==='function'?'<div class="portrait">'+teacherPortrait(66)+'</div>':'';
  return '<div class="board row">'+portrait+'<div><strong>'+esc(teacher)+'</strong><small>'+esc(line)+'</small></div></div>'
 }
 function display(title,html,small=false){
  const s=session;
  const when=s.attend?'下课时间 '+(s.slot.b===1440?'24:00':fmt(s.slot.b)):'自由练习 20 分钟';
  modal('learn',title,yearProfile().name+'　'+daynames[day]+' '+fmt(time)+'　·　'+when,
   css+'<div class="yjlesson">'+html+'</div>',small)
 }
 function open(){
  const slot=now();
  const attend=['school','lab','lib'].includes(byId[slot.place]?.kind);
  const name=attend?slot.name:'课后自习';
  const evening=attend&&(/晚.*(?:自习|自修|修)|夜.*(?:自习|自修)/.test(name)||slot.a>=1080&&/自习|自修/.test(name));
  if(!session||session.slot!==slot||session.day!==day||session.year!==schoolYear){
   session={slot,day,year:schoolYear,name,attend,evening,quick:/早读|晨读/.test(name),index:0,submitted:false,kind:'',items:[],picks:[]};
   if(!evening){
    session.items=[question(name)];session.picks=[-1];session.kind='daily'
   }
  }
  if(session.submitted)return review();
  if(session.kind)return show();
  sets()
 }
 function sets(){
  const s=session;
  display(s.name+' · 选择练习',header('今晚可以做一组基础题，也可以试试三道圆锥曲线。')+
   '<div class="sets"><button onclick="yjClassroom.start(0)"><strong>轻松练习　12 题</strong><small>语数英和校园常识，适合热身。每题都有答案和讲解。</small></button>'+
   '<button onclick="yjClassroom.start(1)"><strong>圆锥曲线挑战　3 题</strong><small>椭圆、抛物线、双曲线各一题。备好草稿纸，交卷后查看完整推导。</small></button></div>'+
   '<div class="muted">单选题，交卷前可以回看和改答。中途关闭窗口，同一时段内再次坐下可以接着做。</div>')
 }
 function start(hard){
  if(!valid()||!session.evening||session.submitted||session.kind)return;
  session.kind=hard?'hard':'easy';
  session.items=hard?conics:easy;
  session.picks=session.items.map(()=>-1);
  show()
 }
 function show(message=''){
  const s=session,i=s.index,it=s.items[i],size=s.items.length,answered=s.picks.filter(n=>n>=0).length;
  const group=s.kind==='hard'?'圆锥曲线挑战':'轻松练习';
  let html=s.evening?
   '<div class="row between"><strong>'+group+'</strong><span class="muted">已答 '+answered+' / '+size+'</span></div>'+
   '<div class="index '+(size===3?'short':'')+'">'+s.items.map((_,j)=>
    '<button aria-label="第 '+(j+1)+' 题'+(s.picks[j]>=0?' 已答':' 未答')+'" aria-current="'+(i===j)+'" class="'+(s.picks[j]>=0?'filled':'')+'" onclick="yjClassroom.jump('+j+')">'+(j+1)+'</button>').join('')+'</div>':
   header(s.quick?'读一读，选出答案。回答后回到校园。':'先选出答案，再一起看看为什么。');
  html+='<div class="card"><div class="muted">'+(s.evening?'第 '+(i+1)+' 题　·　':'')+it.subject+'</div><div class="prompt">'+esc(it.title)+'</div><div class="choices">'+it.answers.map((a,j)=>
   '<button type="button" aria-pressed="'+(s.picks[i]===j)+'" onclick="yjClassroom.answer('+j+')"><b>'+letter(j)+'</b><span>'+esc(a)+'</span></button>').join('')+'</div></div>';
  if(s.evening){
   html+='<div role="status" class="miss">'+message+'</div><div class="row between wrap">'+
    (i?btn('上一题','yjClassroom.jump('+(i-1)+')'):btn('返回选题','yjClassroom.back()'))+
    (i<size-1?btn('下一题','yjClassroom.jump('+(i+1)+')','go'):'')+
    (i===size-1||answered===size?btn('交卷看解析','yjClassroom.submit()','go'):'')+'</div>'
  }
  display(s.name+(s.evening?'':' · 随堂练习'),html,!s.evening)
 }
 function back(){
  if(!valid()||!session.evening||session.submitted)return;
  if(session.picks.some(n=>n>=0)&&!confirm('返回选题会清除这一组的作答，确定返回吗？'))return;
  session.kind='';session.picks=[];session.items=[];session.index=0;sets()
 }
 function jump(i){
  if(!valid()||session.submitted||!session.items[i])return;
  session.index=i;show()
 }
 function answer(j){
  if(!valid()||session.submitted)return;
  const s=session,i=s.index,it=s.items[i];
  if(!it||!Number.isInteger(j)||!it.answers[j])return;
  s.picks[i]=j;
  if(s.evening){
   const y=$('content').scrollTop;show();$('content').scrollTop=y
  }else submit()
 }
 function submit(){
  if(!valid()||session.submitted||!session.items.length)return;
  const s=session,missing=s.picks.indexOf(-1);
  if(missing>=0){s.index=missing;show('还有题目未作答，已切换到第一道空题。');return}
  s.submitted=true;
  s.correct=s.items.filter((it,i)=>it.key===s.picks[i]).length;
  if(s.quick)finish();else review()
 }
 function solution(it,i){
  const j=session.picks[i],right=j===it.key;
  return '<div class="prompt">'+esc(it.title)+'</div><div class="'+(right?'correct':'miss')+'">你的答案　'+letter(j)+'　'+esc(it.answers[j])+'</div>'+
   (right?'':'<div class="correct">正确答案　'+letter(it.key)+'　'+esc(it.answers[it.key])+'</div>')+
   '<div class="notes">'+(Array.isArray(it.why)?it.why.map((line,k)=>'<p><strong>'+(k+1)+'　</strong>'+esc(line)+'</p>').join(''):esc(it.why))+'</div>'
 }
 function review(wrongOnly=false){
  if(!isReview())return;
  const s=session,n=s.items.length,wrong=n-s.correct;
  if(!s.evening){
   display(s.name+' · 随堂讲解',header(wrong?'再看一步，找出分歧。':'答对了！把理由也记下来吧。')+
    '<div class="card">'+solution(s.items[0],0)+'</div><div class="row between">'+
    '<span class="muted">学习 +'+(wrong?1:3)+'</span>'+btn('下课，返回校园','yjClassroom.finish()','go')+'</div>',true);
   return
  }
  let html='<div class="row between wrap"><div><strong class="mark">'+s.correct+' / '+n+'</strong>　答对</div><span class="muted">点“完成自习”后计入学习并推进时间。</span></div>';
  html+='<div class="row between wrap reviewTools">'+(wrong?btn(wrongOnly?'全部解析':'只看错题 · '+wrong,'yjClassroom.review('+(!wrongOnly)+')'):'<strong class="correct">全部答对</strong>')+
   btn('完成自习','yjClassroom.finish()','go')+'</div>';
  s.items.forEach((it,i)=>{
   const right=it.key===s.picks[i];
   if(wrongOnly&&right)return;
   html+='<details class="card" '+(!right||n===3||i===0?'open':'')+'><summary class="'+(right?'correct':'miss')+'">第 '+(i+1)+' 题　'+it.subject+'　·　'+(right?'答对':'错题')+'</summary>'+solution(it,i)+'</details>'
  });
  display((s.kind==='hard'?'圆锥曲线':'轻松练习')+' · 答卷解析',html)
 }
 function finish(){
  if(!isReview())return;
  const s=session,it=s.items[0],n=s.items.length;
  const minutes=s.attend?Math.max(1,Math.ceil(s.slot.b-time)):20;
  const learn=s.evening?2+s.correct*(s.kind==='hard'?4:1):s.correct?3:1;
  const text=s.evening?'晚自习结束，答对 '+s.correct+' / '+n+' 题。':s.correct?'回答正确！'+(s.quick?it.why:'已完成课堂练习。'):'正确答案为 '+it.answers[it.key]+'。';
  session=null;
  result(text,minutes,learn,0,0,0,'lesson');bell()
 }
 return {open,start,jump,answer,back,submit,review,finish}
})();
function classMenu(){if(!term.scheduled())yjClassroom.open()}

function meal(){
 let html='<div class="choices">'+[['白粥配鸡蛋',4],['番茄炒蛋饭',7],['鸡腿时蔬饭',10]].map(([v,c])=>btn(v+'　¥'+c,"result('用餐结束。',20,0,2,0,"+c+",'meal')")).join('')+btn('模拟充值 ¥50',"result('校园卡已充值。',0,0,0,0,-50)")+'</div>';
 modal('meal','饭堂点餐','校园卡余额 ¥'+progress.card+'　·　游戏内用餐 20 分钟',html+'<div class="line">'+btn('同学纸条 · 围栏边的外卖','openTakeout()')+'</div>')
}
function sleepMenu(){
 modal('sleep','寝室休息','把书包放好，室友正在整理床铺。','<div class="choices">'+btn('小睡 30 分钟',"result('睡醒了。',30,0,3,0,0,'rest')")+btn('休息到下个上课时段','nap()')+bedtime.options()+'</div>')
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
 }else if(!insideB&&inGallery(P.x,P.z,Math.round(P.y/H)+1)){
  location='教学连廊 · '+(Math.round(P.y/H)+1)+' 楼';
  label='查看连廊方向';fn=galleryHelp
 }else if(insideB&&n){
  location=(isHomeRoom(b,activeF,n)?formName(yearProfile(),true):b.name)+' · '+activeF+'0'+n;
  [label,fn]=({school:['坐下听课',()=>listening.sit()],dorm:['整理床铺和休息',sleepMenu],food:['刷卡用餐',meal],lab:['做随堂练习',classMenu],lib:[activeF===3?'听讲座':'在图书馆自习',activeF===3?()=>result('做了一页讲座笔记。',30,2,0,0,0,'lesson'):classMenu],gym:['参加运动',exercise],office:activeF===2?['参观校史展',()=>result('从阳江学堂读到城南校园，写下了一段校史笔记。',10,2)]:['向老师请教',()=>result('弄懂了一道难题。',10,2)],admin:['校园卡模拟充值',()=>result('校园卡已充值 50 元。',0,0,0,0,-50)],flat:['参观样板间',()=>result('参观了公寓样板间。',5)]})[b.kind]
  if(b.kind==='lib'&&activeF===2&&n===1){label='看学生美术作品展';fn=()=>result('看完展览，在日记里画下了最喜欢的风景。',15,1,1,0,0,'lesson')}
  if(b.kind==='dorm'){
   const handed=n%2?-1:1,side=handed*(u-roomXs(b,activeF)[n-1]),depth=v+7.9;
   if(depth< -1.39){
    location+=' · 阳台';
    if(side< -.92){
     label=depth< -2.91?'蹲厕间 · 冲凉':'淋浴间 · 冲凉';
     fn=()=>result('冲完凉，换上干净的衣服。',10,0,1)
    }else if(side>.54){label='洗漱';fn=()=>result('洗了把脸，精神好了一些。',5,0,1)}
    else {label='查看阳台';fn=()=>modal('balcony','生活阳台','房间布局随门牌左右镜像。','<div class="card">'+(handed===1?'右':'左')+'侧是洗漱台和上下两层开放柜。另一侧有独立淋浴间，靠外的隔间内有蹲厕和花洒。</div>'+btn('返回寝室',"go('"+b.id+"',"+activeF+","+n+")",'go'))}
   }else if(abs(side)>.42&&abs(depth-1.49)<.78){label='整理四格柜';fn=()=>result('叠好衣服，放回柜子。',4)}
  }
 }else if(b&&((abs(abs(u)-19.5)<1.58&&v<1.5&&v> -12.4)||(abs(u)<2.8&&v<3.9&&v>-3.03&&!(b===byId.a&&activeF===1)))){
  let stair=v< -3.38;location=b.name+' · '+activeF+' 楼';
  label=stair?(v< -9.32?'转身走另一侧楼梯':'楼梯间')+' · 选层':b.name+' · 选择楼层';fn=()=>floorMenu(b.id)
 }else if(insideB){
  location=b.name+' · '+activeF+' 楼';const j=roomXs(b,activeF).findIndex(x=>abs(x-u)<1.85);
  if(b===byId.a&&activeF===1&&abs(u)<9){
   location='⑤高一楼 · 一楼架空层';label='查看架空层';fn=()=>floorMenu('a')
  }else if(j!=-1){label='进入 '+roomName(b,activeF,j+1);fn=()=>go(b.id,activeF,j+1)}
  else{label='查看本层房间';fn=()=>floorMenu(b.id)}
 }else{
  const lake=coast.some(q=>dist(P.x,P.z,q.x,q.z)<6)?1:3;
  const vista=['zhuangyuan','lake','chunhui','swan'].map(id=>byId[id]).find(q=>q.id==='zhuangyuan'?onZhuangyuan(P.x,P.z,P.y):q.id==='swan'?dist(P.x,P.z,40.7,-72.8)<8.72:dist(P.x,P.z,q.x,q.z)<4.07);
  if(vista){location=vista.name;mark(vista.id);label=vista.id==='zhuangyuan'?'漫步状元廊':vista.id==='swan'?'看天鹅喷泉':'在亭里小憩';fn=()=>result(vista.id==='zhuangyuan'?'从⑦楼走到高三楼，白拱下掠过一阵风。':vista.id==='swan'?'水花落下，天鹅的倒影晃了晃。':'在'+vista.name+'吹了会儿风。',5,0,1,0,0,'visit')}
  else if(dist(P.x,P.z,85,-101)<9.25){location='行政楼前 · 火炬人雕像';mark('torch')}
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
  if(nearPerson&&!vista&&!fn){const w=nearPerson;label='和'+w.name+'同学说话';fn=()=>chat(w)}
  if(manual&&atOutdoorGoal(manual)){toast('已到达'+manual.name);manual=null}
 }
 action=fn;
 if(tip!==label){tip=label;$('action').hidden=!label;$('action').innerHTML='<kbd>E</kbd>'+label}
 if(location!==placeTitle){placeTitle=location;$('location').innerHTML=icon('pin',16)+location}
}
let usedQuestDay=-1;
let invitedMeal='';
function hud(){
 const t=now(),tstr=fmt(time),next=manual?'已标记地点':(time<t.a?'下一项':'进行中')+(' · '+yearProfile().name+(edited?'自定':'示例')),title=manual?manual.name:fmt(t.a)+'　'+t.name;
 let desc=manual?'查看地图':destText(),dis=navigation().text,key=[next,title,desc,dis].join('');
 if(started&&!menu&&!air&&!festival.active&&time>=t.a&&/午餐|晚餐/.test(t.name)&&invitedMeal!==day+'-'+t.a){invitedMeal=day+'-'+t.a;toast('同桌捎来纸条，约你去围栏边拿外卖。点任务可赴约。')}
 if(capTitle!==key){capTitle=key;$('taskHead').innerHTML=icon(manual?'pin':'book',17)+next;$('taskName').textContent=title;$('taskPlace').textContent=desc+'　·　'+dis+'　›'}
 if(used!==tstr+day+weatherLabel()){used=tstr+day+weatherLabel();$('hour').textContent=tstr;$('day').textContent=daynames[day];$('skyTag').textContent=weatherLabel();$('sunIcon').innerHTML=icon(time>1110||time<370?'moon':'sun',24)}
 if(usedQuestDay!==day){usedQuestDay=day;updateQuestBtn()}paintMap($('mini'));activity()
}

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

// Side-view sprint and overhead freestyle. The campus owns the modal and all rewards.
;(()=>{
 let dispose=null;
 const memory={};
 const limit=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
 const css=`
 #raceGame{display:grid;gap:12px;-webkit-user-select:none;user-select:none;line-height:1.35;font-variant-numeric:tabular-nums;color:#173b4c}
 #raceGame .raceReadout{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px;color:#496b75}
 #raceGame .raceReadout b{font-size:19px;color:#12384a;margin-left:5px}
 #raceGame .raceReadout span:first-child b{color:#08766b}
 #raceGame .raceView{position:relative;border-radius:15px;overflow:hidden;background:#d5e8e9}
 #raceGame canvas{display:block;width:100%;height:clamp(180px,min(39vw,calc(91dvh - 306px)),325px)}
 #raceGame .raceProgress{height:6px;background:#d4e4e5;overflow:hidden}
 #raceGame .raceProgress i{display:block;width:100%;height:100%;background:#0f8c7e;transform-origin:left center;transform:scaleX(0)}
 #raceGame .raceMeter{display:flex;align-items:center;gap:16px;min-height:26px}
 #raceGame .raceMeter b{font-size:14px;text-align:left;min-width:124px}
 #raceGame .raceBar{flex:1;position:relative;height:13px;background:#d3e0e2;border-radius:7px;margin-right:7px}
 #raceGame .raceBar i{height:100%;position:absolute;border-radius:7px;background:#51ca90}
 #raceGame .raceBar em{position:absolute;width:9px;height:23px;background:#173b4c;border:2px solid white;box-shadow:0 1px 4px #08304360;top:-5px;border-radius:6px;transform:translateX(-50%)}
 #raceGame .raceKeys{display:flex;gap:11px}
 #raceGame button{cursor:pointer;flex:1;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;min-height:56px;padding:8px 5px;border-radius:13px;border:1px solid #c9dcd9;background:#e6efed;font-weight:700;color:#315e68;font-size:17px;transition:background .09s,transform .09s}
 #raceGame button[data-lit=true]{background:#0b776b;border-color:#0b776b;color:white;box-shadow:inset 0 -3px 0 #005e54}
 #raceGame button[data-held=true]{background:#135575;border-color:#135575;box-shadow:inset 0 2px 0 #0e4260}
 #raceGame button[data-ready=true]{background:#117451;border-color:#117451;box-shadow:0 0 0 3px #98e7be}
 #raceGame .raceLegend{color:#486771;text-align:center;font-size:13px}
 @media(max-width:620px){
  #raceGame{gap:11px}
  #raceGame canvas{height:clamp(170px,58vw,300px)}
  #raceGame .raceReadout{font-size:12px}
  #raceGame .raceReadout b{display:block;margin:2px 0 0;font-size:17px}
  #raceGame .raceMeter{gap:9px}
  #raceGame .raceMeter b{min-width:96px;font-size:13px}
  #raceGame button{font-size:16px;min-height:60px}
 }
 @media(max-height:530px){
  #panel:has(#raceGame){width:min(96vw,158dvh);max-height:96dvh}
  #panel:has(#raceGame) .top{padding:6px 13px}
  #panel:has(#raceGame) #content{padding:7px 13px 9px}
  #panel:has(#raceGame) #title{font-size:17px}
  #panel:has(#raceGame) #sub{font-size:12px;margin-top:2px}
  #raceGame{gap:6px}
  #raceGame canvas{height:clamp(90px,calc(94dvh - 216px),270px)}
  #raceGame button{min-height:43px;padding:6px;font-size:15px}
  #raceGame .raceReadout b{display:inline;font-size:15px;margin-left:3px}
  #raceGame .raceLegend{font-size:12px}
 }
 `;
 window.startRace=function(kind){
   if(kind!=='run'&&kind!=='swim')return;
   if(dispose)dispose();
   const swim=kind==='swim',distance=swim?25:100,key='yj-game-race-'+kind;
   let best=memory[kind]||0;
   try{const saved=Number(localStorage.getItem(key));if(saved>0&&Number.isFinite(saved))best=saved}catch{}
   const title=swim?'25 米自由泳':'100 米短跑';
   const intro=swim?'按住蓄力，指针进入绿色区域时松开。重复划水，游到池边。':
     '交替点亮起的左右脚，或连续按空格。指针进绿色区时迈步更快。';
   const keysHTML=swim?'<button type="button" data-lit="true">按住蓄力 · 松开划水</button>':
     '<button type="button" data-lit="true">←　左脚</button><button type="button">右脚　→</button>';
   modal('race',title,intro,`
    <section id="raceGame">
      <style>${css}</style>
      <div class="raceReadout">
       <span>距离<b id="raceDist">0 / ${distance} 米</b></span>
       <span>用时<b id="raceTime">0.00 秒</b></span>
       <span>最佳<b>${best?best.toFixed(2)+' 秒':'—'}</b></span>
      </div>
      <div class="raceView">
       <canvas aria-label="${title}，中间道蓝色标记是你"></canvas>
       <div class="raceProgress"><i></i></div>
      </div>
      <div class="raceMeter">
        <b role="status">${swim?'按住开始':'左脚起跑'}</b>
        <div class="raceBar"><i></i><em></em></div>
      </div>
      <div class="raceKeys">${keysHTML}</div>
      <div class="raceLegend">${swim?'触屏按住划水键，或按住空格再松开':'触屏交替点左右脚，或反复按空格键'}</div>
    </section>`,false);
   const root=document.getElementById('raceGame'),overlay=document.getElementById('overlay');
   const surface=root.querySelector('canvas'),c=surface.getContext('2d');
   const buttons=Array.from(root.querySelectorAll('button'));
   const status=root.querySelector('[role=status]'),meter=root.querySelector('.raceBar em');
   const clock=root.querySelector('#raceTime'),counter=root.querySelector('#raceDist');
   const progressBar=root.querySelector('.raceProgress i');
   // A short, forgiving target window. Late inputs still provide forward motion.
   const cycle=swim?1.12:.92,lo=swim?.38:.33,hi=swim?.83:.59;
   const target=root.querySelector('.raceBar i');
   target.style.left=lo/cycle*100+'%';target.style.width=(hi-lo)/cycle*100+'%';
   let W=800,H=340,frame=0,closed=false,started=false,hidden=document.hidden;
   let time=0,d=0,v=0,lastPulse=-9,boost=0,next=0,holder='',pressAt=0,hits=0,sum=0,combo=0;
   let lastTick=performance.now(),flashAt=-9,flash='',bestStroke=false,phase=0,lastPointer=-1000;
   const abort=new AbortController();
   const listen=(el,name,fn,options={})=>el.addEventListener(name,fn,{...options,signal:abort.signal});
   const active=()=>!closed&&menu==='race'&&!overlay.hidden&&root.isConnected;
   const watcher=new MutationObserver(()=>{if(!active())cleanup()});
   watcher.observe(overlay,{attributes:true,attributeFilter:['hidden']});
   watcher.observe(root.parentNode,{childList:true});
   function cleanup(){
     if(closed)return;
     closed=true;cancelAnimationFrame(frame);watcher.disconnect();abort.abort();
     if(dispose===cleanup)dispose=null;
   }
   dispose=cleanup;
   function resize(){
     const box=surface.getBoundingClientRect();
     if(!box.width||!box.height)return;
     const scale=limit(window.devicePixelRatio||1,1.35,2);
     surface.width=Math.round(box.width*scale);surface.height=Math.round(box.height*scale);
     W=H*box.width/box.height;
     c.setTransform(surface.width/W,0,0,surface.height/H,0,0);
     c.lineJoin='round';c.lineCap='round';
   }
   function beep(frequency,len=.085,vol=.04){
     if(typeof tone==='function')tone(frequency,len,0,vol);
   }
   function write(el,text){if(el.textContent!==text)el.textContent=text}
   function pulse(age){
     const perfect=(lo+hi)/2,windowHalf=(hi-lo)/2,error=Math.abs(age-perfect);
     const q=limit(1-.075*Math.min(1,error/windowHalf)-Math.max(0,error-windowHalf)/(swim?.36:.24));
     bestStroke=error<=windowHalf;combo=bestStroke?combo+1:0;
     lastPulse=time;boost=swim?1.13+.78*q:5.6+2.45*q;
     hits++;sum+=q;
     flash=bestStroke?(combo>1?'完美 ×'+combo:'完美'):(age<lo?'稍快了':'稍慢了');
     flashAt=time;
     beep(bestStroke?610+Math.min(combo,6)*35:345,swim?.12:.065,swim?.04:.026);
   }
   function press(owner,side){
     if(!active()||hidden||holder)return;
     advanceTo(performance.now());
     if(!active())return;
     if(!swim&&side!==-1&&side!==next){
       write(status,next?'换右脚 →':'← 换左脚');return;
     }
     if(!swim&&time-lastPulse<.16)return;
     if(!started){
       started=true;
       if(typeof initSound==='function')initSound();
     }
     if(swim){
       holder=owner;pressAt=time;
       buttons[0].dataset.held='true';write(buttons[0],'进绿区时松开');
     }else{
       pulse(hits?time-lastPulse:.46);next=1-next;
       buttons.forEach((b,i)=>b.dataset.lit=String(next===i));
       write(status,next?'右脚跟上 →':'← 左脚跟上');
     }
   }
   function release(owner,cancel=false){
     if(!swim||!holder||holder!==owner)return;
     if(!cancel)advanceTo(performance.now());
     holder='';buttons[0].dataset.held='false';buttons[0].dataset.ready='false';
     write(buttons[0],'按住蓄力 · 松开划水');
     if(!cancel&&active())pulse(time-pressAt);
   }
   buttons.forEach((b,i)=>{
     listen(b,'pointerdown',e=>{
       if(e.button!==0)return;
       e.preventDefault();lastPointer=performance.now();
       if(b.setPointerCapture&&b.hasPointerCapture?.(e.pointerId)===false){
         try{b.setPointerCapture(e.pointerId)}catch{}
       }
       press('p'+e.pointerId,i);
     });
     listen(b,'pointerup',e=>{lastPointer=performance.now();release('p'+e.pointerId)});
     for(const name of ['lostpointercapture','pointercancel'])listen(b,name,e=>release('p'+e.pointerId,true));
     listen(b,'contextmenu',e=>e.preventDefault());
     listen(b,'click',e=>{
       // Keep keyboard/assistive clicks usable, without a second impulse after touchend.
       if(e.detail||performance.now()-lastPointer<400)return;
       press('click',i);release('click');
     });
   });
   const keyDown=e=>{
     if(!active()||e.altKey||e.ctrlKey||e.metaKey)return;
     if(!['Space','ArrowLeft','ArrowRight'].includes(e.code))return;
     e.preventDefault();e.stopPropagation();
     if(!e.repeat)press(e.code,e.code==='Space'?-1:e.code==='ArrowRight'?1:0);
   };
   listen(window,'keydown',keyDown,{capture:true});
   listen(window,'keyup',e=>{
     if(!active()||!['Space','ArrowLeft','ArrowRight'].includes(e.code))return;
     e.preventDefault();e.stopPropagation();release(e.code);
   },{capture:true});
   listen(window,'blur',()=>release(holder,true));
   listen(document,'visibilitychange',()=>{
     hidden=document.hidden;lastTick=performance.now();if(hidden)release(holder,true);
   });
   listen(window,'resize',resize);
   function finish(){
     if(!active()||d<distance)return;
     const seconds=Math.round(time*100)/100;
     const score=Math.round(limit(26+34*sum/Math.max(1,hits)+40*(swim?13.8:12.7)/seconds,1,100));
     best=best?Math.min(best,seconds):seconds;memory[kind]=best;
     try{localStorage.setItem(key,String(best))}catch{}
     cleanup();beep(988,.28,.064);
     finishSport(kind,seconds.toFixed(2)+' 秒 · '+score+' 分 · 最佳 '+best.toFixed(2)+' 秒');
   }
   function advanceTo(now){
     if(!active()){cleanup();return}
     let dt=Math.max(0,(now-lastTick)*.001);lastTick=Math.max(lastTick,now);
     if(!started||hidden)return;
     // Short substeps keep speed, coasting and the finish time independent of frame rate.
     while(dt>0&&d<distance){
       const step=Math.min(dt,1/90),age=time-lastPulse;
       const targetSpeed=boost*Math.exp(-Math.max(0,age-(swim?.86:.62))*(swim?2.9:4.9));
       v+=(targetSpeed-v)*(1-Math.exp(-(swim?5.5:6.5)*step));
       if(v<.001)v=0;
       const travel=Math.min(distance-d,v*step);
       time+=travel<v*step&&v>0?travel/v:step;
       d+=travel;phase+=travel/(swim?distance/12:3.48);
       dt-=step;
     }
     if(d>=distance){display();finish()}
   }

   // Drawing units are independent of physical display pixels.
   function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function oval(x,y,w,h,color,a=0){
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
   }
   function path(color,w,...p){
     c.beginPath();c.moveTo(p[0],p[1]);
     for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
     if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
   }
   function gradient(top,bottom,height=H){
     const g=c.createLinearGradient(0,0,0,height);g.addColorStop(0,top);g.addColorStop(1,bottom);return g
   }
   function label(value,x,y,size,color){
     c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px "Microsoft YaHei",sans-serif';
     c.fillStyle=color;c.fillText(value,x,y);
   }
   function marker(x,y){
     const offset=started?2*sin(time*6):0;
     path('#ffffff',0,x-12,y-3+offset,x+12,y-3+offset,x,y+12+offset);
     path('#086481',0,x-9,y-2+offset,x+9,y-2+offset,x,y+9+offset);
   }
   function moveTo(x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale)}
   function crowdBackground(scroll){
     fill(0,0,W,167,gradient('#8cd5ec','#f9ecce',143));
     oval(W*.83,35,22,22,'#fff5c5');
     for(let i=-1;i<W/264+3;i++){
       const x=i*264-scroll*.06%264;
       oval(x+43,46,58,7,'#f8ffffab');oval(x+30,40,24,11,'#f8ffffab');
       oval(x,92,172,37,'#88b6ac');oval(x+116,98,140,35,'#629f97');
     }
     for(let i=-1;i<W/329+2;i++){
       const x=i*329-scroll*.19%329;
       fill(x,65,278,69,'#edc196');fill(x-5,61,287,5,'#fff4d6');
       for(let j=0;j<3;j++){
         const y=71+j*19;
         fill(x+6,y,265,12,'#618c93');
         for(let k=0;k<14;k++)fill(x+5+20*k,y,3,12,'#ffe6c5');
         fill(x-2,y+12,282,5,'#ffeece');
       }
       fill(x+115,46,49,87,'#df9474');fill(x+123,52,33,80,'#6f9098');
       for(let j=0;j<4;j++)fill(x+126+8*j,52,3,79,'#ffedce');
       fill(x+111,43,57,5,'#fff1d5');
       fill(x+11,95,94,23,'#b5433b');label('阳江一中',x+58,107,15,'#fff5d5');
     }
     fill(0,136,W,42,'#88af62');
     for(let i=-1;i<W/105+2;i++){
       const x=i*105-scroll*.41%105;
       fill(x+3,104,7,45,'#78694c');
       oval(x+10,105,29,21,'#38776a');oval(x-8,98,19,15,'#438b61');oval(x+7,90,21,15,'#6baf65');
       oval(x+20,96,12,9,'#83bd65');
     }
     fill(0,142,W,6,'#46745f');
     for(let i=0;i<W/32+2;i++){
       const x=i*32-scroll*.61%32,up=Math.sin(time*5+i*2);
       path('#f3c094',4,x-13,130+5*up,x,146,x+11,130-6*up);
       oval(x,145,9,11,i%3===1?'#2c6587':'#fbf9ea');
       oval(x,130,7,8,'#efbc92');oval(x,126,8,5,'#3b3541');
     }
     fill(0,148,W,6,'#e3ebdb');fill(0,154,W,4,'#628476');
   }
   function runner(x,y,k,stride,speed,id){
     moveTo(x,y,k);
     const move=limit(speed/3.2),skin='#f0b181',hair='#252f42';
     const jersey=['#f6fbff','#f6b956','#eb7862'][id],navy=['#15537d','#684158','#454367'][id];
     const a=stride*tau,hip=-53+move*(1.4-3.2*cos(2*a)),lean=3+7*move;
     oval(0,-1,25,4,'#582b4150');
     // Each foot has a short planted phase, followed by a folded, swinging recovery.
     function leg(side){
       const u=(stride+(side?.5:0))%1;
       const swing=limit((u-.36)/.64),lift=sin(Math.PI*swing);
       const tx=u<.36?17-u/.36*40:-23+40*(.5-.5*cos(Math.PI*swing))-9*lift;
       const ankle=(side?-6:6)*(1-move)+tx*move,foot=-6-move*(lift*(32-14*swing));
       const dy=foot-hip,len=Math.max(1,Math.hypot(ankle,dy)),bend=Math.sqrt(Math.max(0,26*26-len*len*.25));
       const kneeX=ankle/2+dy*bend/len,kneeY=hip+dy/2-ankle*bend/len;
       const pigment=side?skin:'#f0a57a';
       path('#633f485c',10,kneeX,kneeY,ankle,foot);
       path(pigment,8,kneeX,kneeY,ankle,foot);
       path(pigment,10,0,hip,kneeX,kneeY);
       path(side?navy:'#26394c',14,0,hip,kneeX*.66,hip*.34+kneeY*.66);
       path('#e8f3fc',7,ankle,foot,ankle+(kneeX-ankle)*.29,foot+(kneeY-foot)*.29);
       moveTo(ankle,foot);c.rotate(move*lift*.52);
       path('#193f59',0,-4,-1,3,-3,12,1,13,5,-5,5);
       path('#fffce7',3,-4,4,12,4);path('#7cd5cd',2,2,0,7,1);c.restore();
     }
     function arm(side){
       const shoulderX=lean+(side?1:-1),shoulderY=hip-27;
       const swing=(side?1:-1)*cos(a-.34)*move;
       const elbowX=shoulderX-5-16*swing,elbowY=shoulderY+18-8*Math.abs(swing);
       const handX=elbowX+16-5*Math.abs(swing),handY=elbowY+11*(1-move)-9+14*swing;
       path(side?skin:'#cf8962',7,shoulderX,shoulderY,elbowX,elbowY,handX,handY);
       oval(handX,handY,4.4,4,side?skin:'#cf8962');
       path(side?jersey:'#c37862',11,shoulderX,shoulderY,(shoulderX+elbowX)/2,(shoulderY+elbowY)/2);
       path(navy,4,shoulderX,shoulderY,(shoulderX+elbowX)/2,(shoulderY+elbowY)/2);
     }
     leg(0);arm(0);leg(1);
     path(jersey,0,-10,hip+1,lean-10,hip-30,lean-6,hip-34,lean+9,hip-31,lean+11,hip-19,8,hip+1);
     path(navy,4,-8,hip-1,lean-6,hip-27);
     path(navy,4,-7,hip-1,7,hip-1);
     path(skin,8,lean+2,hip-33,lean+5,hip-40);
     const hx=lean+4,hy=hip-44;
     oval(hx+1,hy,10.5,12,skin,-.1);oval(hx-2,hy-4,12,10,hair);
     if(id===1)oval(hx-15,hy-1,10,5,hair,.26*sin(a));
     path(skin,0,hx+5,hy-3,hx+13,hy+3,hx+7,hy+6);
     oval(hx+7.5,hy,1.4,1.6,hair);oval(hx-4,hy+2,2.7,3.3,skin);
     path(id?'#fff9db':'#35c0c4',2.5,hx-12,hy-5,hx+10,hy-6);
     arm(1);c.restore();
   }
   function track(){
     const pixels=limit(W/18,31,54),start=W*.175;
     const scroll=limit(d*pixels-W*.19,0,distance*pixels-W*.65);
     const at=m=>start+m*pixels-scroll;
     crowdBackground(scroll);
     fill(0,167,W,173,gradient('#c55d4d','#eb8b63'));
     for(let i=0;i<=3;i++){
       const y=167+i*54;
       fill(0,y,W,2.6,'#fff0d9');
       for(let j=Math.max(0,Math.floor((scroll-start)/pixels/5));j<=distance/5;j++){
         const x=at(j*5);
         if(x>W+40)break;
         fill(x,y,2,9,'#fff3d2');
         if(i===3&&!(j%2))label(j*5+' m',x,315,17,'#fff2cd');
       }
     }
     fill(at(0),168,4,161,'#fff6e8');
     for(let i=0;i<3;i++){
       label(String(i+1),at(0)-31,193+i*54,32,'#fff5dd');
     }
     const goalX=at(distance);
     if(goalX<W+65){
       for(let j=0;j<20;j++)for(let i=0;i<2;i++)fill(goalX+8*i,168+j*8,8,8,(i+j)%2?'#fff':'#234454');
       fill(goalX,88,4,79,'#fff');fill(goalX-40,84,84,30,'#1c4b63');
       label('终点',goalX+2,100,18,'#fff');
     }
     const x=at(d);
     runner(at(rivals(1)),204,.74,rivals(1)/3.33,pace(1),1);
     runner(x,260,1.07,phase,v,0);marker(x+6,124);
     runner(at(rivals(2)),316,.88,rivals(2)/3.54,pace(2),2);
   }
   function swimmer(x,y,k,stroke,speed,id){
     moveTo(x,y,k);
     const a=tau*stroke,effort=limit(speed/.84);
     const cap=['#f9db61','#ef8057','#b2f1e3'][id],suit=['#124965','#28476c','#17706c'][id];
     const skin='#f3bd91';
     if(effort>0){
       for(let j=0;j<10;j++){
         const t=(time*1.7+j*.157)%1,s=j%2?1:-1;
         oval(-39-t*96,s*(8+t*34+3*sin(j*7)),9+t*8,1.7,'#cff9ff88',-.12*s);
       }
     }
     oval(-3,5,70,17,'#004c8444');
     for(const s of [-1,1]){
       const bend=sin(3*a)*s*effort,foot=sin(3*a-.98)*s*effort;
       path('#a6dbe5',10,-6,6*s,-32,7*s+bend*4,-57,9*s+foot*4,-64,10*s+foot*3);
       path(suit,13,-8,6*s,-29,7*s+bend*4);
       path('#54869e',3,-18,10*s,-29,10*s+bend*4);
       if(effort)for(let j=0;j<6;j++){
         const t=(j*.21+time*2.1)%1;
         oval(-55-24*t,11*s+foot*5+6*sin(j*1.19),4*(1-t)+1,2.5*(1-t)+1,'#f7ffffc9');
       }
     }
     path(suit,0,-18,-11,0,-11,20,-18,28,-9,28,9,20,18,0,11,-18,11);
     path('#56c6d1',3,-14,-7,3,-7,20,-13);path('#56c6d1',3,-14,7,3,7,20,13);
     for(const side of [-1,1]){
       const t=(stroke+(side===1?.5:0))%1,ang=t*tau;
       const fx=21+39*cos(ang),fy=side*(12+17*Math.abs(sin(ang)));
       const ex=21+18*cos(ang+.25),ey=side*(15+16*Math.abs(sin(ang)));
       const pulling=t<.5;
       path(pulling?'#9eced3':skin,8,18,14*side,ex,ey,fx,fy);
       path(suit,10,18,14*side,18+(ex-18)*.42,14*side+(ey-14*side)*.42);
       oval(fx,fy,6,4,pulling?'#a6d5da':skin);
       if(t<.23&&effort)for(let j=0;j<6;j++){
         oval(fx+7*cos(j*1.42)-26*t,fy+sin(j*1.42)*9*(1+t),4-j*.37,2.1,'#fff');
       }
     }
     oval(32,0,11,10,skin);oval(30,0,11.6,10.5,cap);
     path('#24465c',2.4,36,-10,37,0,36,10);
     oval(40,0,4.6,8,'#154260');
     for(const s of [-1,1])oval(41,4*s,1.8,2.2,'#76dfe2');
     if(effort)for(let i=0;i<2;i++){
       const s=i?-1:1,t=(stroke*3+i*.5)%1;
       path('#d3fbffad',2.7,48-14*t,s*7,28-27*t,s*(16+7*t),6-31*t,s*(18+8*t));
     }
     c.restore();
   }
   function pool(){
     // Keep feet inside the water at the start, and meet the finish wall with the reaching hand.
     const pixels=limit(W/9,55,105),start=125,scroll=limit(start+d*pixels-W*.41,0,distance*pixels-W+245);
     const at=m=>start+m*pixels-scroll,left=at(0)-70,right=at(distance)+62;
     fill(0,0,W,H,gradient('#1378a7','#29bed3'));
     for(let row=0;row<3;row++){
       const y=64+106*row;
       if(row===1)fill(0,y-50,W,100,'#45f0da30');
       fill(left+65,y-4,right-left-130,8,'#084e7885');
       for(const x of [left+65,right-65])fill(x-3.5,y-20,7,40,'#084e7885');
     }
     for(let j=0;j<14;j++)fill(0,j*26,W,1,'#a2f6f62b');
     for(let x=-(scroll%26);x<W;x+=26)fill(x,0,1,H,'#a2f6f62b');
     for(let i=0;i<13;i++){
       c.beginPath();
       for(let x=-12;x<=W+13;x+=12){
         const p=x+scroll*.78;
         const y=i*29+6*sin(p*.043+time*1.85+i*2)+4*cos(p*.097-time*1.4+i)+4*sin(p*.014+i*6.8-time);
         if(x===-12)c.moveTo(x,y);else c.lineTo(x,y);
       }
       c.strokeStyle='#b8ffff31';c.lineWidth=1.25;c.stroke();
     }
     for(let j=0;j<4;j++){
       const y=11+106*j;
       fill(0,y-3,W,9,'#12527a6e');
       const n0=Math.floor((scroll-start)/13);
       for(let n=n0;n<(W+scroll-start)/13;n++){
         const x=start+n*13-scroll;
         const end=x<at(3)||x>at(22);
         const color=end?'#ef7160':(n%4<2?'#fff3c3':'#154795');
         fill(x,y-3,11,7,color);fill(x+1,y-2,9,2,'#ffffff70');
       }
     }
     for(const end of [0,25]){
       const x=end?right:left;
       if(x< -60||x>W+60)continue;
       fill(end?x:-10,0,end?W-x+10:x+10,H,'#e3e3cf');
       fill(x-4,0,8,H,'#f4f5ee');
       for(let i=0;i<3;i++){
         const center=x+(end?31:-31),y=64+i*106;
         fill(center-19,y-19,39,40,'#577887');fill(center-19,y-22,39,39,'#fafffa');
         fill(center-16,y-19,33,33,i===1?'#10766f':'#296395');label(i+1,center,y-2,20,'#fff');
       }
     }
     const x=at(d);
     swimmer(at(rivals(1)),64,.84,rivals(1)/2.03,pace(1),1);
     swimmer(x,170,1.03,phase,v,0);marker(x,123);
     swimmer(at(rivals(2)),276,.89,rivals(2)/2.06,pace(2),2);
   }
   function pace(i){return time<.25||rivals(i)>=distance?0:(swim?(i===1?1.5:1.23):(i===1?6.42:5.36))}
   function rivals(i){
     const v=swim?(i===1?1.5:1.23):(i===1?6.42:5.36);
     return limit((time-.25)*v+.095*sin(2*time+i),0,distance);
   }
   function display(){
     const age=swim?(holder?time-pressAt:0):time-lastPulse;
     meter.style.left=(started&&(hits||holder)?100*limit(age/cycle):0)+'%';
     if(swim&&started){
       const ready=holder&&age>=lo&&age<=hi;
       buttons[0].dataset.ready=String(!!ready);
       write(status,holder?(ready?'现在松开！':age>hi?'松开再试':'蓄力中…'):'继续按住');
     }
     write(counter,(swim?(Math.floor(10*d)/10).toFixed(1):Math.floor(d))+' / '+distance+' 米');
     write(clock,time.toFixed(2)+' 秒');
     progressBar.style.transform='scaleX('+d/distance+')';
     if(swim)pool();else track();
     const ageFlash=time-flashAt;
     if(!started||ageFlash<.54||v<.1&&!holder){
       const text=!started?'蓝标是你':v<.1&&!holder&&ageFlash>.54?(swim?'按住划水':'继续迈步'):flash;
       const color=started&&ageFlash<.54&&bestStroke?'#045c4c':'#15364be8';
       const width=42+text.length*19;
       c.fillStyle=color;c.beginPath();
       if(c.roundRect)c.roundRect(W/2-width/2,18,width,36,12);
       else c.rect(W/2-width/2,18,width,36);
       c.fill();
       label(text,W/2,36,20,'#ffffff');
     }
   }
   function animate(now){
     advanceTo(now);if(closed)return;
     if(!hidden&&started)display();
     frame=requestAnimationFrame(animate);
   }
   resize();display();
   listen(window,'resize',()=>{if(active())display()});
   frame=requestAnimationFrame(animate);
 };
})();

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

// Weather follows the in-game school week. Time jumps within a day never reroll it.
const campusWeather=(()=>{
 const modes=['auto','rain','sun'],stored=getItem('weatherMode','auto');
 let mode=modes.includes(stored)?stored:'auto';
 let cycle=(Number(getItem('weatherWeek',0))>>>0)%5,lastDay=day;
 let rain=0,startedSky=false,found=getItem('goldenHour',false)===true;
 let stream=null,streamLevel=-1,sheltered=false;
 const phase=()=>(day+cycle)%5;
 const rainy=()=>mode==='rain'||(mode==='auto'&&(phase()===1||(phase()===4&&time>=780&&time<940)));
 function smooth(a,b,v){const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
 function evening(){
  return !rainy()&&phase()===2?smooth(1050,1080,time)*(1-smooth(1108,1136,time)):0
 }
 function label(){return rainy()?'雨天':evening()>.36?'晚霞':'晴天'}
 const toneColor=new T.Color(),baseWater=water.material.color.clone();
 const storm={value:0},coral={value:0},elevation={value:.24};
 Object.assign(sky.material.uniforms,{storm,coral,elevation});
 // Keep the original sky intact for ordinary clear evenings and dawns.
 const skyPass=`
 if(storm>.001){
  vec2 p=d.xz/(h+.21)*1.35+vec2(clock*.022,clock*.006);
  float billow=.57*value(p)+.29*value(p*2.48)+.14*value(p*5.34);
  vec3 overcast=mix(hor,zen,smoothstep(.01,.76,h));
  overcast=mix(overcast*.63,cloud,smoothstep(.16,.87,billow));
  overcast=mix(hor,overcast,smoothstep(.01,.17,h));
  c=mix(c,overcast,storm);
 }
 if(coral>.001){
  vec3 west=normalize(vec3(-.91,elevation,-.42));
  float facing=max(0.,dot(d,west));
  float edge=length(d-west);
  vec3 afterglow=mix(vec3(1.,.44,.138),vec3(1.,.215,.265),smoothstep(0.,.33,h));
  afterglow=mix(afterglow,vec3(.369,.135,.396),smoothstep(.24,.645,h));
  afterglow=mix(afterglow,vec3(.049,.089,.279),smoothstep(.54,.94,h));
  afterglow+=vec3(.57,.286,.03)*pow(facing,6.);
  vec2 bands=d.xz/(h+.125)*vec2(1.29,3.42)+vec2(clock*.005,clock*.002);
  float streak=.47*value(bands)+.32*value(bands*2.03)+.15*value(bands*4.27)+.06*s;
  float cover=smoothstep(.397,.593,streak)*smoothstep(.014,.164,h);
  vec3 lit=mix(vec3(1.,.568,.296),vec3(.964,.204,.277),smoothstep(.42,.622,streak));
  lit=mix(lit,vec3(.251,.089,.26),smoothstep(.51,.84,streak+.15*h));
  afterglow=mix(afterglow,lit,cover*.85);
  afterglow+=vec3(.763,.383,.082)*exp(-edge*7.);
  afterglow=mix(afterglow,vec3(1.75,1.48,.881),1.-smoothstep(.043,.046,edge));
  c=mix(c,afterglow,coral);
 }`;
 sky.material.fragmentShader='uniform float storm,coral,elevation;\n'+sky.material.fragmentShader.replace('gl_FragColor=',skyPass+'\n gl_FragColor=');
 sky.material.needsUpdate=true;

 // One GPU draw for the rain. Positions wrap in world space as the player
 // walks. Both endpoints share their phase, preventing streaks across the sky.
 const streaks=3700,geometry=new T.BufferGeometry(),positions=new Float32Array(streaks*6);
 for(let i=0;i<streaks;i++){
  const a=Math.random()*34,b=Math.random()*20,c=Math.random()*34;
  positions.set([a,b,c,a,b+20,c],i*6)
 }
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));
 const uniforms={seconds:{value:0},intensity:{value:0},cover:{value:new T.Vector4()},topY:{value:0},tint:{value:new T.Color()}};
 const shower=new T.LineSegments(geometry,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float seconds,intensity,topY;
   uniform vec4 cover;
   varying float opacity;
   void main(){
    float tail=step(20.,position.y);
    float seed=fract(position.x*.617+position.z*.377);
    vec3 cell=vec3(34.,20.,34.);
    vec3 v=vec3(position.x+.69*seconds,position.y-20.*tail-seconds*(8.1+seed*4.),position.z+.165*seconds);
    vec3 pos=mod(v-cameraPosition+cell*.5,cell)-cell*.5+cameraPosition;
    float range=length(pos-cameraPosition);
    bool under=pos.y<topY&&abs(pos.x-cover.x)<cover.z&&abs(pos.z-cover.y)<cover.w;
    float visible=(under||pos.y<.075)?0.:smoothstep(.72,2.3,range)*(1.-smoothstep(10.,17.,range));
    opacity=intensity*visible*mix(.54,.06,tail)*(.52+.48*seed);
    pos+=tail*vec3(-.022,.153+.214*seed,-.005);
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
   }`,
  fragmentShader:`
   uniform vec3 tint;
   varying float opacity;
   void main(){
    gl_FragColor=vec4(tint,opacity);
    #include <colorspace_fragment>
   }`
 }));
 shower.frustumCulled=false;shower.visible=false;shower.renderOrder=4;scene.add(shower);
 const roofs=[[73.87,-47.68,7.05,1.54,5.42],[79,-52.68,1.53,5.09,3.59],[-42,-80,3.17,3.17,3.45],[48,-83,3.17,3.17,3.45],
  [-170,-68.5,20.9,17.1,10.4],[79,-67.3,1.63,10.74,19.6],[-23,-21.2,1.53,28.1,19.6],[23,-21.2,1.53,28.1,19.6]];
 function shelter(){
  const b=activeB;
  if(b&&inside(b)){
   uniforms.cover.value.set(b.x,b.z-6.8,21.49,7.36);uniforms.topY.value=b.levels*H+.3;
   return roomAt(b)?.15:.48
  }
  for(const [x,z,w,d,h] of roofs)if(abs(P.x-x)<w&&abs(P.z-z)<d&&P.y<h){
   uniforms.cover.value.set(x,z,w,d);uniforms.topY.value=h;return .58
  }
  uniforms.topY.value=-1;return 1
 }

 // A filtered, seamless bed of rain generated only after an audio gesture.
 function soundLevel(level){
  if(!sound||document.hidden||!audioCtx||audioCtx.state==='closed')level=0;
  if(!stream&&level>.001&&audioCtx.createBuffer){
   const ctx=audioCtx,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),wave=buffer.getChannelData(0);
   let brown=0;
   for(let i=0;i<wave.length;i++){
    const white=Math.random()*2-1;
    brown=brown*.93+white*.07;wave[i]=.39*white+.61*brown
   }
   for(let n=0;n<410;n++){
    const i=Math.floor(Math.random()*(wave.length-700)),freq=(920+Math.random()*3100)*TAU/ctx.sampleRate;
    for(let k=0;k<700;k++)wave[i+k]+=.123*sin(freq*k)*Math.exp(-k/113)
   }
   src.buffer=buffer;src.loop=true;filter.type='lowpass';gain.gain.value=0;
   src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start();
   stream={src,filter,gain}
  }
  if(!stream||abs(level-streamLevel)<.003&&level!==0||level===streamLevel)return;
  streamLevel=level;
  const now=audioCtx.currentTime;
  stream.gain.gain.setTargetAtTime(.138*level,now,level===0?.021:.14);
  stream.filter.frequency.setTargetAtTime(sheltered?1380:6820,now,.18)
 }
 function audio(){
  const exposure=shelter();sheltered=exposure<1;
  soundLevel(rainy()&&!air?rain*exposure:0)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)soundLevel(0)});
 function tick(dt){
  if(lastDay===4&&day===0){cycle=(cycle+2)%5;putItem('weatherWeek',cycle)}
  lastDay=day;
  const target=rainy()?1:0;
  rain=startedSky?rain+(target-rain)*(1-Math.exp(-max(0,dt)*3.7)):target;
  startedSky=true;
  if(abs(target-rain)<.003)rain=target;
  const sunset=evening()*(1-rain),night=max(smooth(1100,1162,time),1-smooth(314,396,time));
  storm.value=rain;coral.value=sunset;elevation.value=.31-.225*smooth(1052,1136,time);
  scene.fog.density=air?.00067+.0011*rain:.0048+.0058*rain;
  if(rain>0){
   const wet=(value,dayColor,nightColor)=>value.lerp(toneColor.set(dayColor).multiplyScalar(1-night+night*nightColor),rain);
   wet(skies.zen.value,0x62768d,.084);wet(skies.hor.value,0xb2c2cc,.108);
   wet(skies.cloud.value,0x9cafbe,.11);wet(scene.fog.color,0x9aafbc,.084);
   wet(sun.color,0xb7d3eb,.44);wet(hemi.color,0xd4e6f7,.63);
   sun.intensity*=1-.78*rain;hemi.intensity*=1-.135*rain
  }
  water.material.color.copy(baseWater).lerp(toneColor.set(0x577687),rain).lerp(toneColor.set(0xc99598),sunset*.75);
  if(sunset>0){
   scene.fog.color.lerp(toneColor.set(0xffad83),sunset*.88);
   sun.color.lerp(toneColor.set(0xff9559),sunset);sun.intensity*=1+.19*sunset;
   hemi.color.lerp(toneColor.set(0xffd2e8),sunset*.63);
   if(!found&&sunset>.36&&started&&!air&&!inside(activeB)&&P.pitch>-.42){
    found=true;putItem('goldenHour',true);toast('橙粉色的晚霞漫过了屋顶。已记入校园日记。')
   }
  }
  audio();
  shower.visible=rain>.004&&!air;
  if(shower.visible){
   uniforms.seconds.value+=dt;
   uniforms.intensity.value=rain*(sheltered?.48:1)*(graphic?1:1.23);
   uniforms.tint.value.set(0xd2eafa).multiplyScalar(1-.58*night);
   geometry.setDrawRange(0,graphic?streaks*2:3400)
  }
 }
 function chooseMode(next){
  if(!modes.includes(next))return;
  mode=next;putItem('weatherMode',mode);startedSky=false;
  if(!rainy())soundLevel(0);
  settings()
 }
 function options(){
  if(!sound)soundLevel(0);
  return '<div class="card"><div class="row between wrap"><strong>校园天气</strong><span class="muted">'+
   daynames[day]+' · '+label()+'</span></div><div class="row wrap line">'+
   modes.map((v,i)=>'<button aria-pressed="'+(v===mode)+'" class="'+(v===mode?'go':'btn')+
    '" onclick="campusWeather.chooseMode(\''+v+'\')">'+['自动','下雨','晴天'][i]+'</button>').join('')+
   '</div><div class="muted" style="margin-top:9px">自动模式随上学日变化。进屋后雨声会变轻。</div></div>'
 }
 return {tick,label,options,chooseMode}
})();
function weatherTick(dt){campusWeather.tick(dt)}
function weatherLabel(){return campusWeather.label()}
function weatherSettings(){return campusWeather.options()}
