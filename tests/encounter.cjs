const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const script=fs.readFileSync(path.join(__dirname,'../game-source/src/life/encounter.js'),'utf8');
let scene,storage,partner,weather='晴天',crew=false,regular,html;
const w={zone:'plaza',i:233,name:'小v'};
function load(){
 const progress=storage?JSON.parse(storage):{social:0};
 const world={
  P:{x:-7.4,z:12.9},day:0,time:410,daynames:['周一','周二'],fmt:String,progress,
  mealInvites:{companion:()=>partner},chapterPath:{has:()=>crew},weatherLabel:()=>weather,
  novel:{show:s=>{scene=s}},save(){storage=JSON.stringify(progress)},chat:who=>{regular=who},
  btn:s=>s,esc:String,closeMenu(){scene=null},modal(k,t,s,h){html=h}
 };
 const api=vm.runInNewContext(script+'\nencounters',world);
 return {api,world,progress}
}
const pick=i=>scene.choices[i][1]();
const first=load();
assert.equal(first.api.offer(null),null);
for(let i=0;i<60;i++)assert.equal(first.api.offer(w).label,'偶遇 · 翻面再看');
assert.equal(scene,undefined);
assert.equal(storage,undefined);
first.api.offer(w).act();pick(3);
assert.equal(first.api.offer(w),null);
assert.equal(storage,undefined);
first.world.P.x+=7;
first.api.offer(w).act();pick(2);
assert.equal(regular,w);
assert.equal(storage,undefined);
first.world.P.x-=7;
first.api.offer(w).act();
const twice=scene.choices[1][1];twice();twice();
assert.equal(first.progress.social,2);
assert.equal(first.api.offer(w),null);
const {api,world,progress}=load();
assert.match(api.link(),/1 \/ 9/);
assert.match(api.offer(w).label,/再遇/);
api.offer(w).act();
assert.match(scene.lines[0][1],/第五张凳子/);
assert.equal(progress.social,2);
scene=null;
api.book();assert.match(html,/重读这段/);
assert.equal(load().api.offer(w),null);
for(let i=0;i<9;i++)api.replay(i);
assert.match(scene.lines.at(-1)[1],/第五张凳子/);
assert.equal(progress.social,2);
const cases=[
 ['plaza',410,'三','多出来的那双筷子'],
 ['plaza',850,'雨','伞沿的小瀑布'],
 ['class',510,'广播','被录进去的喷嚏'],
 ['lake',1080,'','多借一分钟'],
 ['lake',750,'','倒过来的教学楼'],
 ['meal',675,'','最后一张饭票'],
 ['gym',945,'','看不见的篮筐'],
 ['dorm',1320,'','晒错的校服']
];
for(const [i,[zone,time,flag,title]] of cases.entries()){
 partner=flag==='三'?{name:'阿杰'}:null;
 weather=flag==='雨'?'雨天':'晴天';
 crew=flag==='广播';
 world.time=time;world.P.x+=6;
 const actor={name:'小程',i:30+i,zone};
 if(partner)assert.equal(api.offer({...actor,name:partner.name}),null);
 const event=api.offer(actor);
 assert.equal(event.label,'偶遇 · '+title);
 event.act();
 if(partner)assert.match(scene.lines[0][1],/阿杰/);
 pick(i%2);
}
assert.equal(progress.social,18);
assert.match(load().api.link(),/9 \/ 9/);
console.log('PASS · 9 段偶遇、跳过和聊天、二次相遇、读档与回放不重复领奖');
