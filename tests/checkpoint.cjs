// Exercise the browser lifecycle without loading WebGL or leaving timers open.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../game-source/src/life/checkpoint.js'),'utf8');
const store=new Map();
let allowed=true;
function boot(){
 const events={},elements={savePing:{},saveLabel:{}};
 const env={
  $:key=>elements[key],day:0,time:410,schoolYear:3,P:{x:1,y:0,z:18,yaw:0,pitch:.12},started:true,
  save(){},progress:{},H:3.9,abs:Math.abs,dist:()=>1,fmt:String,daynames:['一','二','三','四','五'],
  activeB:{name:'B栋'},activeF:5,roomAt:()=>4,inside:()=>true,perimeter:{inBounds:(x,z)=>Math.abs(x)<233&&Math.abs(z)<256},
  around:()=>({levels:6}),walkTo:()=>true,layer(){},updateLayer(){},
  walkGuide:{bookmark:()=>({visit:'class'}),resume:r=>{env.walking=r?.visit}},
  getItem:k=>JSON.parse(store.get(k)||'null'),
  putItem(k,v){if(allowed)store.set(k,JSON.stringify(v));return allowed},
  setInterval:fn=>{events.timer=fn},setTimeout:()=>1,clearTimeout(){},
  addEventListener:(key,f)=>{events[key]=f},document:{addEventListener:(key,f)=>{events[key]=f}}
 };
 const checkpoint=vm.runInNewContext(source+'\ncampusSave',env);
 checkpoint.restore();
 return {env,events,elements,checkpoint}
}
const {env,events,checkpoint}=boot();
env.day=3;env.time=380;env.P={x:-61,y:15.6,z:-201,yaw:.3,pitch:-.06};
events.timer();
const next=boot();
assert.deepEqual(next.env.P,env.P);
assert.deepEqual([next.env.day,next.env.time,next.env.walking],[3,380,'class']);
assert.match(next.elements.savePing.textContent,/已读档/);
env.time=385;events.pagehide();assert.equal(boot().env.time,385);
env.time=400;env.document.hidden=true;events.visibilitychange();assert.equal(boot().env.time,400);
allowed=false;env.time=500;assert.equal(checkpoint.write(true,true),false);
assert.equal(boot().env.time,400);
allowed=true;checkpoint.manual();assert.equal(boot().env.time,500);
env.P.x=1e5;checkpoint.manual();assert.equal(boot().env.time,410,'Ignore invalid return point');
console.log('PASS automatic and manual saves, page hide, dorm return, tracked route, invalid and unavailable storage');
