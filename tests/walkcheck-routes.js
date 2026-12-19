function toast(){}
function closeMenu(){menu=''}
let moves=0,motion=0,visits=0,ups=0,downs=0,maxStep=0,jumps=[],layerSwitch=0,boundary=0;
let frontCount=0,floorCount=0,roomSpawns=0,corridorSpawns=0;
const stairTrips={left:{up:0,down:0},right:{up:0,down:0}};
// The arena has a separate interior and circulation test. It still participates
// in the spawn, immediate movement, and plaza-to-entrance tests below.
const routedSites=sites.filter(b=>b.id!=='gym');
const ordinaryXs=[-13.5,-4.5,4.5,13.5],openBaseXs=[-4.5,-13.5,13.5,4.5];
const openWings=[byId.a,byId.b,byId.lab1,byId.lab2];
function checkCenters(b,f){
 const xs=roomXs(b,f),open=openWings.includes(b)&&f===1,colonnade=b===byId.office&&f===1;
 assert.deepStrictEqual(xs,open?openBaseXs:ordinaryXs,'room centres '+b.id+' '+f+'F');
 const available=colonnade?[false,false,false,false]:open?[false,true,true,false]:[true,true,true,true];
 assert.deepStrictEqual(xs.map((_,i)=>hasRoom(b,f,i+1)),available,'available rooms '+b.id+' '+f+'F');
 return xs
}
const errors=[],fronts=[];
function test(title,action){
 try{action();console.log('PASS',title)}
 catch(e){console.error('FAIL',title,e.message);errors.push([title,e.message])}
}
function here(){return [P.x,P.y,P.z,activeB?.id,activeF,roomAt(activeB)].map(k=>typeof k==='number'?+k.toFixed(3):k).join('/')}
function segment(x,z,note='',verbose=false) {
 const x0=P.x,z0=P.z,d=dist(x0,z0,x,z);
 if(!d)return;
 const dx=(x-x0)/d,dz=(z-z0)/d;
 for(let j=1;j<=Math.ceil(d/.06);j++){
   const x1=x0+Math.min(d,j*.06)*dx,z1=z0+Math.min(d,j*.06)*dz;
   const last=here(),lastY=P.y,wasLayer=activeF,wasID=activeB?.id;
   if(!walkTo(x1,z1))throw Error('blocked at '+last+' trying '+[x1,z1]+' toward '+[x,z]+' '+note);
   updateLayer();moves++;
   const dy=abs(P.y-lastY);
   maxStep=Math.max(maxStep,dy);if(dy>.027)jumps.push([last,here(),dy]);
   if(wasID===activeB?.id&&wasLayer!==activeF)layerSwitch++;
 }
 motion+=d;if(verbose)console.log(note,here())
}
function routePoint(b,u,v){return [worldX(b,u,v),worldZ(b,v,u)]}
function walkU(b,u,v,note,verbose){segment(...routePoint(b,u,v),note,verbose)}
function assertFloor(b,f,num=0){
 if(abs(P.y-(f-1)*H)>1e-5||activeB!==b||activeF!==f||roomAt(b)!==num)throw Error('wrong floor or room '+here()+' expected '+[b.id,f,num]);
}
function climb(b,f,side,up){
 const s=up?1:-1,c=side*19.5,first=c+s*.75,second=c-s*.75;
 const label=(side<0?'left':'right')+' '+(up?'up':'down')+' from '+f+'F';
 function at(u,v,fraction){
  walkU(b,u,v,label);
  assert(activeB===b&&!roomAt(b)&&abs(P.y-(f-1+s*fraction)*H)<1e-5,label+' bad stair height or room '+here())
 }
 at(first,-1.68,0);assertFloor(b,f);
 at(first,-6.35,.25);
 at(first,-10.65,.5);
 at(c,-10.65,.5);
 at(second,-10.65,.5);
 at(second,-6.35,.75);
 at(second,-1.68,1);assertFloor(b,f+s);
 stairTrips[side<0?'left':'right'][up?'up':'down']++;
 if(up)ups++;else downs++
}
function enter(b,f,num,verbose=false){
 const u=roomXs(b,f)[num-1];
 walkU(b,u,-1.68,'door',verbose);
 walkU(b,u,-9.9,'room',verbose);
 assertFloor(b,f,num);
 visits++;
 walkU(b,u,-1.68,'leave room',false);
 assertFloor(b,f);
}
updateLayer();flagMotion(2.12);
console.log('start',here());
// A teleport may appear to work but leave the player inside an obstacle.
// Probe the immediate position and ensure the default approach works both ways.
function mobile(note){
 assert(walkTo(P.x,P.z),'blocked spawn '+note+' '+here());
 const x=P.x,z=P.z;
 for(let [u,v] of [[.08,0],[-.08,0],[0,.08],[0,-.08]]){
  assert(walkTo(x+u,z+v),'blocked spawn edge '+note+' '+here());
  assert(walkTo(x,z),'cannot return from edge '+note+' '+here())
 }
 updateLayer();
}
test('initial position',()=>mobile('initial'));
test('local coordinates at every door and stairwell',()=>{
 const quarterTurns=['d3','food','food2','annex'];
 for(const b of routedSites){
  const [x,z]=routePoint(b,0,0),[x1,z1]=routePoint(b,1,0),[x2,z2]=routePoint(b,0,1);
  const turns=quarterTurns.includes(b.id);
  if(b.id==='lib'){assert(abs(x1-x-Math.cos(-3*PI/8))<1e-6&&abs(z1-z+Math.sin(-3*PI/8))<1e-6&&x2<x&&z2>z,'library should face WSW')}else assert(abs(abs(x1-x)-(turns?0:1))<1e-5&&abs(abs(z1-z)-(turns?1:0))<1e-5,'wrong corridor axis '+b.id);
  assert(abs((x1-x)*(z2-z)-(z1-z)*(x2-x)-1)<1e-5,'invalid handedness '+b.id);
  for(const u of [-20.25,-18.75,...roomXs(b,1),0,18.75,20.25]){
   for(const v of [5.34,-1.68,-4.36,-7.9,-10.65]){
    const [a,c]=routePoint(b,u,v);
    assert(dist(localX(b,a,c),localZ(b,c,a),u,v)<1e-5,'building transform '+[b.id,u,v])
   }
  }
 }
});
for(const b of spots)test('arrival '+b.id,()=>{
 go(b.id);const x=P.x,z=P.z;
 fronts.push({x,z,id:b.id});
 mobile(b.id);
 if(!b.levels||b.id==='gym')return;
 const entryFloor=b.id==='office'?2:1;
 const u=localX(b,x,z),v=localZ(b,z,x);
 assert(v>=5.34-1e-5&&(abs(u)<1e-5||abs(u-1.04)<1e-5),'arrival off the front approach '+b.id+' '+[u,v,here()]);
 walkU(b,u,-1.68,'straight entrance');
 assertFloor(b,entryFloor);
 segment(x,z,'straight exit');
 assert(!inside(b)&&P.y===0,'exit '+here());
 frontCount++;
});
test('administration west door, torch plinth and paths on both sides',()=>{
 const b=byId.annex,[x,z]=gateAt(b),[cx,cz,w,d]=footprint(b);
 assert.strictEqual(yawOf(b),-PI/2);
 assert.strictEqual(x,cx-w/2);
 assert.strictEqual(z,cz);
 assert(w<d&&cz-d/2>-143+2.625&&cz+d/2< -95-2.2,'annex covers a campus road');
 assert(torchBase.x<x-8&&torchBase.x>x-11&&torchBase.z===z,'torch should be in front of the door');
 assert(hit(outsideBlocks,torchBase.x,torchBase.z,0),'missing plinth');
 assert(hit(outsideBlocks,x+17,z-8,0),'rear service wing did not turn with the entrance');
 for(const side of [-1,1]){
  go('torch');
  assert(atOutdoorGoal(byId.torch)&&Math.abs(P.yaw-Math.atan2(P.x-torchBase.x,P.z-z))<.001);
  segment(P.x,z+side*3.6,'west approach to statue');
  segment(x-4,z+side*3.6,'passing torch garden');
  segment(x-4,z,'door axis');
  assert(!walkTo(x,z+side*2.56),'missing glass at entrance');
  assert(!walkTo(x-.72,z+side*4.4),'missing column at entrance');
  segment(x+1.68,z,'administration entrance');assertFloor(b,1);
  segment(x-4,z,'return west');assert(!inside(b));
 }
});
function officeSide(s){
 const b=byId.office;
 go(b.id);
 const sx=P.x,sz=P.z,v=localZ(b,sz,sx);
 walkU(b,s*8.6,v,'turn towards ground entrance');
 walkU(b,s*8.6,-1.68,'ground entrance');
 assertFloor(b,1);
 walkU(b,s*8.6,v,'ground exit');
 segment(sx,sz,'return to office plaza');
 assert(!inside(b)&&P.y===0,'office ground exit '+here())
}
test('office ground left',()=>officeSide(-1));
test('office ground right',()=>officeSide(1));

