const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const {simulation}=require('../game-source/modules.json');
const THREE={...require('../game-source/vendor/three/three.min.js'),WebGLRenderer:class{shadowMap={}}};
const gradient={addColorStop(){}};
function canvasElement(){
 const ctx=new Proxy({}, {get(obj,key){
   if(key in obj)return obj[key];
   if(key==='createLinearGradient'||key==='createRadialGradient')return ()=>gradient;
   if(key==='measureText')return text=>({width:String(text).length*48});
   if(key==='getImageData'||key==='createImageData')return (x,y,w=x,h=y)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)});
   return ()=>{};
 }});
 const el={style:{},classList:{toggle(){}},getContext(){return ctx}};ctx.canvas=el;return el
}
const nodes=new Map();
const document={getElementById(id){if(!nodes.has(id))nodes.set(id,canvasElement());return nodes.get(id)},createElement:canvasElement},innerHeight=864,innerWidth=1536;
// Use the live gameplay modules and real geometry. Only the canvas, overlays
// and GPU drawing are stubbed for this headless traversal test.
const src=path.join(__dirname,'..','game-source','src');
const scripts=simulation.map(file=>fs.readFileSync(path.join(src,file),'utf8'));
eval([...scripts,fs.readFileSync(path.join(__dirname,'classmates.js'),'utf8')].join('\n'));
// Run the walking guide against unmodified campus geometry, with fresh state.
const routes=fs.readFileSync(path.join(src,'life/route-guide.js'),'utf8');
const guideTests=fs.readFileSync(path.join(__dirname,'guide-routes.js'),'utf8');
eval([...scripts,routes,fs.readFileSync(path.join(src,'life/trail.js'),'utf8'),guideTests].join('\n'));
// Keep the real temporary stalls, event controls and collision geometry.
const fairModules=['school/term','life/daily-challenges','activities/cosplayers','activities/plaza',
 'activities/events','activities/festival','activities/feed-ducks','activities/photo-game','activities/agenda'];
document.body={appendChild(){}};
eval([...scripts,routes,...fairModules.map(f=>fs.readFileSync(path.join(src,f+'.js'),'utf8')),
 fs.readFileSync(path.join(__dirname,'agenda.js'),'utf8')].join('\n'));
scripts.push(fs.readFileSync(path.join(__dirname,'walkcheck-routes.js'),'utf8'));
const source=scripts.join('\n');
eval(source);
