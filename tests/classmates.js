// Exercise actual classroom transforms, pose meshes, and the seating logic.
const character={sex:0};
let seated=false,escort=null;
const listening={active:()=>seated},mealInvites={companion:()=>escort};
function formName(){return '一班'}
function enterRoom(b,f,n){
  const [x,z]=pointAt(b,roomXs(b,f)[n-1],-4.39);
  Object.assign(P,{x,z,y:(f-1)*H});
  currentLayerKey='';layer(b,f);people(0);
  assert.equal(roomAt(b),n);
  return roomLayer.userData.classes.find(room=>room.n===n)
}
function roll(room){
  return room.static.flatMap(o=>o.visible?o.userData.seats.slice(0,o.count):[])
   .concat(room.actors.filter(m=>m.visible).map(m=>m.userData.desk))
}
function checkDesks(room,count){
  const ids=roll(room);
  assert.equal(ids.length,count);
  assert.equal(new Set(ids).size,count);
  if(count===39)assert.ok(!ids.includes(yearProfile().seat),'Player seat must be free');
  assert.ok(room.static.length<=12&&room.static.every(m=>m.isInstancedMesh&&m.boundingSphere.radius>0));
  const present=room.actors.filter(m=>m.visible&&m.name).map(m=>m.name);
  assert.ok(crowdShown.every(w=>!present.includes(w.name)),'No duplicate on the path')
}
day=0;time=470;
for(const [year,id,f,n,seat] of [[1,'a',3,2,16],[2,'lab2',1,2,39],[3,'t1',3,2,12],[3,'t2',4,1,0]]){
  schoolYear=year;character.sex=year%2;
  const p=timetables.years[year-1];
  p.home={school:id,level:f,room:n,classNo:year===3?10:1,seat,nickname:''};
  week=defaults();
  const room=enterRoom(byId[id],f,n);
  checkDesks(room,39);
  const mate=room.actors.find(m=>m.userData.desk===(seat^1));
  assert.equal(mate.name,character.sex?'小v':'阿杰');
  assert.equal(room.actors.filter(m=>m.name==='大哥').length,Number(year===3));
  const faces=new Set();
  for(const name of Object.keys(friendLooks)){
    const m=room.actors.find(o=>o.name===name);
    assert.ok(m?.visible,name);
    const head=o=>o.userData.head?.geometry||o.children[0].children[0].children[0].geometry;
    faces.add(head(m));
    assert.notEqual(head(m),head(makeStudent(friendLooks[name].seed,true)));
    assert.deepEqual(head(m).attributes.position.array,head(makeFriend(name)).attributes.position.array);
    assert.deepEqual(head(m).attributes.color.array,head(makeFriend(name)).attributes.color.array)
  }
  assert.equal(faces.size,7);
  time=503;people(0);assert.ok(roll(room).length>0&&roll(room).length<39,'Recess');
  time=680;escort={name:mate.name};people(0);assert.equal(mate.visible,false);
  seated=true;people(0);checkDesks(room,39);seated=false;
  escort=null;time=1390;people(0);assert.equal(roll(room).length,0);
  seated=true;people(0);checkDesks(room,39);
  seated=false;time=470
}
const visitor=enterRoom(byId.b,3,2);
checkDesks(visitor,40);
seated=true;people(0);checkDesks(visitor,39);
seated=false;people(0);checkDesks(visitor,40);
console.log('PASS classroom roll call, 7 friend models, senior, visiting, break, night and seated lessons');