// The north landing overlaps the ground-level walk to the lake. Traverse
// both layers without teleporting between stair ends or changing P.y by hand.
;(()=>{
 const office=byId.office,northZ=-61.25,road=-65.8;
 const stats={openBays:0,underpasses:0,descents:0,ascents:0,edgeStops:0,samples:0};
 function leg(x,z,label,height,dir=0) {
  const x0=P.x,z0=P.z,n=Math.ceil(dist(x0,z0,x,z)/.058);
  for(let i=1;i<=n;i++){
   const y=P.y;
   segment(x0+(x-x0)*i/n,z0+(z-z0)*i/n,label);
   assert(!roomAt(office),label+' entered a room '+here());
   if(!dir)assert(abs(P.y-height)<1e-5,label+' changed level '+here());
   else {
    assert((P.y-y)*dir>=-1e-5&&abs(P.y-y)<.027,label+' non-monotone or abrupt step '+here());
    assert(P.y>=-1e-5&&P.y<=H+1e-5,label+' left stair height bounds '+here());
   }
   stats.samples++
  }
  assert(abs(P.y-height)<1e-5&&dist(x,z,P.x,P.z)<1e-5,label+' wrong endpoint '+here())
 }
 function guard(dir){
  const {x,z,y}=P;
  for(let j=1;j<=70;j++){
   const last=P.z;
   if(!walkTo(x,z+dir*j*.055)){
    assert(P.x===x&&P.z===last&&abs(P.y-y)<1e-5,'moved through north railing '+here());
    leg(x,z,'return from railing',y);
    stats.edgeStops++;
    return
   }
   updateLayer();
   assert(abs(P.y-y)<1e-5,'fell from north railing '+here())
  }
  throw Error('missing north stair railing '+here())
 }
 test('office removed ground exhibits cannot be selected as rooms',()=>{
  checkCenters(office,1);
  for(let n=1;n<=4;n++){
   go('office',1,n);
   assertFloor(office,1);
   assert(abs(P.x)<1e-5&&P.z>office.z-3.2,'obsolete exhibit shortcut '+here())
  }
 });
 for(const x of [-10.8,-7.85,7.85,10.8])test('office ground through colonnade at x='+x,()=>{
  go('office');
  const {z}=P;
  leg(x,z,'approach bay',0);
  leg(x,-59,'through open bays',0);
  leg(0,-59,'rear cross path',0);
  leg(0,road,'under landing to lake road',0);
  leg(0,-59,'under landing to building',0);
  leg(x,-59,'back to bay',0);
  leg(x,z,'south exit',0);
  stats.openBays++;stats.underpasses+=2
 });
 for(const side of [-1,1])test('office south stairs through 2F to north '+(side<0?'west':'east')+' stairs and back',()=>{
  go('office');
  const {z}=P;
  leg(0,z,'approach south stair',0);
  leg(0,-47.68,'south ascent',H,1);assertFloor(office,2);
  leg(0,northZ,'through 2F passage',H);
  guard(-1);
  leg(side*2.6,northZ,'upper landing',H);
  leg(side*7.6,northZ,'upper half',H/2,-1);
  guard(-1);guard(1);
  leg(side*12.6,northZ,'lower half',0,-1);stats.descents++;
  leg(side*14,northZ,'north stairs foot',0);
  leg(side*14,road,'exit to lake road',0);
  leg(side*14,northZ,'approach north stairs',0);
  leg(side*12.6,northZ,'lower landing',0);
  leg(side*2.6,northZ,'north ascent',H,1);stats.ascents++;
  leg(0,northZ,'shared landing',H);
  leg(0,-47.68,'return through 2F passage',H);assertFloor(office,2);
  leg(0,z,'south descent',0,-1)
 });
 test('office colonnade and north stair coverage',()=>{
  assert.strictEqual(stats.openBays,4);
  assert.strictEqual(stats.underpasses,8);
  assert.strictEqual(stats.descents,2);
  assert.strictEqual(stats.ascents,2);
  assert.strictEqual(stats.edgeStops,6)
 });
 console.log('office circulation summary',stats)
})();
function expectBlocked(b,u,vLim) {
 const v0=localZ(b,P.z,P.x),count=Math.ceil(abs(vLim-v0)/.06);
 assert(abs(localX(b,P.x,P.z)-u)<1e-5,'not aligned for wall probe '+here());
 for(let i=1;i<=count;i++){
   const x=P.x,z=P.z;
   if(!walkTo(...routePoint(b,u,v0+(vLim-v0)*i/count))){
    assert(P.x===x&&P.z===z,'moved through wall '+here());
    boundary++;return localZ(b,z,x)
   }
   updateLayer()
 }
 throw Error('wall failed '+[b.id,u,vLim,here()])
}
// Each stairwell gets its own uninterrupted ground-to-top-to-ground trip.
// Only the left route visits the rooms, so the room tally stays independent.
for(const b of routedSites)for(const side of [-1,1])test('walk '+b.id+' '+b.levels+' floors '+(side<0?'left':'right')+' stairs',()=>{
 go(b.id);
 const startV=localZ(b,P.z,P.x),entry=b.id==='office'?-8.6:localX(b,P.x,P.z);
 if(b.id==='office')walkU(b,entry,startV,'office side');
 walkU(b,entry,-1.68,'ground entry');assertFloor(b,1);
 for(let lev=1;lev<=b.levels;lev++){
   assertFloor(b,lev);
   const c=side*19.5;
   const forbidden=[c];
   if(lev===1)forbidden.push(c-.75);
   if(lev===b.levels)forbidden.push(c+.75);
   // Centre divider, nonexistent flight and a solid wall beside the outer door.
   if(b.kind!=='food'&&(b!==byId.office||lev!==1))forbidden.push(side*11.36);
   for(const u of forbidden){
    walkU(b,u,-1.68);
    assert(expectBlocked(b,u,-4.5)>-3.12,'missing stair or room barrier '+here());
    walkU(b,u,-1.68);assertFloor(b,lev)
   }
   if(lev>1&&b.kind!=='food') {
     const guard=side*(b.id==='office'&&lev===2?8.6:4.79);
     walkU(b,guard,-1.68);
     assert(expectBlocked(b,guard,1)<-.5);
     walkU(b,guard,-1.68);
   }
   if(side<0){
    const xs=checkCenters(b,lev);
    for(let n=1;n<=xs.length;n++)if(hasRoom(b,lev,n))enter(b,lev,n);
    floorCount++
   }
   if(lev<b.levels)climb(b,lev,side,true);
 }
 for(let lev=b.levels;lev>1;lev--)climb(b,lev,side,false);
 walkU(b,entry,-1.68);
 walkU(b,entry,startV,'ground exit');
 assert(!inside(b)&&P.y===0,'returned to ground '+here());
});
for(const b of routedSites)test('teleports '+b.id,()=>{
 for(let lev=1;lev<=b.levels;lev++){
  go(b.id,lev);mobile('corridor');assertFloor(b,lev);corridorSpawns++;
  assert(abs(localX(b,P.x,P.z))<1e-5,'corridor not centred '+here());
  const xs=checkCenters(b,lev);
  for(let n=1;n<=xs.length;n++){
   if(!hasRoom(b,lev,n))continue;go(b.id,lev,n);mobile('room');assertFloor(b,lev,n);
   assert(abs(localX(b,P.x,P.z)-xs[n-1])<1e-5,'wrong room spawn '+here());
   walkU(b,xs[n-1],-1.68,'room exit');assertFloor(b,lev);roomSpawns++
  }
 }
});
for(const b of [byId.food,byId.food2]){
 for(const f of [1,2])test(b.name+' '+f+'F both side doors and open cross aisle',()=>{
  go(b.id,f);
  walkU(b,0,-4);
  for(const u of [-13.5,13.5]){
   walkU(b,u,-4);walkU(b,u,f===1?5:1.5);walkU(b,u,-4);
   assert.equal(P.y,(f-1)*H)
  }
  walkU(b,0,-4);walkU(b,0,f===1?6:1.5)
 });
 test(b.name+' flat entrance and retained wall stair',()=>{
  go(b.id);
  walkU(b,4,7);walkU(b,4,4.8);walkU(b,20,4.8);assert.equal(P.y,0);
  walkU(b,20,7);walkU(b,-22,7);walkU(b,-22,-12);assert.equal(P.y,H);
  walkU(b,-22,1.6);assert.equal(P.y,0)
 })
}
test('gym north stair and ground floor store',()=>{
 const x=byId.gym.x;
 go('gym',1);segment(x,-83.9);segment(x-18,-83.9);assert.equal(P.y,H);
 segment(x,-83.9);segment(x,-81);segment(x+10.5,-81);assert(arena.atShop(P.x,P.z));
 assert.equal(P.y,0)
});
test('street carts stay outside and orders stay inside the west fence',()=>{
 for(const cart of streetCarts){
  assert(!perimeter.inBounds(cart.x+.85,cart.z));
  assert(!nearbyCart(-216,cart.z,0));
  Object.assign(P,{x:-216,z:cart.z,y:0});segment(byId.third.x,cart.z);
  assert.equal(nearbyCart(P.x,P.z,P.y),cart);
  assert(!walkTo(-223,cart.z))
 }
});
// Test connectivity independently from the teleports. Build a conservative
// metre grid from walkTo, excluding building interiors, stairs and water, then
// actually walk every route from the starting plaza in 6 cm increments.
let streetCount=0;
function outdoors(x,z){
 P.y=0;
 return !around(x,z,.35)&&walkTo(x,z)&&P.y===0
}
function outsideRoutes(){
 // Leave a margin outside the polygon. walkTo owns the actual boundary,
 // including the narrow northeast corner. Never wrap a row on the grid.
 const width=437,height=361,offsetX=236,offsetZ=270;
 const node=(x,z)=>Math.round(x)+offsetX+(Math.round(z)+offsetZ)*width;
 const xAt=i=>i%width-offsetX,zAt=i=>Math.floor(i/width)-offsetZ;
 const origin=node(...START),parent=new Int32Array(width*height).fill(-1);
 const queue=[origin];parent[origin]=origin;
 for(let head=0;head<queue.length;head++){
  const cur=queue[head],x=xAt(cur),z=zAt(cur);
  for(const inc of [1,-1,width,-width]){
   const next=cur+inc;
   if(next<0||next>=parent.length||parent[next]!==-1)continue;
   const a=xAt(next),b=zAt(next);
   if(abs(a-x)+abs(b-z)!==1)continue;
   if(!outdoors(a,b)){parent[next]=-2;continue}
   if(!outdoors((a+x)/2,(b+z)/2))continue;
   parent[next]=cur;queue.push(next)
  }
 }
 for(const {id,x,z} of fronts)test('outdoor path '+id,()=>{
  const route=[];
  let idx=node(x,z);
  assert(parent[idx]>=0,'unreachable from plaza '+id+' near '+[x,z]);
  while(idx!==origin){route.push(idx);idx=parent[idx]}
  route.push(origin);route.reverse();
  Object.assign(P,{x:START[0],z:START[1],y:0});updateLayer();
  for(let j=0;j<route.length;j++){
    if(j>0&&j+1<route.length&&route[j]-route[j-1]===route[j+1]-route[j])continue;
    segment(xAt(route[j]),zAt(route[j]),'from plaza to '+id)
  }
  segment(x,z,'last approach '+id);
  assert(P.y===0&&dist(P.x,P.z,x,z)<1e-5,'did not reach '+id);
  streetCount++;
 });
}
test('A dorm platform connects both 2F exits above the ground passage',()=>{
 const b=byId.d3;
 const step=(u,v)=>segment(...pointAt(b,u,v),'A dorm deck');
 for(const s of [-1,1]){
  go('d3',2);
  step(s*13.1,-1.68);step(s*13.1,37.82);step(0,37.82);step(0,49.54);
  assert.strictEqual(walkTo(...pointAt(b,0,49.68)),false);
  assert.strictEqual(P.y,H);
  step(0,37.82);step(-s*13.1,37.82);step(-s*13.1,-1.68);
  assert(inside(b)&&P.y===H)
 }
 go('d3');step(0,-1.68);assert.strictEqual(P.y,0)
});
outsideRoutes();
const expected=routedSites.reduce((count,b)=>count+b.levels,0);
test('dual staircase coverage',()=>{
 assert.strictEqual(sites.length,20);
 assert.strictEqual(routedSites.length,19);
 assert(fronts.some(b=>b.id==='gym'),'arena entrance missing');
 assert.deepStrictEqual(sites.filter(b=>b.kind==='dorm').map(b=>b.id).sort(),['d1','d2','d3']);
 for(const trips of Object.values(stairTrips)){
  assert.strictEqual(trips.up,expected-routedSites.length);
  assert.strictEqual(trips.down,trips.up)
 }
});
console.log('walk summary',{moves,motion:motion.toFixed(1),frontCount,floorCount,visits,ups,downs,stairTrips,boundary,maxStep,jumps:jumps.slice(0,3),layerSwitch,roomSpawns,corridorSpawns});
console.log('outdoor destinations',streetCount,'/',spots.length);
// Each open wing has two 1F classrooms. The central building has none on 1F.
const expectedRooms=expected*CX.length-2*openWings.length-4;
if(errors.length||jumps.length||streetCount!==spots.length||frontCount!==routedSites.length||floorCount!==expected||visits!==expectedRooms||
 roomSpawns!==visits||corridorSpawns!==expected||ups!==2*(expected-routedSites.length)||downs!==ups)process.exitCode=1;

