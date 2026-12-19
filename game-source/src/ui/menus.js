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
$('close').innerHTML=icon('close');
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
 if(b.kind==='food'){
  box(36,51,288,99,'#c9e5df');
  label('用 餐 区',180,82,26,'#225e57');
  for(const x of [-13.5,0,13.5]){
   box(X(x)-15,165,30,12,'#fff8de');
   label(x?'侧门':'正门',X(x),122,17,'#276363')
  }
 }
 for(let x of [-19.5,19.5]){
  const u=X(x);
  box(u-12,50,24,87,'#739594');box(u-10,52,20,85,'#eef3ed');
  for(let j=0;j<7;j++)box(u-10,80+j*8,20,2,'#afc6c5');
  label('梯',u,65,18,'#234d5f');
  if(f<b.levels)label('↑',u,91,22,'#315769');
  if(f>1)label('↓',u,116,22,'#315769')
 }
 if(walkGuide.active()&&!nav.arrived){
  const x=X(nav.x),z=Z(nav.z),n=roomAt(b);
  c.beginPath();c.moveTo(X(u),Z(v));
  if(n){c.lineTo(X(roomXs(b,f)[n-1]),Z(v));c.lineTo(X(roomXs(b,f)[n-1]),Z(-1.7))}
  if(v>=-3.35||n)c.lineTo(x,Z(-1.7));
  c.lineTo(x,z);c.strokeStyle='#df8133';c.lineWidth=4;c.setLineDash([6,5]);c.stroke();c.setLineDash([]);
  c.beginPath();c.arc(x,z,8,0,TAU);c.fillStyle='#ee8428';c.strokeStyle='#fff';c.stroke();c.fill()
 }
 const caption=b.kind==='food'&&!walkGuide.active()?'刷卡用餐':nav.bridge?'沿连廊前往'+goal().name:nav.arrived?'已到达 '+f+(nav.room?'0'+nav.room:' 楼'):nav.room?'前往 '+f+'0'+nav.room:nav.text;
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
 dot(torchBase.x,torchBase.z,2.7,2.7,'#ba7334');dot(torchBase.x,torchBase.z,1.34,1.34,'#ffe699');
 rect(79,-67.3,3.1,21.5,'#e7bc96');
 for(const s of [-1,1])for(const [z,d] of [[-56.305,14.31],[-41.375,9.67]])rect(73+s*3.18,z,2.12,d,'#bd755d');
 rect(73,-50,4.24,37.04,'#c2c2bb');
 rect(79,-52.16,3.38,11.73,'#f7f5ed');rect(73.79,-47.68,13.55,3.54,'#fffdf5');
 c.beginPath();c.moveTo(67,-47.68);c.lineTo(79,-47.68);c.lineTo(79,-57.92);c.strokeStyle='#bb7241';c.lineWidth=1.16;c.stroke();dot(40.7,-72.8,4.16,4.16,'#3592a4');
 let targetPlace=goal(),[gx,gz]=gateAt(targetPlace),g={x:gx,z:gz};if(gateDepth(targetPlace)&&Math.abs(localX(targetPlace,P.x))<19&&localZ(targetPlace,P.z)<gateDepth(targetPlace))g=targetPlace;
 if(walkGuide.active()){
  walkGuide.trace(c,big);
  // g may reference the building itself. Never move it to the map pin.
  g={x:routeStop.at[0],z:routeStop.at[1]}
 }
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
function historyButtons(){
 return '<div class="row wrap line">'+btn('指引到架空层',"walkGuide.to('office',1)")+btn('参观校史展',"walkGuide.to('office',2,2)",'go')+'</div>'
}
function mapMenu(id=goal().id){
 let html='<div class="row between" style="margin-bottom:10px"><span class="muted">从广场、湖畔或空中看校园</span><button class="go" onclick="aerialView()">3D 鸟瞰</button></div><div id="bigmap"><canvas width="1485" height="1247" id="atlas"></canvas>';
 for(let b of spots){
 let [cx,cz]=b.levels?footprint(b):[b.x,b.z],x=50+(cx+18)/4.31,z=50+(cz+83)/3.62;
 html+='<button class="marker '+(id===b.id?'selected':'')+'" style="left:'+x+'%;top:'+z+'%" onclick="mapMenu(\''+b.id+'\')">'+b.name+'</button>'
 }
 html+='<svg id="mapPlayer" aria-label="你的位置" viewBox="-16 -16 32 32" style="left:'+(50+(P.x+18)/4.31)+'%;top:'+(50+(P.z+83)/3.62)+'%;transform:translate(-50%,-50%) rotate('+(-P.yaw)+'rad)"><path d="M0 -14 11 11 0 6 -11 11Z" fill="#086c9d" stroke="white" stroke-width="2.8"/></svg>';
 let b=byId[id],where=inside(b)&&b===activeB?'当前在 '+activeF+' 楼':Math.round(METRE*dist(P.x,P.z,...gateAt(b)))+' 米';
 html+='</div><select id="pickPlace" aria-label="按名称选择地点" style="width:100%;border:1px solid #c3d6d3;border-radius:10px;background:#fff;padding:9px;margin:12px 0 0" onchange="mapMenu(this.value)">'+spots.map(s=>'<option value="'+s.id+'" '+(s===b?'selected':'')+'>'+s.name+(s.levels?' · '+s.levels+' 层':'')+'</option>').join('')+'</select><div id="mapctrl"  class="row between wrap"><div><strong>'+b.name+'</strong><div class="muted">'+b.note+' · '+where+'</div></div><div class="row wrap">'+btn('步行到这里',"targetSite('"+id+"')",'go')+'</div></div>';
 if(id==='third')html+='<div class="row wrap line">'+streetCarts.map((q,i)=>btn(q.name,'guideCart('+i+')')).join('')+'</div>';
 if(dormDuty[id])html+=dormWardens.buttons(id);
 if(id==='gym')html+='<div class="row wrap line">'+btn('一楼北门 · 小卖部',"walkGuide.to('gym',1,3,'体育馆 · 小卖部','买东西',()=>buySnack(false),{shop:true,near:()=>P.y<.2&&arena.atShop(P.x,P.z)})")+'</div>';
 if(id==='office')html+=historyButtons();
 if(id==='swan')html+='<div class="row wrap line">'+btn('喂鸭子','duckPond.start()','go')+'<span class="muted">南岸 · 让五只鸭子吃饱</span></div>';
 if(id==='lib')html+='<div class="row wrap line">'+btn('缺口圆楼俯瞰',"districtAir('library')")+btn('前往阅览室',"walkGuide.to('lib',1,2)",'go')+'</div>';
 if(b.kind==='food')html+='<div class="row wrap line">'+btn('步行去点餐',"walkGuide.to('"+id+"',1,2,'','刷卡用餐',meal)")+'</div>';
 if(id==='westNorth'||id==='westSouth')html+='<div class="row wrap line"><span class="muted">步行到球场</span>'+westPitches.filter(q=>q.id===id).map(q=>btn(q.number+' 号场','toPitch('+q.number+')')).join('')+'</div>';
 if(isSeniorBlock(b)||id==='lab')html+='<div class="row wrap line">'+btn('查看状元廊',"mapMenu('zhuangyuan')")+'</div>';
 if(isSeniorBlock(b))html+='<div class="row wrap line">'+btn('楼外 · 高考倒计时','seniorBoard.show()','go')+btn('调日期','seniorBoard.config()')+'</div>';
 if(b.levels)html+='<div class="row wrap" style="margin-top:12px"><span class="muted">指引到走廊</span>'+Array.from({length:b.levels},(_,i)=>btn(i+1+' 楼',"walkGuide.to('"+id+"',"+(i+1)+")")).join('')+'</div>';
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
function guideCart(i){
 const cart=streetCarts[i];
 walkGuide.to('third',0,0,'三饭 · '+cart.name,'买'+cart.name,()=>buySnack(true),
  {at:[byId.third.x,cart.z],near:()=>nearbyCart(P.x,P.z,P.y)===cart,group:'三饭'})
}
function targetSite(id){
 if(id==='third')return guideCart(1);
 const b=byId[id];if(!b)return;
 walkGuide.to(id,b.levels?1:0,0,b.name,'结束指引',null,{group:'地图标记'})
}
function galleryHelp(){
 if(P.x>75){modal('gallery','高三连廊','两栋高三楼西侧的连廊贯通各层。','<div class="card">往南是①高三楼，往北是②高三楼。沿一楼连廊向南走到底，右转穿过白色状元廊可以到⑦实验楼东。</div>'+btn('继续走','closeMenu()'));return}
 const current=Math.round(P.y/H)+1;
 modal('gallery','教学连廊 · '+current+' 楼','沿廊道走到楼牌前，再转入走廊。','<div class="card"><h3>从校门往湖边</h3><p>从南门朝湖边看，广场左侧是⑤⑥高一楼，右侧是③④高二楼。沿两侧连廊往里直走可达东西实验楼，在尽头向广场中间转，可进入中间楼。一楼是架空层，二楼为校史展。</p><p>'+(current>4?'中间建筑设有四层，请先下到四楼。':'在中间建筑转入横向走廊，可以走到广场对面。')+'</p></div>'+btn('继续走','closeMenu()','go'))
}
function floorMenu(id){
 let b=byId[id],f=b===activeB?activeF:1;
 let html='<div class="floors">'+Array.from({length:b.levels},(_,i)=>btn(i+1+' 楼<span>'+(i+1===f?'当前楼层':b.id==='office'&&i===0?'架空层':openSchool(b)&&i===0?'102 – 103':(i+1)+'01 – '+(i+1)+'04')+'</span>',"walkGuide.to('"+id+"',"+(i+1)+")",'floor '+(i+1===f?'active':''))).join('')+'</div>';
 if(id==='third')html+='<div class="row wrap line">'+streetCarts.map((q,i)=>btn(q.name,'guideCart('+i+')')).join('')+'</div>';
 if(dormDuty[id])html+=dormWardens.buttons(id);
 if(id==='gym')html+='<div class="row wrap line">'+btn('一楼北门 · 小卖部',"walkGuide.to('gym',1,3,'体育馆 · 小卖部','买东西',()=>buySnack(false),{shop:true,near:()=>P.y<.2&&arena.atShop(P.x,P.z)})")+'</div>';
 if(id==='office')html+=historyButtons();
 html+='<h3>'+((id==='office'&&f===1)?'一楼为开放通道':'这一层')+'</h3><div class="row wrap">'+CX.map((_,j)=>!hasRoom(b,f,j+1)?'':btn(roomName(b,f,j+1),"walkGuide.to('"+id+"',"+f+","+(j+1)+")")).join('')+'</div><br>'+btn('指引到楼外',"walkGuide.to('"+id+"')")+' '+btn('校园地图',"mapMenu('"+id+"')");
 if(isSeniorBlock(b)||id==='lab')html+='<div class="row wrap line">'+btn('查看状元廊',"mapMenu('zhuangyuan')")+'</div>';
 if(isSeniorBlock(b))html+=btn('查看高三连廊','galleryHelp()')+btn('高考倒计时','seniorBoard.show()','go');
 if(isWing(b))html+='<p class="muted">'+(openSchool(b)&&f===1?'一楼中央架空，102、103 教室靠近左右楼梯。':'')+'沿走廊往广场内侧可进入教学连廊。'+(f===5?'去校史展请先下到四楼。':'')+'</p>'+btn('查看连廊方向','galleryHelp()');
 modal('floor',b.name+' · '+f+' 楼',id==='office'?'南面大梯通往二楼。从二楼中间穿到北面，平台向东、西两边下楼。':b.kind==='gym'?'南北两侧都有楼梯，沿台阶向西上二楼。':b.kind==='food'?(b.id==='food2'?'南侧贴墙梯从东向西上楼。走到顶，沿二楼外廊回餐厅。':'北侧贴墙梯从西向东上楼。走到顶，沿二楼外廊回餐厅。'):'楼梯在走廊两端。面向梯间，右侧上楼、左侧下楼。点楼层后沿金线走。',html)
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
function pickTrack(track,d){
 const saved=setCourseTrack(track);
 scheduleMenu(d);
 if(!saved)timetableNotice(false)
}
// A preview never advances the clock, issues exam stamps or settles homework.
const classPreview=(()=>{
 let round=null;
 const eligible=it=>['school','lab','lib'].includes(byId[it.place]?.kind)&&!isRecess(it)&&!/考试|月考|期中|期末|晚自习/.test(it.name);
 const key=(d,it)=>'warmup-'+schoolYear+'-'+d+'-'+it.a+'-'+it.name;
 const solved=(d,it)=>getItem(key(d,it),false)===true;
 function open(d,i){
  const it=week[d][i];
  round={it,d,i,q:eligible(it)?yjClassroom.question(it.name):null,answer:null};
  render()
 }
 function pick(n){
  if(!round||menu!=='preview'||round.answer!==null||!round.q?.answers[n])return;
  round.answer=n;
  if(n===round.q.key)putItem(key(round.d,round.it),true);
  render()
 }
 function render(){
  const {d,i,it,q,answer}=round,b=byId[it.place],dst=destination(b,it);
  const name=daynames[d]+' '+fmt(it.a)+' · '+b.name+(dst.level?' '+dst.level+'0'+dst.room:'');
  let html='';
  if(q){
   const right=answer===q.key;
   html='<div class="warmCard"><small>课前一题　·　不消耗游戏时间</small><h3>'+esc(q.title)+'</h3>';
   if(answer===null)html+=q.answers.map((s,k)=>btn('ABCD'[k]+'　'+esc(s),'classPreview.pick('+k+')','btn warmChoice')).join('');
   else{
    html+='<strong>'+(right?'答对了！　':'再想想　')+esc(q.answers[q.key])+'</strong><p>'+esc(q.why)+'</p>';
    if(!right)html+=btn('再试一次','classPreview.open('+d+','+i+')');
    const next=week[d].findIndex((v,j)=>j>i&&eligible(v)&&!solved(d,v));
    if(next>=0)html+=btn('下一题 · '+esc(week[d][next].name),'classPreview.open('+d+','+next+')')
   }
   html+='</div>'
  }
  html+='<div class="row wrap">'+btn('追踪到场','classPreview.track()','go')+btn('切换至此时段','skip('+d+','+i+')')+btn('返回课表','scheduleMenu('+d+')')+'</div><p class="muted">追踪只显示路线。到场互动时切换到这节课的时间。</p>';
  modal('preview',courseLabel(it),name,html)
 }
 function track(){
  if(!round||menu!=='preview')return;
  const {d,it}=round,b=byId[it.place],dst=destination(b,it);
  walkGuide.to(b.id,dst.level,dst.room,'',it.name,()=>{
   if(day!==d||now()!==it||time<it.a)setCampusTime(d,it.a);
   if(isRecess(it))return term.recess();
   const fn=({school:classMenu,lab:classMenu,lib:classMenu,dorm:sleepMenu,food:meal,gym:exercise})[b.kind];
   if(fn)return fn();
   const sport=({track:'run',court:'basket',pool:'swim',volley:'volley'})[it.place];
   if(sport)return playSport(sport);
   toast('已到达 · '+it.name)
  },{group:'课表'})
 }
 function invite(d){
  const list=week[d],play=list.filter(eligible);
  if(!play.length)return '';
  const done=play.filter(it=>solved(d,it)).length;
  const slot=play.find(it=>!solved(d,it)&& (day!==d||it.b>time))||play.find(it=>!solved(d,it))||play[0];
  return '<button id="weekQuiz" onclick="classPreview.open('+d+','+list.indexOf(slot)+')"><span>课前一题　'+done+' / '+play.length+'</span><strong>'+esc(slot.name)+(done===play.length?' · 重温':' · 挑战')+'　›</strong></button>'
 }
 return {open,pick,track,invite,eligible,solved}
})();
function scheduleMenu(d=day){
 const p=yearProfile(),hasCustom=!!yearSchedule().custom;
 const track=courseTrack(),direction={general:'全科',arts:'文科',science:'理科'}[track];
 const label=p.name+' · '+(edited?'自定义':direction+'示例');
 const hint=edited?'各年级单独保存。切回示例会保留修改。'+(schoolYear>1?'可在示例课表里切换文理方向。':''):
  (hasCustom?'这份示例不会覆盖已保存的课表。点“我的课表”即可切回。':'课程和时刻为游戏示例，可按自己的作息调整。');
 const home=byId[p.school].name+' '+p.level+'0'+p.room+'　·　'+byId[p.dorm].name+' '+p.dormLevel+'0'+p.dormRoom;
 const choice=(name,action,chosen)=>'<button type="button" aria-pressed="'+chosen+'" onclick="'+action+'">'+name+'</button>';
 const tracks=schoolYear===1||edited?'':'<div role="group" aria-label="文理方向">'+
  choice('文科 · 史地政',"pickTrack('arts',"+d+")",track==='arts')+
  choice('理科 · 物化生',"pickTrack('science',"+d+")",track==='science')+'</div>';
 let html=`<style>
 .weekbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
 .weekbar>div{display:flex;align-items:center;background:#e6efed;border-radius:12px;padding:3px;gap:2px}
 .weekbar button{flex:1;white-space:nowrap;padding:7px 16px;border-radius:9px;color:#325560;background:transparent;font-size:14px;font-weight:700}
 .weekbar button[aria-pressed=true]{background:#126f68;color:white;box-shadow:0 2px 4px #214d4e24}
 .weekbar>div+div button[aria-pressed=true]{background:white;color:#09655c}
 #weekCard .classLink{margin:9px 0}
 @media(max-width:780px){.weekbar button{padding:7px 8px;font-size:13px}}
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
 html+=classPreview.invite(d)+'<div id="weekCard" class="card"><div class="weekbar"><div role="group" aria-label="年级">'+
  schoolYears.map((item,i)=>choice(item.name,'pickYear('+(i+1)+','+d+')',i+1===schoolYear)).join('')+
  '</div>'+tracks+'<div role="group" aria-label="课表类型">'+choice('示例课表','pickWeek(false,'+d+')',!edited)+choice('我的课表','pickWeek(true,'+d+')',edited)+'</div></div>'+
  '<div class="classLink"><button id="openClass" onclick="homeroom.open()"><strong>我的班级</strong><span>'+esc(formName(p))+'　›</span></button><button class="btn" onclick="homeroom.enter(true)">坐下听课</button></div><b>'+home+'</b><div id="timetableNote" role="status" class="muted">'+hint+'</div></div>';
 html+='<div id="weekDays" class="tabs row">'+daynames.map((t,i)=>btn(t,'scheduleMenu('+i+')',i===d?'active':'')).join('')+'</div>';
 html+='<div id="weekTools" class="row wrap between">'+btn('调整时间','clockMenu('+d+')')+btn('编辑作息与课程','editMenu('+d+')')+btn('追踪当前课程','jumpNow()','go')+'</div><div id="weekItems">';
 const current=now();
 week[d].forEach((it,i)=>{
  const b=byId[it.place],dst=destination(b,it),prev=week[d][i-1];
  if(prev&&prev.b<it.a)html+='<div class="recessLine">'+fmt(prev.b)+' – '+fmt(it.a)+'　'+(it.a-prev.b<=30?'课间休息':'自由活动')+' · '+(it.a-prev.b)+' 分钟</div>';
  html+='<div class="course '+(day===d&&it===current&&time>=it.a?'here':'')+'"><span class="time">'+fmt(it.a)+' – '+(it.b===1440?'24:00':fmt(it.b))+'</span><strong>'+esc(courseLabel(it))+'</strong><span class="muted">'+b.name+(b.levels?' '+dst.level+'0'+dst.room:'')+'</span>'+btn(classPreview.eligible(it)?classPreview.solved(d,it)?'✓ 复习':'挑战':'参与','classPreview.open('+d+','+i+')')+'</div>'
 });
 html+='</div><div class="muted">选择周几可预览当天安排。选一节课挑战、追踪或调整时间，周五结束后回到周一。</div>';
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
function jumpNow(){
 const it=now(),b=byId[it.place],d=destination(b,it);
 const fn=({school:classMenu,lab:classMenu,lib:classMenu,dorm:sleepMenu,food:meal,gym:exercise})[b.kind];
 walkGuide.to(b.id,d.level,d.room,'',fn?it.name:'结束指引',fn,{group:'课表'})
}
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
function showPace(){
 const label=rate?rate+'×':'暂停';
 const el=$('paceBtn');el.textContent=label;
 el.setAttribute('aria-label','时间倍速 '+label+'，点击切换')
}
function cyclePace(){
 start();
 const speeds=[1,3,12,60,0,.5];
 setCampusPace(true,speeds[(speeds.indexOf(rate)+1)%speeds.length]);
 $('paceBtn').blur();
 toast(rate?'时间 '+rate+'×　·　按 F 切换':'时钟暂停　·　仍可走动')
}
function setCampusPace(clock,s){
 if(clock&&TIME_RATES.includes(s)){rate=s;putItem('dayPace',s);showPace()}
 if(!clock&&WALK_SPEEDS.includes(s)){walkSpeed=s;putItem('walkPace',s)}
 if(menu==='settings')settings()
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
 const note='<article class="diaryNote"><h3>做好眼前的事</h3><footer>规7.</footer></article>';
 const actions='<div class="row wrap authorActions">'+btn('继续游戏','closeMenu()','go')+
  (privateCode?btn('当面打赏','showAuthorCode()'):'')+btn('返回设置','settings()')+'</div>';
 modal('author','作者的话','',note+actions);
}
function showAuthorCode(){
 const code=document.getElementById('campusAuthorCode');
 if(!code||menu!=='author')return;
 modal('author','自愿支持 · 规7.','面对面打赏 · 金额自选',
  '<div class="authorPreview"><div id="privateCode"></div><div><p>游戏完全免费。自愿支持不会解锁额外内容或改变进度。</p>'+
  '<p class="muted">仅限当面使用，请勿转发收款码。</p><div class="row wrap">'+btn('继续游戏','closeMenu()','go')+btn('返回','authorNote()')+'</div></div></div>');
 $('privateCode').append(code.content.cloneNode(true))
}
let settingPage=0;
function settings(page=menu==='settings'?settingPage:0){
 settingPage=page;
 const group=(names,values,current,fn)=>'<div class="paceGroup">'+values.map((v,i)=>
  '<button type="button" aria-pressed="'+(v===current)+'" onclick="'+fn(v)+'">'+names[i]+'</button>').join('')+'</div>';
 const pageNames=['时间','操控','画面与声音','帮助'];
 const tabs='<nav class="prefTabs">'+pageNames.map((name,i)=>'<button aria-pressed="'+(i===page)+'" onclick="settings('+i+')">'+name+'</button>').join('')+'</nav>';
 const action=(value,fn)=>btn(value,fn,'btn');
 let content;
 if(page===0){
  const hint=rate===0?'时钟已暂停，仍可自由走动':rate===60?'现实 1 秒，校园里过 1 分钟':rate===.5?'现实 1 分钟，校园里过 30 秒':'现实 1 分钟，校园里过 '+rate+' 分钟';
  const timeOptions=group(TIME_RATES.map(v=>v?v+'×':'暂停'),TIME_RATES,rate,v=>'setCampusPace(true,'+v+')');
  content='<div class="prefClock"><span>'+icon(time>1110||time<370?'moon':'sun',29)+' '+daynames[day]+'　'+fmt(time)+'</span><b>'+esc(lessonStatus().title)+'</b></div>'+
   '<div class="prefBox"><div class="row between"><strong>时间倍速</strong><small>关闭面板后生效</small></div>'+timeOptions+
   '<small>'+hint+'。点顶部倍速或按 F 可随时切换。</small></div>'+
   '<div class="prefActions">'+action('调整时间','clockMenu(day,true)')+action('下一时段','nextSlot()')+action('本周课表','scheduleMenu()')+'</div>'
 }else if(page===1){
  content=turnPanel()+'<div class="prefBox"><strong>步行速度</strong>'+group(['散步','自然','快走','疾走'],WALK_SPEEDS,walkSpeed,v=>'setCampusPace(false,'+v+')')+
   '<small>步行 '+walkSpeed+' 米/秒　·　奔跑 '+runPace()+' 米/秒</small></div>'
 }else if(page===2){
  content='<div class="prefBox"><strong>画面</strong><div class="prefActions">'+
    group(['流畅','标准'],[0,1],graphic,v=>'if(graphic!=='+v+')switchGraphics();settings()')+
    group(['30 帧','60 帧'],[30,60],frameTarget,v=>'setFrameTarget('+v+')')+'</div></div>'+
   schoolMusic.card()+'<div class="prefActions">'+action(sound?'环境音效　开':'环境音效　关','sound=!sound;putItem(\'sound\',sound);initSound();settings()')+'</div>'+weatherSettings()
 }else{
  const keys=[['WASD','行走'],['Shift','奔跑'],['空格','跳跃'],['E','互动'],['V','切换视角'],['Tab','任务手帐'],['G','对准路线'],['F','时间倍速'],['T','课表'],['M','地图'],['B','校园航拍'],['H','设置']];
  content='<div class="prefBox"><strong>沿金线走到目标</strong><p>点箭头或按 G 对准路线。楼梯中途在平台转身，沿另一段继续走。到达后按 E 或点互动按钮。</p>'+
   '<div class="prefKeys">'+keys.map(([key,name])=>'<span><kbd>'+key+'</kbd>'+name+'</span>').join('')+'</div></div>'+
   '<div class="prefBox">电脑点击画面锁定鼠标，Esc 释放。手机横屏，左侧移动，右侧转头。<p>进度保存在本机浏览器。手帐的「全部」里可以立即存档。</p></div>'+
   idCard()+classLink()+'<div class="statbox">'+[['学习',progress.study],['活力',progress.health],['交友',progress.social],['校园卡','¥'+progress.card],['到访楼栋',progress.visited.filter(s=>byId[s]?.levels).length+'/'+sites.length]].map(([k,v])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div>'+'<div class="card muted"><h3>校园原型与资料</h3><p>以广东省阳江市第一中学城南高中部为背景。参照校园分布图和航拍，搭建教学连廊、中心湖、两座饭堂和宿舍区。前后座用来区分游戏中的入口。状元廊按白拱照片与卫星图摆放，首层通行路线、各处尺寸、假山与亭子点位均为推定。楼栋位置、楼层、室内格局、校服、人物和日程均为游戏设计，未经学校核实，不能作为现实导览或上课依据。</p><a href="https://www.sohu.com/a/146065617_689062" target="_blank" rel="noopener">招生简章</a><a href="https://yj.bendibao.com/news/2023718/7481.shtm" target="_blank" rel="noopener">新生报到</a><a href="https://static.nfnews.com/content/202506/11/c11387428.html?enterColumnId=2214" target="_blank" rel="noopener">校园景观</a><a href="https://pc.nfnews.com/83/2381918.html" target="_blank" rel="noopener">课堂报道</a></div>'
 }
 modal('settings','游戏设置','','<div class="prefSheet">'+tabs+'<div class="prefBody">'+content+'</div>'+authorCard()+'</div>',false);
 $('panel').classList.add('prefs')
}
function nextSlot(){
 let i=week[day].findIndex(v=>v.a>time);if(i<0)skip((day+1)%5,0);else skip(day,i)
}
function taskMenu(){
 const period=lessonStatus(),breakLink=period.rest&&!manual?btn(esc(period.title+' · '+period.detail),'term.recess()'):'';
 if(walkGuide.active()){
  const q=routeStop,nav=walkGuide.guidance();
  return modal('task','步行指引 · '+q.title,period.title+' · '+period.detail,
   '<div class="card"><h3>'+esc(nav.text)+'</h3><p>沿地面金线走，点箭头或按 G 对准路线。到达后按 E 或点互动按钮，'+esc(q.label)+'。</p></div><div class="row wrap">'+
   btn(nav.here?esc(q.label):'继续步行',nav.here?'walkGuide.use()':'closeMenu()','go')+
   btn('查看地图','mapMenu()')+btn('取消追踪','walkGuide.pause()')+breakLink+'</div>')
 }
 const b=goal(),f=destFloor(b),t=now(),active=!manual;
 modal('task',active?period.title:'地图标记',destText()+' · '+navigation().text,
 breakLink+'<div class="card">'+(active?'<h3>'+daynames[day]+'　'+fmt(t.a)+' – '+(t.b===1440?'24:00':fmt(t.b))+'</h3><p>'+(t.a>time?'还有 '+Math.ceil(t.a-time)+' 分钟开始。':'当前活动还有 '+Math.ceil(t.b-time)+' 分钟。')+(b.levels?'走到楼梯口可按 E 查楼层，进房间后按 E 互动。':'到达后按 E 互动。')+'</p>':'<p>在小地图上找到橙色圆点，朝它走。</p>')+
 '<div class="row wrap">'+btn('查看地图',"mapMenu('"+b.id+"')")+btn('步行指引',active?'jumpNow()':"targetSite('"+b.id+"')",'go')+btn(active?'下一时段':'取消标记',active?'nextSlot()':'manual=null;closeMenu()')+'</div></div>')
}
function result(text,minutes=0,learn=0,sport=0,friend=0,cost=0,event=''){
 if(progress.card<cost){toast('校园卡余额不足');return}
 const award=awardStage(event),invite=event?settleInvite(event):'',stamp=event==='lesson'?term.study():'',note=bondEvent(event),work=hwClass(event,now().name),story=youth.note(event);
 const table=mealInvites.note(event),broadcast=chapterPath.note(event);
 if(award||invite||note||stamp||work||story||table||broadcast)text=[broadcast,table,award||invite||table?'':text,award,invite,note,stamp,work,story].filter(Boolean).join('　');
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
  const name=studentName(data.actor),bonus=offer.event==='lesson'?'study':sports.includes(offer.event)?'health':null;
  return {...offer,actor:data.actor,name,place,level,room,bonus,site,
   where:site.name+(level?' · '+level+'0'+room:''),
   reward:bonus?'交友 +2　'+(bonus==='study'?'学习':'活力')+' +1':'交友 +3'}
 }
 function current(){return resolve(progress.invite)}
 function card(q,active=false){
  const id=offers.findIndex(t=>t.id===q.id);
  const actions=active?
   btn(atDestination(q)?'和同学赴约':'步行赴约','friendBoard.travel()','go')+btn('放弃','friendBoard.cancel()'):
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
  html+='<div class="row between wrap" style="margin:4px 0 10px"><strong>同学邀请板</strong><div class="row">'+btn('找人聊聊','friendBoard.contacts()','go')+btn('换一批','friendBoard.rotate()')+'</div></div>';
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
  if(!atDestination(q))return track();
  closeMenu();
  if(sports.includes(q.event))return playSport(q.event);
  if(q.event==='visit')return result('一起看了天鹅喷泉。',5,0,1,0,0,'visit');
  if(q.event==='meal')meal();else if(q.event==='rest')sleepMenu();else classMenu()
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
 // Each answer has a different reply now and a consequence on the next visit.
 // Familiar names share one conversation history even when several path
 // segments use different walker IDs. Appointments still use the original ID.
 const voices={
  '大哥':['嘴硬护短','兄弟，水拿着。少想啊，买二送一，刚好多出来的。','别说谢，兄弟之间讲这个多生分。下回我投丢了，你可别笑。'],
  '舍':['爱操心的开心果','你又没带伞吧？全寝的天气预报都靠我一个人看。','你先聊，我耳朵听着呢，手上还得给他们补个闹钟。'],
  '小v':['满脑子漫画分镜','等下！你刚才转身那个动作，我要画进班刊里！','我得记下来。你刚才说这句话的时候，头顶上绝对有个小灯泡！'],
  '丁真':['迷糊的发明家','见过我的笔吗？哦，耳朵上。先别笑，我有了个新点子。','我好像想到办法了，等下，我刚才想的是哪件事来着？'],
  '分志':['好奇心旺盛','快看我相机的第三张，放大，左下角！看出什么没？','这儿有个细节挺有意思的，我得翻翻之前拍的照片。'],
  '小林':['慢热又细心','你上次借我的笔，笔尖有点松。我给你拧好了。','嗯，我记得。上次你说这话的时候，还捏着笔帽。'],
  '阿乐':['好胜又傲娇','谁在等你啊？我就站这儿……练习原地运球。喏，你的水。','碰个拳而已，别笑！我可没说下场还跟你一队。'],
  '小晴':['爱做白日梦','我刚才又走神了。你觉得云落到地上会不会弹起来？','我刚在脑子里演了一遍。要是能把想的放给你看就好了。'],
  '子轩':['严谨的数字迷','校门到教室是四百三十二步。你怎么比我少走了七步？','我算算……算了，这次信你的直觉。'],
  '阿澄':['直爽的行动派','要帮忙就说。我把袖子都卷好了。','行！缺什么我去借，还有十分钟，来得及。'],
  '晓雨':['温柔的倾听者','你慢慢说，没想好也没关系。我先陪你坐一会儿。','你刚才好像还有半句话没说完，我在听。'],
  '小冉':['胆小却爱挑战','我刚才默念了三遍开场白。好啦，现在能跟你说话了。','要不我也试一次？你陪我站一小会儿就行。'],
  '阿杰':['热心肠的吃货','跟你说，鸡腿要挑小的，入味。大的那只我帮你解决。','一说起这个我就想起咱们饭堂的窗口。先声明，我真没饿。'],
  '小程':['爱拆爱修','有回形针吗？我保证这回装完一个零件都不多。','你手里那支笔能借我拆……啊，借我写两个字吗？'],
  '柏言':['一本正经讲冷笑话','请问，迟到的钟该写检讨吗？它可是一秒都没旷过工。','我认真思考了整整两秒。结论是，还得再想两秒。'],
  '阿昕':['节奏感十足','嘘，听听！楼上拖椅子，楼下拍球，正好一个八拍。','等一下，你把最后几个字再说一遍，正好踩在拍子上。'],
  '嘉琪':['爱张罗也怕冷场','咱们还缺个能给我使眼色的，气氛不对你就眨两下。','一会儿我来喊大家。你也得来，一个都不许少。'],
  '文浩':['爱逞强又敢认输','先说好啊，我已经练过了。要是没成，你可以笑三秒。','我要说我早就猜到了，你信吗？行吧，其实差一点。'],
  '梓欣':['念旧的收藏家','这张旧饭票你还要吗？我差这一种就凑齐四个颜色了。','记不记得咱们头一次聊天？我还留着那天的日历页。'],
  '雨桐':['耐心的自然迷','轻一点，那片叶子底下有颗卵。我盯了它整整三天。','你说话的时候，有只小蝴蝶停在窗台上。现在才飞走。'],
  '阿源':['爱猫的观察派','换了新眼镜才发现，饭堂门口居然有两只一模一样的猫。','说来也怪，今天那两只猫都在跟着我。不会是眼镜反光吧？'],
  '林溪':['细腻又含蓄','能坐一会儿吗？刚好有束光落在你的袖子上。','这句要是画下来，我想给你留一点空白。让你自己填。'],
  '周遥':['在意每个声音','刚才有人叫你，我还以为是耳机里的录音。','嗯，接着说。耳机早就摘了，你说的我都听得见。'],
  '许棠':['浪漫又直率','我想给今天取个颜色名，刚好缺个一起抬头看的人。','今天又多了个颜色。你猜我会用哪支笔记这件事？'],
  '陆扬':['擅长为人加油','现在迎面走来的是本场最受欢迎的选手！别躲，说你呢。','精彩！要是刚刚有观众，现在一定有人在鼓掌。']
 };
 const penPals=['林溪','周遥','许棠','陆扬'];
 const stories={
  '小林':['借书卡上的空格','借来的书里有片叶子，夹在一句话中间。我怕弄碎了。',
   ['折个纸袋，夹回原处。','我留个小窗，看得到叶脉。','新借书的人在小窗边画了个太阳。'],
   ['交给图书管理员吧。','好，我记一下页码。','管理员找到失主了。那是她上学期的第一片书签。']],
  '阿乐':['球场上的重赛','最后一球擦到我的指尖才出界，只有我看见了。要重来吗？',
   ['跟大家说清楚。','好。输一分也比心里挂着这事强。','那一分还了！下一场他们点名要我当裁判。'],
   ['我陪你去找裁判。','谢了。等我先开口。','那天咱俩过去才知道，对面也在找裁判说自己碰了球。']],
  '小晴':['给云上门牌','我画了个住在云上的人，信往哪里寄才好呢？',
   ['寄到教学楼的最高层。','收件人得自带梯子咯。','有人在我画的天台上放了个邮筒。'],
   ['折成纸飞机投递。','快递员得挑个顺风天。','昨天飞机停在了树梢。看来收件人搬家了。']],
  '子轩':['跑道的误差','同一圈你跑了六百步，我跑了六百四十步。咱们测测原因？',
   ['换道跑一次。','控制变量，正合我意。','换完道你只多走三步，看来还有其他因素。'],
   ['咱俩比比腿长？','这项数据我有点不想记。','我量过了。差两厘米，你别笑。']],
  '阿澄':['倒下的招牌','义卖摊的招牌又倒了。我拿了胶带，你有主意吗？',
   ['拿两本字典压住底边。','你按住牌子，我去借。','字典借来了，顺便抓出招牌上两个错字。'],
   ['剪成两块挂在桌前。','剪刀就在这儿！','牌子稳了，来买东西的人都以为我们还接裁缝活。']],
  '晓雨':['没说出口的话','同桌说月考没考好，问完分数又不说话了。要给她写点什么吗？',
   ['写上我也没考好的那一科。','那我也写。先让她知道我们都懂。','她把纸条还给我了，背面写着一起加油。'],
   ['先陪她去吃饭吧。','嗯，她不提我就不问。','走到饭堂她终于开口了，问我们周末能不能一起复习。']],
  '小冉':['第一次举手','那题我会，可老师一回头，手就举不起来了。',
   ['我先举，你来补充。','好，我先悄悄说给你听一遍。','你看见没？今天我自己举手了！'],
   ['把解法写给老师看。','这个我能行。纸上又不会结巴。','老师让我把解法贴在后面，已经有三个同学来找我问题啦。']],
  '阿杰':['最后一颗鱼丸','咱俩一人两颗，碗里还剩一颗。怎么分才公平？',
   ['切开一人一半。','好，汤溅到谁谁先吃。','上次那颗鱼丸切开还有馅，今天我直接打了两份。'],
   ['留给最后到的同学。','那我得忍住别盯着它看。','最后到的阿乐刚好也带了颗鱼丸。这下又多一颗。']],
  '小程':['摇头的电扇','我的小风扇修好了，只剩底座没装。借我样东西当支架？',
   ['试试长尾夹。','夹住笔筒就能转向，妙啊。','昨天风扇转了三圈，给我的笔全吹到桌底去了。'],
   ['用我这个旧眼镜盒。','还能折叠，带回宿舍方便。','眼镜盒装上了！开盖吹风，合盖收摊。']],
  '柏言':['冷笑话征集','我要去讲台上热场，可我的笑话只能降温。有什么补救办法？',
   ['先问大家热不热。','不错，冷场也算对症了。','昨天大家喊热，听完一致要求关风扇。'],
   ['我来当第一个笑的人。','麻烦笑得自然点，别吓着后排。','你笑得太自然了，我现在都怀疑自己挺幽默。']],
  '阿昕':['打错的节拍','我把节拍打快了半拍，结果全班都跟着唱快了。要不要改回来？',
   ['把副歌也改快点。','来，跟我试一次，三、四！','现在一到副歌全班都站起来了，像开演唱会。'],
   ['放慢，留两拍换气。','对哦，后排快喘不过气了。','你留的那两拍全班一起吸气，声音比伴奏还齐。']],
  '嘉琪':['合照里的空位','每次拍合照，举相机的人都不在里面。想个办法把大家都拍进去吧。',
   ['用定时拍摄。','十秒足够我从相机后面跑回去吧？','赶上了！照片里的我两只脚都还没落地。'],
   ['对着玻璃拍倒影。','前排蹲一蹲，让摄影师也露个脸。','合照洗出来了，背后的云也入镜了。']],
  '文浩':['平衡挑战','我夸下海口，能把三本书顶在头上走完整条走廊。现在腿有点抖。',
   ['先从一本开始。','那我先把最厚的放回去。','一本也掉了。好吧，我承认自己只适合端汤。'],
   ['实话实说，换个项目。','行，我去跟他们认输。','认输了才发现，全班只有我把这事当真了。']],
  '梓欣':['即将消失的铃声','听说下学期要换铃声了。怎样把现在这段留住呢？',
   ['找周遥录一段。','好，我会记得写上日期。','周遥连大家抢着冲出门的声音也录进去了。'],
   ['写成简谱，贴进日记。','我哼一遍，你帮我听听准不准。','谱子夹好了，翻到那一页我就想收书包。']],
  '雨桐':['叶背的访客','小虫刚从卵里钻出来，明天打扫花坛，怎么提醒大家？',
   ['做个小纸牌。','字写大些，远远就能看见。','大家都绕开了，还有人每天在牌子上记它的身长。'],
   ['请值日生一起观察。','我把放大镜也带来。','值日组比我还上心，已经给它起名叫小叶了。']],
  '阿源':['两只小橘','饭堂那两只橘猫，一只亲人一只怕生，总不能每次都认错吧？',
   ['看看尾巴上的花纹。','你等会儿，我翻翻相册。','找到了！怕生那只的尾巴末端有个白点。'],
   ['让它们自己决定靠不靠近。','嗯，那我就坐在树下看书。','这回两只都过来了。一只坐左边，一只趴我书上。']],
  '林溪':['没画完的肖像','我画你画到一半，才发现你一直在看窗外。你在看什么？',
   ['看影子爬上黑板。','那我给你添一点树荫。','你说的影子画好了。我把日期藏在了树影里。'],
   ['看玻璃上的你呀。','啊……我还以为你没发现。','上次那张画，多了个窗户里低头画画的人。']],
  '周遥':['空白的两秒','广播稿读完还剩两秒。我想留给那个总戴着耳机走路的人。',
   ['留一声轻轻的晚安。','离话筒近一点，像说悄悄话。','晚安播出去以后，有人给广播站送了张写着早安的卡片。'],
   ['放两秒真正的安静。','让大家听听自己身边的声音。','昨天那两秒刚好有鸟飞过。听众问我在哪儿录的。']],
  '许棠':['晚霞的另一半','今天把橘色用光了，色卡上还差半边天。你会填什么？',
   ['海面那种蓝。','好，就叫落进海里的橘子。','那格色卡我折了一下，合起来刚好是海平线。'],
   ['留白，明天接着涂。','明天也陪我来啊，谁先走谁请喝汽水。','我等到橘色了。两天的天空拼在一起，竟然看不出接缝。']],
  '陆扬':['替补的高光','替补整场没上场，却帮队里喊哑了嗓子。我的解说漏了他，该怎么补？',
   ['请全场给他掌声。','我喊到他名字的时候，你第一个拍手！','他听到掌声愣住了，然后给大家鞠了个躬。'],
   ['赛后单独采访他。','好主意。等他嗓子好了我就去。','他说喊得最大声那一下，是看见队友进了第一个三分球。']],
  '大哥':['球场边的第六人','有个同学一到分组就假装系鞋带。刚才我数了，他那双鞋都没鞋带。怎么喊他上场才好？',
   ['说我缺个传球搭档。','你先跑，我给你们两个掩护。','你那位搭档今天来得比谁都早，手里还抱着两个球。'],
   ['我也坐下，问他想不想打。','那我先不催。给你们留两瓶水。','他其实更想当裁判。昨天吹我三次走步，哨子都快吹破了。']],
  '舍':['宿舍门上的暗号','早上我替整间宿舍关了五个闹钟，全寝就我醒着。明天要不换个办法？',
   ['录一段饭堂开窗的声音。','等我捋直舌头。下一位同学，蛋要几个？','这招真行。我话还没说完，上铺就伸出两根手指。'],
   ['最后一个起床的负责点歌。','这算惩罚吗？我们宿舍五个主唱啊。','今天五个主唱全准时起了。原来谁也不想听别人唱。']],
  '小v':['藏在班刊里的彩蛋','我给班刊留了个小角落。要画什么，翻到最后一页的人才会笑？',
   ['让鸭子穿校服，背书包。','背带放哪儿啊？算了，书包里再放一只鸭子。','班刊发了。有人在那两只鸭子旁边写了咱俩的名字。'],
   ['画一条回到第一页的捷径。','让小人从页脚跑过去，拐个弯，刚好追上扉页的公交车。','你那条捷径害得我同桌翻了三遍班刊。他说还想再坐一站。']],
  '丁真':['纸飞机的返航线','折飞机用的这张草稿纸，背面全是错题。我想让它飞回来，你说怎么折？',
   ['把右边机翼往上翘一点。','试试。要是飞到前排，帮我跟班长解释一下。','飞机绕了一圈回来了。班长给我把第三题改对了。'],
   ['写个回信地址，交给风。','那就写靠窗第三排，午休请勿打扰。','飞机回来的时候多了张邮票，是隔壁班用橡皮刻的。']],
  '分志':['湖边的失物招领','刚捡到一张画着天鹅池的地图，红叉画在水里。我要不要去找画地图的人？',
   ['先把地图倒过来看看。','等等，倒过来这不就是饭堂门口吗？','红叉那边有台自动售卖机。失主说那是他最后一瓶汽水消失的地方。'],
   ['问问每天来画画的同学。','带上夹子，今天湖边风大，别又飞走一张。','找到人了！那张图画的是倒影。红叉标的是今晚月亮的位置。']],
  // Campus-chat punchlines have two different callbacks, just like personal stories.
  mic:['康神开播了？','康神开播了？真的假的？我点开咱班校庆试播，屏幕上只有一个保温杯。还在冒烟！',
   ['打个招呼，杯神早。','哈哈哈，他一抬杯子，后面小黑板上写着「调试中」。','康同学给杯子办了张工作证。我连夜补了张证件照。'],
   ['让康同学把镜头抬高点。','他抬了。好，直播间从看杯子升级到看天花板了。','康同学说掌握诀窍了。今天终于拍到了他半边眉毛。']],
  signal:['康神的试音','群里全在刷「康神开播了？真的假的」。我在广播站听了三遍，他刚才只说了一个字。',
   ['我猜，是“喂”？','答对了。左耳一声喂，右耳一声喂，立体声。','康同学让我把两声「喂」剪成广播站片头，你来当监制吧。'],
   ['那也得给人家点掌声。','收到，我录一段。三、二、一……怎么只有咱俩拍手？','那段掌声我放给他听了。他说第一次试音有两个观众，够了。']],
  sleepy:['开机进度 1%','全寝都说自己醒了。我一关灯，六台设备同时进入省电模式。',
   ['把闹钟备注改成“今天周六”。','你小子想让整层楼恢复出厂设置啊？','有人看见周六两个字，坐起来问了一句「那怎么还响」。'],
   ['喊一句“早餐剩最后一份”。','这一嗓子，把隔壁寝都喊上线了。','早上室友给我带了两份早餐。说怕我跟人抢。']],
  snark:['顺路的水','别瞎猜！我绕操场走两圈是为了凑步数。给你送水只是顺路。',
   ['原来跑道还经过我们班啊。','……体育老师新画的！你快喝，冰都要化了。','你们班门口正式列入我的训练路线了。少得意，今天也顺路。'],
   ['那我明天也顺路一回。','随便你。无糖的，别冰。记不住就算了。','我在操场慢慢走了两圈。才没有特意等你送水呢。']],
  zaj:['群里的暗号','阿杰在群里只打了两个字「杂口」，楼下就有人举着筷子跑了。这是什么接头暗号？',
   ['你也发个“杂口”试试。','好家伙，我才发出去，阿杰回了张饭堂空座的照片。','现在喊「杂口」，连值日生都知道要给我们留个座了。'],
   ['先问阿杰是不是手滑。','他说自己本来想发“咋过来”，打到一半被人拉去排队了。','阿杰把群名改成「杂口分队」了，手滑还滑出个组织来。']],
  chicken:['鸡腿保卫战','唔使跑，唔使跑！我啱啱睇过，窗口还剩……哎？我那么大盘鸡腿呢？',
   ['刚才是谁说不用跑的？','我撤回！来份番茄炒蛋，给受伤的心补点颜色。','我练会看窗口了。先看阿姨手里有没有新盘子，再看鸡腿。'],
   ['看你右手边，阿姨刚端来一盘。','救星啊兄弟！我刚想发个寻鸡启事。','窗口阿姨现在一见我就笑，问我今天有没有丢东西。']],
  rest:['午睡体验卡','我感觉刚闭了三秒眼，午休怎么就快到期了？这个体验卡能续费吗？',
   ['眼一闭一睁，直接周五。','这也太快了，我周四的奶茶还没喝！','上次那个梦续上了。真到周五了，奶茶店却没开门。'],
   ['先把脸上那条书脊印擦掉。','怪不得同桌刚才喊我精装版。','我换本薄的垫着睡了。现在他们喊我平装版。']],
  bug:['下课铃延迟','铃响了，老师还在说“最后一句”。你说咱们班的下课键是不是卡住了？',
   ['按一下撤回上课。','好家伙，撤回失败。已超过四十分钟。','我给班里做了个纸键盘，最大那个键写着下课。'],
   ['检查一下有没有开循环播放。','还真是！我在黑板上数到第三个“最后”了。','今天老师自己说漏了嘴，“我们再讲最后两句”。']],
  formula:['大脑掉线','刚才那道题，老师一问“听懂了吗”，我点头的速度比网速快。现在脑子里只剩个等号。',
   ['同款等号，凑一起能拼个井字。','正好拿来下棋。等等，答案好像就在等号左边。','那个井字我留着了。老师问我怎么把坐标系画成了四条线。'],
   ['我给你开个热点，先看第一步。','收到，信号两格，已经能认出题目了！','今天老师又问懂没懂。我等自己真算出来才点头。']],
  color:['今日限定皮肤','教学楼限时换装，橙粉渐变，免费体验。等云飘走就绝版啦！',
   ['求返场，我刚低头系鞋带。','来我这边，玻璃窗里还有最后一小片。','上次错过的橙粉色，我补在色卡背面了，拿去吧。'],
   ['你眼镜上还有隐藏款。','诶？你别动，我在你眼睛里也看见了。','隐藏款有名字了，叫“多看你一眼”。']],
  quiet:['晚自习降噪','刚才全班安静到能听见肚子叫。后排有人小声问，是谁把音量开满了？',
   ['有请下一位肚子老师。','我差点笑出声。别看我，我这边已经静音了。','同桌今天带了两片饼干，说给肚子老师发出场费。'],
   ['往后传块饼干救个场。','收到，悄悄的，包装袋比肚子还响。','今天人家还了一盒饼干。你那块还会生利息呢。']],
  duckClip:['最后一名逆袭','我把你喂鸭子那段配了个体育解说。最后那只一加速，旁边的人都站起来了。',
   ['加一句，弯道超鸭！','好！就配在它两只脚疯狂划水的地方。','广播站说“弯道超鸭”一放，整个田径队都跟着笑了。'],
   ['赛后采访一下冠军。','我问它获奖感言，它对着话筒啄了三下。','那三下啄话筒的声音被剪成了节拍，特别上头。']],
  replay:['球场原声','你带回来的球场录音我听了。喊“再来一个”最大的那位，一直说自己没喊。要不要放慢听？',
   ['放慢一半，听听破音那段。','哈哈哈哈哈，这动静！像拉开了宿舍那扇铁门。','慢放版已被本人认领。他说原速更帅。'],
   ['给他留点面子，加段欢呼。','行，安排全场起立！下一秒全场都得跟着他喊。','配完了。现在这段听起来像咱班刚拿了总冠军。']],
  coverShot:['合影显眼包','动漫社那张合影我放大看了，后排的心比歪了。咱们要不要抢救一下？',
   ['帮它画只翅膀。','对喔，心都飞出去了，谁还能比得正！','我加了两条速度线，后排那位已经拿它当头像了。'],
   ['保留原片，命名为心动超速。','这四个字好，我去找张亮色的纸。','照片贴出来了。后排那位拉着我又比了一遍，还是歪的。']],
  bench:['赛后发布会','听说你跟大哥投完五个球，连球都被拉去开会了。来，接受一下本台采访！',
   ['本场最佳，再次颁给捡球的人。','获奖者想说两句吗？哦，他抱着球跑了。','大哥说下场他负责投，你负责争取这个奖。'],
   ['战术保密，详细情况请问篮筐。','篮筐保持沉默，看来两边都签了保密协议。','今天有个同学真去问篮筐了，篮筐给他回了个盖帽。']],
  dawn:['早读前的一分钟','我一紧张就把背过的诗全忘了。趁老师还没来，帮我试试？',
   ['你背上句，我接下句。','说好了，我要是接不上你就把声音放大点。','今天抽背我居然没卡壳。轮到下句时，我还下意识往你那边看。'],
   ['把每句的第一个字画出来。','这句开头是风。我画一顶飞走的帽子。','帽子真管用。老师还问我为什么背诗前总是抬头。']],
  break:['下课铃后','隔壁班每节课下课都有人准时来我们窗边站十秒。你猜他在看什么？',
   ['这边能看到篮球场。','有道理。刚才他手里还捏着一张赛程表。','猜错啦，他是来给我们班的乌龟计时的。今天爬了半块砖。'],
   ['去问他，顺便认识一下。','走。我负责开口，你别笑。','上回认识的那位让我带句话。他们班的小乌龟想跟我们班的比赛。']],
  lesson:['课桌的秘密','刚才做题，橡皮一掉，桌底下居然还有三块和它长得一模一样的。',
   ['排成一队，等失主来认。','我来写失物招领。认领时请描述缺角的位置。','四块橡皮认走了三块。最后一块是老师的，原来他上学期就丢了。'],
   ['把自己的画个记号。','我画一颗星。下次再掉就能一眼认出来。','那颗星被同桌补成了北斗七星，他说这样更容易找。']],
  lunch:['饭堂的最后一勺','今天汤里有块冬瓜切得特别像小船。给它起个名字？',
   ['就叫乘风破浪号。','那我先给它腾块海面出来。','昨天那艘小船被阿杰一口吃了。他说这是进港。'],
   ['叫它周五放学号。','这艘得开快点，我想早点到周五。','阿姨听说了咱们的船名，今天给我打了一整支舰队。']],
  noon:['午休小插曲','我梦见自己在跑接力，一睁眼，手里竟然真的握着一支笔。',
   ['下一棒交给我。','接稳了，终点是那张没写完的练习卷。','你接过那支笔之后我又睡着了。这回梦见你替我们拿了冠军。'],
   ['你先看看脸上有没有公式。','有吗？完了，我刚才趴的是数学书。','镜子里只看见半行字，刚好是那道题最关键的一步。']],
  sunset:['放学后的五分钟','楼顶的云只剩一点金边了。再走快些，还是停一下？',
   ['等它变成粉色。','那就停一会儿。你看，连玻璃窗都变色了。','上回那片粉色的云，我用三支彩铅才调出来。'],
   ['往湖边跑，争取看两片天。','书包带系紧，最后到的人帮忙拍照。','照片洗出来了，湖里的云比天上那片还清楚。']],
  evening:['晚自习的纸条','晚自习最后十分钟，整层楼都在翻书。你有没有觉得像在听海？',
   ['再加一支笔敲桌子就是雨。','那我轻一点，别让前排发现这场雨。','前排听见雨声了，还借给我一把伞。'],
   ['听见了。明天也坐窗边吧。','我把靠窗的位置留给你。带件外套，风有点大。','你猜今天坐窗边听到了什么？操场上有人拿口琴吹下课铃。']],
  free:['校服口袋里的宝藏','刚从旧校服里翻出一张小卖部的收据。上面那款冰棒早就不卖了。',
   ['夹进毕业纪念册吧。','好，我把当时的价钱也描清楚。','现在纪念册里还有一张球票和一片树叶。都从校服口袋里找到的。'],
   ['问问大家还记不记得味道。','我猜是菠萝。你负责问，我来数票。','全班一半说菠萝，一半说橘子。最后阿姨说那是芒果。']]
 };
 function timeTopic(){
  const slot=now();
  if(time<470)return 'dawn';
  if(time>=1110)return 'evening';
  if(time>=1020)return 'sunset';
  if(isRecess(slot)||slot.a>time&&slot.a-time<=20)return 'break';
  if(byId[slot.place]?.kind==='food'||time>=680&&time<750)return 'lunch';
  if(time>=750&&time<850)return 'noon';
  return ['school','lab','lib'].includes(byId[slot.place]?.kind)?'lesson':'break'
 }
 // Recognise a classmate across different paths and keep old saves readable.
 const memory=w=>progress.smallTalk?.[w.name]??progress.smallTalk?.[w.i];
 // All "live" chatter is local to the game. Nothing queries external streams.
 const dated=()=>schoolYear+'-'+day+'-'+seniorBoard.interval();
 function buzz(w){
  const takes=progress.broadcast?.takes;
  const action={
   '分志':takes?.sound?.value==='ducks'&&'duckClip',
   '周遥':takes?.sound?.value==='sport'&&'replay',
   '林溪':takes?.cover?.value==='photo'&&'coverShot',
   '陆扬':progress.brother?.rounds&&'bench'
  }[w.name];
  const seen=progress.heard??{};
  if(action&&!seen[action])return action;
  const moment=timeTopic();
  const topic={
   '舍':moment==='dawn'&&'sleepy',
   '阿乐':'snark',
   '阿源':['break','lunch','sunset'].includes(moment)&&'zaj',
   '阿杰':['lunch','sunset'].includes(moment)&&'chicken',
   '小晴':moment==='noon'&&'rest',
   '小程':moment==='break'&&'bug',
   '丁真':moment==='lesson'&&'formula',
   '许棠':moment==='sunset'&&'color',
   '晓雨':moment==='evening'&&'quiet',
   '小v':'mic',
   '周遥':'signal'
  }[w.name];
  if(!topic)return;
  const stamp=dated();
  if(seen[topic]===stamp||seen[w.name]===stamp||(['mic','signal'].includes(topic)&&seen.stream===stamp))return;
  return topic
 }
 function contacts(){
  const recent=(progress.chats||[]).slice(-4).reverse();
  const guest=Number(Object.keys(campusNicknames)[day]);
  const group=Object.keys(campusNicknames).map(Number);
  const chatter=[...group,...names.keys()].filter(i=>walkers[i]&&buzz(walkers[i]));
  const ids=[...recent,guest,...chatter,...Array.from({length:4},(_,j)=>(day*4+j)%names.length)];
  const shown=new Set();
  function card(w,action){
   if(!w||shown.has(w.name))return '';
   shown.add(w.name);
   const last=memory(w),news=buzz(w);
   const title=news?'群聊 · '+stories[news][0]:last&&stories[last.topic]?'接着聊 · '+stories[last.topic][0]:stories[w.name][0];
   return '<button class="card row" style="text-align:left;gap:10px;width:100%;padding:6px 14px" onclick="'+action+'">'+
    '<span style="display:block;width:51px;height:60px;overflow:hidden">'+schoolPortrait(w.name,'smile')+'</span><span><b>'+esc(w.name)+'</b> · '+voices[w.name][0]+'<br>'+esc(title)+'</span></button>'
  }
  const buttons=ids.map(i=>Number.isInteger(i)?card(walkers[i],'friendBoard.reconnect('+i+')'):'').join('');
  const writers=penPals.map((name,i)=>card({name},'friendBoard.call('+i+')')).join('');
  modal('invitations','找人聊聊','群里正聊的话题会随作息和经历变化。聊完一段对话经过 5 分钟。',btn('回到邀请板','invitations()')+buttons+'<h3>同窗来电</h3>'+writers)
 }
 function call(i){if(penPals[i])talk({name:penPals[i]},true)}
 function reconnect(i){if(walkers[i])talk(walkers[i],true)}
 function smallTalk(w,remote,personal,news){
  const last=memory(w),previous=stories[last?.topic]?.[last?.answer+2];
  const period=timeTopic();
  const topic=news||(personal?w.name:last?.topic===period?'free':period);
  const [title,question,...answers]=stories[topic];
  const lines=previous?[[w.name,previous[2],'smile']]:[];
  lines.push([w.name,question]);
  function answer(index){
   const [choice,reply]=answers[index];
   const entry={topic,answer:index,personal:personal||!!last?.personal||last?.topic===w.name};
   (progress.smallTalk??={})[w.name]=entry;
   if(w.i!==undefined)progress.smallTalk[w.i]=entry;
   if(news){
    const seen=progress.heard??={};
    seen[news]=seen[w.name]=dated();
    if(['mic','signal'].includes(news))seen.stream=seen[news]
   }
   save();
   const done=()=>w.i===undefined?result('和'+w.name+'聊了五分钟。',5):finishChat(w.i);
   novel.show({title,actor:w.name,lines:[['我',choice],[w.name,reply,'smile']],next:done,back:done})
  }
  novel.show({title,actor:w.name,lines,choices:answers.map(([label],index)=>[label,()=>answer(index)]),
   back:()=>talk(w,remote)})
 }
 function talk(w,remote=false){
  const prior=memory(w),personal=!prior?.personal&&prior?.topic!==w.name;
  const [trait,first,again]=voices[w.name],opening=prior?again:first;
  const title=(remote?'同学来电 · ':'校园偶遇 · ')+trait;
  const chats=[[prior?'接着上次聊':'聊一会儿',()=>smallTalk(w,remote,personal)]];
  const news=buzz(w);
  if(news)chats.push(['群聊 · '+stories[news][0],()=>smallTalk(w,remote,false,news)]);
  else if(personal)chats.push(['聊聊现在的事',()=>smallTalk(w,remote,false)]);
  if(w.i===undefined)return novel.show({title,actor:w.name,lines:[[w.name,opening]],choices:chats,back:contacts});
  const active=current(),same=active?.actor===w.i;
  const offer=offers[(w.i+day+count())%offers.length];
  const q=same?active:resolve({id:offer.id,actor:w.i,year:schoolYear});
  const last=resolve(progress.lastInvite);
  const greeting=same?'还记得我们的约定吗？':last?.actor===w.i?last.done:opening;
  const choices=same?[['去约好的地方',travel],['在地图上标记',track]]:
   [['好啊，'+q.title,()=>accept(offers.indexOf(offer),w.i)]];
  novel.show({title,actor:w.name,lines:[[w.name,greeting],[w.name,same?reminder(q):q.ask,'smile']],
   choices:[...chats,...choices,...(same&&chats.length>1?[]:[['看邀请板',list]])],back:remote?contacts:closeMenu})
 }
 return {current,list,talk,contacts,reconnect,call,accept,cancel,track,travel,settle,rotate(){rotation++;list()}}
})();
function currentInvite(){return friendBoard.current()}
function invitations(){friendBoard.list();$('content').insertAdjacentHTML('afterbegin','<div class="row between card"><b>室友约你去拿外卖</b>'+btn('去看看','openTakeout()')+'</div>')}
function settleInvite(event){return friendBoard.settle(event)}
function chat(w){friendBoard.talk(w)}
function finishChat(i){
 const chats=progress.chats??=[],previous=chats.indexOf(i);
 if(previous>=0)chats.splice(previous,1);
 chats.push(i);
 result('你们聊了五分钟，挥手道别。',5,0,0,previous<0?1:0)
}
