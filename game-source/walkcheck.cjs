const fs=require('fs'),path=require('path'),assert=require('assert');
const THREE={...require('./three.min.js'),WebGLRenderer:class{shadowMap={}}};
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
const source=['people','rooms','reading-room','base','library','architecture','buildings','perimeter','residences','meal-halls','arena','west-courts','streets','grounds','torch','sim','walkcheck-routes'].map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')).join('\n');
eval(source);