// Append after walkcheck-routes.js. Each round trip starts with one teleport.
;(() => {
 const west=[byId.a,byId.b,byId.c],east=[byId.lab1,byId.lab2,byId.lab];
 const office=byId.office,porch=b=>worldZ(b,-1.68,0),spine=b=>23*Math.sign(b.x);
 const stats={directTrips:0,sideTrips:0,officeTrips:0,seniorTrips:0,zhuangyuanTrips:0,zhuangyuanStops:0,edgeStops:0,officeStops:0,samples:0};
 const oldJumps=jumps.length;
 function checkHeight(f,note){
   const y=H*(f-1);
   assert(Number.isFinite(P.y)&&abs(P.y-y)<1e-5,note+' expected y='+y+' at '+here());
   stats.samples++;
 }
 function flatLeg(f,x,z,note){
   // Keep each segment below its internal 6 cm step so even a brief fall is detected.
   const x0=P.x,z0=P.z,n=Math.ceil(dist(x0,z0,x,z)/.059);
   for(let i=1;i<=n;i++){
     segment(x0+(x-x0)*i/n,z0+(z-z0)*i/n,note);
     checkHeight(f,note);
   }
   assert(dist(P.x,P.z,x,z)<1e-5,note+' did not reach '+[x,z]+' at '+here());
 }
 function center(b,f){
   flatLeg(f,...routePoint(b,0,-1.68),'corridor '+b.id);
   assertFloor(b,f);
 }
 function start(b,f){
   go(b.id,f);
   assertFloor(b,f);
   center(b,f);
 }
 function via(from,to,f){
   assertFloor(from,f);
   const x=spine(from===office?to:from);
   flatLeg(f,x,porch(from),'leave '+from.id);
   flatLeg(f,x,porch(to),'gallery '+from.id+' to '+to.id);
   center(to,f);
 }
 function expectStop(f,limit,note){
   const x0=P.x,z0=P.z,steps=Math.ceil(abs(limit-x0)/.059);
   for(let i=1;i<=steps;i++){
     const previous=P.x;
     const ok=walkTo(x0+(limit-x0)*i/steps,z0);
     updateLayer();
     checkHeight(f,note);
     if(!ok){
       assert(abs(P.x-previous)<1e-5&&abs(P.z-z0)<1e-5,note+' moved past barrier '+here());
       flatLeg(f,x0,z0,note+' return');
       return;
     }
   }
   throw Error(note+' missing barrier at '+here());
 }
 test('senior entrances face each other',()=>{
   const a=byId.t1,b=byId.t2;
   assert(abs(porch(a)+57.92)<1e-5&&abs(porch(b)+76.68)<1e-5,'senior gallery junctions '+[porch(a),porch(b)]);
   assert(worldZ(a,1,0)<worldZ(a,0,0)&&worldZ(b,1,0)>worldZ(b,0,0),'front doors must face the gap');
   assert(worldX(a,1,0)<worldX(a,0,0)&&worldX(b,1,0)>worldX(b,0,0),'room ordering after rotation');
 });
 // The path between the east lab and the senior gallery is at ground level only.
 // Each test places the player once, then walks every leg in both directions.
 const routeLab=[[67,-47.68]],routeSenior=[[79,-47.68],[79,-57.92]];
 function viaGround(nodes){
   for(const [x,z] of nodes)flatLeg(1,x,z,'zhuangyuan to '+[x,z])
 }
 function midpoint(){
   flatLeg(1,73,-47.68,'zhuangyuan centre');
   assert(!inside(activeB),'expected open ground at zhuangyuan '+here());
 }
 test('zhuangyuan 1F east lab through straight arch to senior building 1 and back',()=>{
   const {lab,t1}=byId;
   start(lab,1);
   viaGround(routeLab);midpoint();viaGround(routeSenior);center(t1,1);
   viaGround([...routeSenior].reverse());midpoint();
   viaGround([...routeLab].reverse());center(lab,1);
   stats.zhuangyuanTrips++
 });
 test('zhuangyuan centre spawn, leave toward each end and return',()=>{
   const spot=byId.zhuangyuan;
   assert(dist(spot.x,spot.z,73,-47.68)<1e-5,'wrong zhuangyuan map point '+[spot.x,spot.z]);
   go(spot.id);mobile(spot.id);
   assert(dist(P.x,P.z,spot.x,spot.z)<1e-5&&P.y===0,'wrong zhuangyuan spawn '+here());
   viaGround([...routeLab].reverse());center(byId.lab,1);viaGround(routeLab);midpoint();
   viaGround(routeSenior);center(byId.t1,1);viaGround([...routeSenior].reverse());midpoint();
   stats.zhuangyuanTrips++
 });
 test('zhuangyuan 1F north-south crossing through central arch and back',()=>{
   go('zhuangyuan');
   assert(dist(P.x,P.z,73,-47.68)<1e-5&&P.y===0,'wrong central arch spawn '+here());
   viaGround([[73,-42]]);midpoint();viaGround([[73,-54]]);
   midpoint();viaGround([[73,-42]]);midpoint();
   stats.zhuangyuanTrips++
 });
 for(let f=1;f<=5;f++){
   for(const row of [west,east]){
     const [first,middle,last]=row,x=spine(first);
     test('gallery '+first.id+' '+middle.id+' '+last.id+' round trip '+f+'F',()=>{
       start(first,f);
       via(first,middle,f);
       via(middle,last,f);
       via(last,middle,f);
       via(middle,first,f);
       stats.sideTrips++;
     });
     if(f>1)test('gallery edges '+first.id+' '+f+'F',()=>{
       start(first,f);
       flatLeg(f,x,porch(first),'to gallery');
       // Probe both railings in an open gap between the buildings, away from junctions.
       flatLeg(f,x,(first.z-12.5+middle.z)/2,'between buildings');
       for(const dir of [-1,1]){
         expectStop(f,x+dir*6,'gallery edge '+dir);
         stats.edgeStops++;
       }
       flatLeg(f,x,porch(first),'back to junction');
       center(first,f);
     });
     if(f===5)test('gallery no fifth floor into office from '+last.id,()=>{
       start(last,f);
       flatLeg(f,x,porch(last),'to gallery');
       flatLeg(f,x,porch(office),'level with office');
       expectStop(f,office.x+Math.sign(x)*20.95,'office has only four floors');
       flatLeg(f,x,porch(last),'return along gallery');
       center(last,f);
       stats.officeStops++;
     });
   }
   test('senior gallery round trip '+f+'F',()=>{
    start(byId.t1,f);
    for(let b of [byId.t2,byId.t1]){
      flatLeg(f,79,P.z,'to senior gallery');flatLeg(f,79,porch(b),'along senior gallery');center(b,f)
    }
    stats.seniorTrips++;
   });
   if(f>1)test('zhuangyuan has no elevated crossing '+f+'F',()=>{
     start(byId.lab,f);
     expectStop(f,73,'east lab ground path only');stats.zhuangyuanStops++;
     start(byId.t1,f);
     flatLeg(f,79,porch(byId.t1),'senior west gallery');
     // Check the reverse route at the actual eastern junction. An upper floor
     // may stop at the gallery end or at the turn into the arch, never cross it.
     const z0=P.z,steps=Math.ceil(abs(-47.68-z0)/.059);
     let stopped=false;
     for(let i=1;i<=steps;i++){
       const last=P.z;
       if(!walkTo(79,z0+(-47.68-z0)*i/steps)){
         assert(abs(P.z-last)<1e-5&&abs(P.x-79)<1e-5,'moved past senior gallery end '+here());
         checkHeight(f,'senior gallery end');stopped=true;break
       }
       updateLayer();checkHeight(f,'toward east end of arch')
     }
     if(!stopped)expectStop(f,73,'senior gallery ground path only');
     stats.zhuangyuanStops++
   });
   if(f<=4)for(let flank of [west,east])test('direct gallery from '+flank[0].id+' to office '+f+'F',()=>{
     start(flank[0],f);
     via(flank[0],office,f);
     via(office,flank[0],f);
     stats.directTrips++;
   });
   if(f<=4)test('gallery across office and back '+f+'F',()=>{
     start(west[2],f);
     via(west[2],office,f);
     via(office,east[2],f);
     via(east[2],office,f);
     via(office,west[2],f);
     stats.officeTrips++;
   });
 }
 test('gallery coverage',()=>{
   assert.strictEqual(stats.directTrips,8); assert.strictEqual(stats.sideTrips,10);
   assert.strictEqual(stats.officeTrips,4);
   assert.strictEqual(stats.seniorTrips,5);
   assert.strictEqual(stats.zhuangyuanTrips,3);
   assert.strictEqual(stats.zhuangyuanStops,8);
   assert.strictEqual(stats.edgeStops,16);
   assert.strictEqual(stats.officeStops,2);
   assert.strictEqual(jumps.length,oldJumps,'unexpected elevation change on gallery');
 });
 console.log('gallery summary',stats);
 if(errors.length)process.exitCode=1;
})();

