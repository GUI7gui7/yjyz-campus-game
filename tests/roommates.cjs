// Exercise the same event handlers as the browser, including invalid selections.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../game-source/src/life/roommates.js'),'utf8');
const byId={d1:{id:'d1',name:'学生宿舍C',kind:'dorm',levels:6},d2:{id:'d2',name:'学生宿舍B',kind:'dorm',levels:6}};
let date='2026-09-07',wet=false,scene,buttons,html,nodes,toneCount=0;
const game={
 byId,menu:'',progress:{card:20,social:0},day:0,time:920,activeB:null,activeF:3,
 bedtime:{room:()=>({b:byId.d1,level:3,room:2})},walkGuide:{to(id,f,n,title,label,arrive){game.activeB=byId[id];arrive()}},
 inside:()=>true,roomAt:()=>2,esc:s=>s,fmt:String,btn:(s,cmd)=>s+' '+cmd,
 getItem:()=>({today:date}),weatherLabel:()=>wet?'雨天':'晴天',
 closeMenu:()=>{game.menu=''},save(){},advance:n=>{game.time+=n},
 modal(key,title,sub,body){
  html=body;game.menu=key;
  buttons=[...body.matchAll(/data-(dorm|note)="(\w+)"( disabled)?/g)].map(([,k,v,d])=>({dataset:{[k]:v},disabled:!!d}));
  nodes={dormScore:{},dormBeat:{},dormReplay:{}}
 },
 novel:{show(s){scene=s;game.menu='novel'}},
 document:{querySelectorAll:k=>buttons.filter(b=>k.includes(Object.keys(b.dataset)[0]))},
 $:k=>nodes[k],setTimeout:fn=>fn(),tone:()=>toneCount++
};
function load(){
 game.progress=JSON.parse(JSON.stringify(game.progress));
 return vm.runInNewContext('(()=>{'+src+'\nreturn dormLife})()',game)
}
const tap=key=>buttons.find(b=>Object.values(b.dataset).includes(String(key))).onclick();
const choose=i=>scene.choices[i][1]();
let life=load();
life.open();assert.equal(game.menu,'dormPlan');assert.match(html,/walkGuide.dorm/);
life.home();assert.equal(game.menu,'roommates');
tap('supper');assert.equal(scene.actor,'阿杰');assert.equal(game.progress.card,20);
const order=scene.choices[0][1];order();order();
assert.equal(game.progress.card,12);assert.equal(game.progress.social,2);
life=load();life.open();tap('supper');assert.equal(game.menu,'roommates');
tap('wash');choose(0);assert.equal(game.progress.dormLife.clothes.room,'d1-3-2');
choose(0);wet=true;tap('wash');
assert.equal(game.progress.dormLife.clothes.sheltered,true);
assert.equal(scene.choices.length,1,'Not dry yet');choose(0);
tap('sing');assert.equal(game.menu,'dormSong');assert.equal(toneCount,6);
nodes.dormReplay.onclick();assert.equal(toneCount,12);
tap(3);assert.match(nodes.dormBeat.textContent,/再试/);
function matchSong(){for(const n of [0,2,3,2,1,0])tap(n)}
matchSong();assert.equal(game.progress.social,5);choose(0);
tap('sing');matchSong();assert.equal(game.progress.social,5,'No replay reward');choose(0);
tap('night');choose(1);assert.equal(game.progress.social,7);
const beforeWake=game.time;
date='2026-09-08';life=load();life.awake();life.open();
assert.equal(game.time,beforeWake);assert.equal(game.progress.social,7);
for(const callback of ['错题本','收衣','炒河粉','隔壁寝室'])assert.ok(html.includes(callback),callback);
life.read();life.awake();assert.ok(!game.progress.dormLife.message);
tap('wash');choose(0);assert.equal(game.progress.dormLife.clothes,undefined);
game.activeB=byId.d2;game.progress.card=1;game.time=1438;life.open();tap('supper');
assert.equal(scene.actor,'嘉琪');assert.ok(!scene.choices.some(q=>q[0].includes('校园卡')));
choose(0);assert.equal(game.time,1439);assert.equal(game.progress.card,1);
assert.equal(game.progress.social,8);
console.log('PASS dorm meals, laundry, rain, sing-along, night promises, morning notes and reload');
