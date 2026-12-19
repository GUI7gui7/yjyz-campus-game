const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../game-source/src/life/comic.js'),'utf8');
for(let route=0;route<8;route++){
 let storage,scene,proof,date=1;
 function load(){
  const ctx={
   progress:storage?JSON.parse(storage):{social:0},P:{x:-2.8,z:12,y:0},
   stationWalker:(i,name,x,z)=>({station:{x,z},phase:0}),
   seniorBoard:{today:()=>String(date)},save(){storage=JSON.stringify(ctx.progress)},
   novel:{show(s){scene=s}},modal(k,t,s,html){proof=html},btn:String,closeMenu(){},
   dist:(x,z,X,Z)=>Math.hypot(x-X,z-Z)
  };
  return vm.runInNewContext(source+'\ncomicClub',ctx)
 }
 for(let i=0;i<3;i++){
  const club=load();
  if(i)assert.ok(club.notice());
  club.open();assert.equal(club.notice(),null);
  club.talk();const pick=scene.choices[(route>>i)&1][1];
  pick();pick();club.open();
  assert.equal(JSON.parse(storage).social,2*(i+1));
  assert.equal((proof.match(/<figure/g)||[]).length,i+1);
  const reload=load();reload.talk();assert.ok(!scene.choices);
  assert.equal(reload.notice(),null);
  date++;
 }
 const end=load();end.open();assert.equal(end.notice(),null);
 assert.ok(proof.includes(route&1?'猫':'鸭子'));
 assert.ok(proof.includes(route&2?'饭堂':'广播室'));
 assert.ok(proof.includes(route&4?'秘密':'明星'));
}
console.log('PASS comic branches, daily limits, notifications and save restoration')