// Leave a through passage between 102 and 103 of the four teaching blocks.
for(const b of openWings){
for(const u of [-4.5,0,4.5])test('open colonnade through '+b.id+' at x='+u,()=>{
 go(b.id,1);
 walkU(b,u,-1.68,'to central passage');
 for(const v of [-3.8,-7.9,-12,-14,-7.9,-1.68,1]){
  walkU(b,u,v,'central passage '+u);
  assert(P.y===0&&!roomAt(b),'open area must remain level and outside classrooms '+here());
  if(v===-14||v===1)assert(!inside(b),'missing exit '+here())
 }
});
test(b.id+' central passage crosswise and solid sides of 102 and 103',()=>{
 go(b.id,1);
 for(const v of [-3.65,-7.9,-11.9]){
  walkU(b,0,v,'centre of open base');
  for(const side of [-1,1]){
   walkU(b,side*8.3,v,'clear span');assertFloor(b,1);
   let blocked=false;
   for(let i=1;i<=30;i++){
    if(!walkTo(...routePoint(b,side*(8.3+.05*i),v))){blocked=true;break}
    updateLayer();assertFloor(b,1)
   }
   assert(blocked,'missing wall to classroom '+[side,v,here()]);
   walkU(b,0,v,'back to passage');assertFloor(b,1)
  }
 }
});
for(const n of [2,3])test(b.id+' 10'+n+' door and solid rear wall',()=>{
 const u=roomXs(b,1)[n-1];
 go(b.id,1);walkU(b,u,-1.68,'to outer classroom');
 walkU(b,u,-9.9,'through doorway');assertFloor(b,1,n);
 assert(expectBlocked(b,u,-14)>-12.75,'missing classroom rear wall '+here());
 walkU(b,u,-1.68,'through doorway to corridor');assertFloor(b,1)
});
test(b.id+' former classrooms point to the correct occupied bays',()=>{
 for(const [room,to] of [[1,2],[4,3]]){
  const d=destination(b,{place:b.id,level:1,room});
  assert.deepStrictEqual(d,{level:1,room:to});
  go(b.id,1,room);assertFloor(b,1);
 }
});
}
test('guides to exterior doors exit at ground level, never level zero',()=>{
 for(const [from,to] of [[byId.lab1,byId.a],[byId.lab1,byId.lab1],[byId.t1,byId.t2],[byId.t1,byId.lab]]){
  try{
   go(from.id,3,2);routeStop={site:to,level:0,room:0};
   assert(navigation().text.endsWith('下到 1 楼'));
   go(from.id,1,2);
   assert.equal(navigation().text,'从一楼出楼')
  }finally{routeStop=null}
 }
});
test('a floor route stays on the stairs until the corridor is reached',()=>{
 const b=byId.lab1;
 try{
  go(b.id,3);routeStop={site:b,level:4,room:0};
  for(const [u,v] of [[20.25,-1.68],[20.25,-10.65],[18.75,-10.65],[18.75,-4.5],[18.75,-3.35]]){
   walkU(b,u,v,'fireworks staircase');
   const n=navigation();
   assert(n.stairs&&!n.arrived,'guide ended on stairs '+here())
  }
  walkU(b,18.75,-1.68,'fireworks corridor');
  assert(navigation().arrived)
 }finally{routeStop=null}
});
test('the library footprint covers the north wall on the administration route',()=>{
 const [x,z,w,d]=footprint(byId.lib);
 assert(w===d&&w/2>libRound.radius+.59);
 assert(libraryBarrier(x,-142,0)&&z-d/2< -142)
});
test('legacy homerooms and fixed courses survive the open ground floor',()=>{
 const home={school:'lab1',level:1,room:1,nickname:'海风',classNo:7,seat:23};
 const custom=Array.from({length:5},()=>[
  {a:460,b:500,name:'语文',place:'lab1',level:1,room:1},
  {a:510,b:550,name:'英语',place:'lab2',level:1,room:4,followHome:false}
 ]);
 const original=getItem;
 let imported;
 try{
  getItem=key=>key==='timetables'?{years:[null,{home,custom,useCustom:true}]}:null;
  imported=readTimetables().years[1]
 }finally{getItem=original}
 assert(imported.useCustom);
 assert.deepStrictEqual(imported.home,{...home,room:2});
 for(const daily of imported.custom)assert.deepStrictEqual(daily.map(it=>[it.room,it.followHome]),[[2,true],[3,false]])
});
if(errors.length)process.exitCode=1;
// Append after walkcheck-routes.js. Use the door for both entry and exit.
;(()=>{
 const dorms=routedSites.filter(b=>b.kind==='dorm');
 const expected=dorms.reduce((sum,b)=>sum+b.levels*CX.length,0);
 const saved={player:{...P},manual,menu,moves,motion,maxStep,layerSwitch,jumps:jumps.length};
 const stats={rooms:0,odd:0,even:0,partitions:0,washbasins:0,balconyStops:0,beds:0,lockers:0};
 function checkRoom(b,f,n){
  const label=b.id+' '+f+'0'+n+' ',cx=roomXs(b,f)[n-1],side=n%2?-1:1;
  function leg(u,v,what){
   walkU(b,cx+u,-7.9+v,label+what);
   assertFloor(b,f,n)
  }
  // Probe in small steps so a missed collider cannot pass as a blocked route.
  function blocked(u,v,what){
   const [x,z]=routePoint(b,cx+u,-7.9+v);
   const x0=P.x,z0=P.z,dx=x-x0,dz=z-z0,count=Math.ceil(Math.hypot(dx,dz)/.055);
   for(let i=1;i<=count;i++){
    const lastX=P.x,lastZ=P.z;
    if(!walkTo(x0+dx*i/count,z0+dz*i/count)){
     assert(P.x===lastX&&P.z===lastZ,label+what+' moved through barrier '+here());
     segment(x0,z0,label+'return from '+what);
     assertFloor(b,f,n);
     return
    }
    updateLayer()
   }
   throw Error(label+'missing collision at '+what+' '+here())
  }
  go(b.id,f);
  walkU(b,cx,-1.68,label+'door');assertFloor(b,f);
  leg(0,-2.22,'centre aisle');
  leg(side*.9,-2.22,'washbasin');
  blocked(side*1.69,-2.22,'washbasin counter');stats.washbasins++;
  leg(0,-2.22,'leave washbasin');
  leg(0,-2.16,'shower approach');
  leg(-side*1.38,-2.16,'shower');
  blocked(-side*1.38,-3.64,'shower divider');stats.partitions++;
  leg(0,-2.16,'leave shower');
  leg(0,-3.64,'toilet approach');
  leg(-side*1.38,-3.64,'squat toilet');
  leg(0,-3.64,'leave toilet');
  // Approach the exposed rear edge along the aisle, clear of both fixtures.
  blocked(0,-4.62,'balcony rear edge');stats.balconyStops++;
  for(const [v,u,key] of [[-.11,1.46,'beds'],[1.49,1.623,'lockers'],[3.1,1.46,'beds']]){
   leg(0,v,'centre aisle');
   for(const dir of [-1,1]){
    leg(dir*.43,v,'approach '+key);
    blocked(dir*u,v,key+' '+[dir*u,v]);stats[key]++;
    leg(0,v,'return to aisle')
   }
  }
  walkU(b,cx,-1.68,label+'exit');assertFloor(b,f);
  stats.rooms++;stats[n%2?'odd':'even']++
 }
 try{
  for(const b of dorms)for(let f=1;f<=b.levels;f++){
   test('mirrored dorms '+b.id+' '+f+'F',()=>{
    for(let n=1;n<=CX.length;n++)checkRoom(b,f,n)
   })
  }
  test('dorm coverage',()=>{
   assert(expected>0,'no dorm rooms found');
   assert.strictEqual(stats.rooms,expected);
   assert.strictEqual(stats.odd,stats.even);
   assert.strictEqual(stats.partitions,expected);
   assert.strictEqual(stats.washbasins,expected);
   assert.strictEqual(stats.balconyStops,expected);
   assert.strictEqual(stats.beds,4*expected);
   assert.strictEqual(stats.lockers,2*expected);
   assert.strictEqual(jumps.length,saved.jumps,'unexpected elevation change in dorm')
  })
 }finally{
  Object.assign(P,saved.player);updateLayer();
  manual=saved.manual;menu=saved.menu;moves=saved.moves;motion=saved.motion;
  maxStep=saved.maxStep;layerSwitch=saved.layerSwitch;jumps.length=saved.jumps
 }
 console.log('dorm summary',stats);
 if(errors.length)process.exitCode=1
})();


