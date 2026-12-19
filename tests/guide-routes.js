// Follow the displayed arrow using real collision detection, including the stairs.
function toast(){}
function closeMenu(){menu=''}
function classMenu(){}
function meal(){}
function westBasket(){return westPitches.find(p=>abs(P.x-p.x)<6.5&&abs(P.z-p.z)<10.97&&P.y<.25)}
function currentInvite(){}
const chapterPath={info:()=>({i:stage}),finished:()=>false,pond:()=>pond};
const mealInvites={outing:()=>({place:hall,level:1,room:2,start:675,name:'同学'})};
const bedtime={room:()=>{
 const p=yearProfile();
 return {b:byId[p.dorm],level:p.dormLevel,room:p.dormRoom}
}};
const duckPond={near:()=>abs(P.x+7)<8.8&&abs(P.z+70.32)<3.45,start(){}};
// The two temporary stalls and their visitors only appear near the plaza.
let installed=false;
const fair={
 wall:(x,z)=>installed&&(hit([[-13.09,20.1,-3.79,23.1],[-10.06,24.2,-8.84,25.2],[-8.81,23.95,-7.59,24.95]],x,z,.235)),
 prepare(){const before=installed;installed=true;return !before}
};
let stage=1,pond=false,hall='food';
function followArrow(i){
 stage=i;
 walkGuide.update();
 const q=routeStop;
 for(let j=0;j<6000;j++){
  const nav=walkGuide.guidance();
  if(j%75===0||nav.here){
   campusTrail.update(nav);
   const geo=scene.getObjectByName('campus-walk-trail').geometry;
   if(nav.here)assert.equal(geo.drawRange.count,0);
   else if(geo.drawRange.count){
    assert(geo.drawRange.count<=geo.index.count);
    for(let k=0;k<(geo.drawRange.count/3+2)*3;k++)assert(Number.isFinite(geo.attributes.position.array[k]))
   }
  }
  if(nav.here){
   console.log('PASS walk to',schoolYear,q.title);
   return true
  }
  const yaw=nav.angle-P.yaw;
  walkTo(P.x+sin(yaw)*.092,P.z);
  walkTo(P.x,P.z-cos(yaw)*.092);
  updateLayer();
  if(j%30===0)walkGuide.update();
 }
 const h=walkGuide.guidance();
 console.error('BLOCKED',schoolYear,q.title,[P.x,P.y,P.z],h.text,h.path.slice(0,3));
 process.exitCode=1;
 return false
}
// Resume a lesson from other upper floors instead of spawning on the plaza.
// In particular, leave the connecting deck before turning along its spine.
changeSchoolYear(1);time=410;day=0;
walkGuide.update();assert.equal(routeStop,null);
walkGuide.resume({paused:false});walkGuide.update();assert.equal(routeStop,null);
walkGuide.follow();const marked=walkGuide.bookmark();assert(routeStop);
walkGuide.pause();walkGuide.update();assert.equal(routeStop,null);
walkGuide.resume(marked);walkGuide.update();assert(routeStop);
console.log('PASS opt-in trail, stop tracking and legacy saves');
for(const [id,f] of [['b',3],['c',2],['lab',3],['office',2],['t2',2],['d2',3],['d1',3],['d3',3],['gym',2]]){
 go(id,f,2);followArrow(1)
}
changeSchoolYear(2);
go('lib',2,2);followArrow(1);
changeSchoolYear(3);
go('office',2,2);followArrow(1);
go('t2',3,2);followArrow(1);
for(const year of [1,2,3]){
 changeSchoolYear(year);time=410;day=0;go('walk');
 walkGuide.follow();hall=year===2?'food2':'food';pond=year===3;
 if(!followArrow(1))go(yearProfile().school,yearProfile().level,yearProfile().room);
 if(!followArrow(2))go(hall,1,2);
 if(!followArrow(3))go('westNorth');
 if(followArrow(4))followArrow(5);
 go('walk');walkGuide.dorm();followArrow(0);walkGuide.release('dorm');assert.equal(routeStop,null)
}
go('walk');
walkGuide.brother();
if(followArrow(0)){
 assert(isBrotherClass(activeB,activeF,roomAt(activeB)));
 assert.equal(roomName(activeB,activeF,roomAt(activeB)),'302 高三（10）班');
 walkGuide.brother('hoops');
 followArrow(0)
}
const customClass={school:'t1',level:3,room:2,nickname:'',seat:9,classNo:6};
saveHomeroom(3,customClass);
assert(isBrotherClass(byId.t1,3,3));
saveHomeroom(3,{...customClass,school:'t2',classNo:10});
assert(isBrotherClass(byId.t2,3,2));

// Walking links must leave position untouched until the player takes a step.
go('lib',3,3);
for(const [place,f,r] of [['annex',1,2],['lab2',1,2],['lab1',1,3],['lab1',4,0],['torch',0,0],['entry',0,0],['track',0,0],['pool',0,0],['court',0,0],['volley',0,0]]){
 const before=[P.x,P.y,P.z,time];let visited=0;
 walkGuide.to(place,f,r,'','',()=>visited++);
 assert.deepEqual([P.x,P.y,P.z,time],before);
 walkGuide.use();assert.equal(visited,0);
 if(followArrow(1)){assert.equal(visited,0);walkGuide.use();assert.equal(visited,1)}
}

go('lib',2,1);
walkGuide.to('annex',2,2);
const savedPin=walkGuide.bookmark();
walkGuide.pause();walkGuide.resume(savedPin);
assert.deepEqual([routeStop.place,routeStop.level,routeStop.room],['annex',2,2]);
assert(followArrow(1));
console.log('PASS restored map floor and room, finite 3D trail and hidden trail on arrival');