// Collision tests alone would miss a corridor with invisible floor slabs.
// Compare the live instance buffers with the visible cells after every turn.
test('gallery rendering from the first frame through both wings',()=>{
 const eye=new T.PerspectiveCamera(67,16/9,.16,1372);
 const frames=[[0,18,0,true,false],[-23,16,0,false,false],[-23,-12.68,PI/2,false,false],
  [-23,-40,0,false,false],[23,16,0,false,false],[23,-12.68,-PI/2,false,false],
  [0,-46,PI,true,true],[-23,16,0,false,false]];
 for(const [x,z,yaw,all,air] of frames){
  eye.position.set(x*METRE,H*HEIGHT_UNIT+1.6,z*METRE);eye.rotation.y=yaw;
  fitLandscape(eye,all,air);
  let slabs=0;
  for(const {obj,mat,rgb,cells} of campusBatches){
   if(!obj.frustumCulled)continue;
   let n=0;
   for(const cell of cells)if(cell.enabled){
    const count=cell.end-cell.begin;
    assert.deepStrictEqual(obj.instanceMatrix.array.subarray(n*16,(n+count)*16),mat.subarray(cell.begin*16,cell.end*16));
    assert.deepStrictEqual(obj.instanceColor.array.subarray(n*3,(n+count)*3),rgb.subarray(cell.begin*3,cell.end*3));
    if(abs(x)===23)for(let i=n;i<n+count;i++){
     const m=obj.instanceMatrix.array;
     if(abs(m[i*16+12]-x)<.001&&abs(m[i*16+10]-66.92)<.001)slabs++
    }
    n+=count
   }
   assert.strictEqual(obj.count,n)
  }
  if(abs(x)===23)assert.strictEqual(slabs,6,'missing slab at '+[x,z,yaw])
 }
});
for(const row of [[byId.a,byId.b,byId.c],[byId.lab1,byId.lab2,byId.lab]]){
 for(let f=1;f<=5;f++)test('gallery route guidance '+row[0].id+' '+f+'F',()=>{
  const saved=week[day],s=Math.sign(row[0].x);
  try{
   for(const from of row)for(const to of row)if(from!==to){
    week[day]=[{a:0,b:1440,name:'活动',place:to.id,level:f,room:2}];
    go(from.id,f);Object.assign(P,{x:from.x,z:from.z-1.68,y:(f-1)*H});updateLayer();
    const route=navigation();
    assert(route.bridge&&route.x===-21*s&&route.z===-1.68,from.id+' to '+to.id+' wrong exit');
    P.x=s*23;updateLayer();assert.strictEqual(navigation().text,to.z<from.z?'沿廊往北':'沿廊往南');
    P.z=to.z-1.68;updateLayer();assert.strictEqual(navigation().text,s<0?'向西进楼':'向东进楼')
   }
  }finally{week[day]=saved;go('walk')}
 })
}
// Isolate input and audio gates while exercising the actual movement functions.
const air=null,portraitPaused=false,festival={active:false},listening={active:()=>false};
function start(){started=true}
test('natural walking pace and scale',()=>{
 assert.strictEqual(rate,1);assert.strictEqual(walkSpeed,1.52);assert.strictEqual(runPace(),3.15);
 const normal=walkSpeed;walkSpeed=3.83;assert.strictEqual(runPace(),4.41);walkSpeed=normal;
 go('walk');const {x,z}=P;keys.KeyW=true;
 for(let i=0;i<120;i++)move(1/60);
 assert(Math.abs(Math.hypot(P.x-x,P.z-z)*METRE-3.04)<1e-5);
 keys.KeyW=false
});
for(const fps of [24,30,60,144])test('jump, sprint and land at '+fps+' fps',()=>{
 go('walk');const {x,z}=P;
 keys.KeyW=keys.ShiftLeft=true;
 jump();assert(leap.active);
 let peak=0,ticks=0;
 while(leap.active&&ticks<fps){
  move(1/fps);ticks++;peak=Math.max(peak,leap.height);
  if(ticks===3){const v=leap.vy;jump();assert.strictEqual(leap.vy,v)}
 }
 keys.KeyW=keys.ShiftLeft=false;
 assert(peak>.51&&peak<.52&&ticks/fps>.64&&ticks/fps<.69);
 assert(Math.abs(Math.hypot(P.x-x,P.z-z)*METRE-RUN_SPEED*ticks/fps)<1e-5);
 assert(!leap.active&&leap.height===0&&P.y===0);
 menu='settings';jump();assert(!leap.active);menu=''
});
if(errors.length)process.exitCode=1;
