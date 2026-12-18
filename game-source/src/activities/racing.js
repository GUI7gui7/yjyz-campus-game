// Side-view sprint and overhead freestyle. The campus owns the modal and all rewards.
;(()=>{
 let dispose=null;
 const memory={};
 const limit=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
 const css=`
 #raceGame{display:grid;gap:12px;-webkit-user-select:none;user-select:none;line-height:1.35;font-variant-numeric:tabular-nums;color:#173b4c}
 #raceGame .raceReadout{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px;color:#496b75}
 #raceGame .raceReadout b{font-size:19px;color:#12384a;margin-left:5px}
 #raceGame .raceReadout span:first-child b{color:#08766b}
 #raceGame .raceView{position:relative;border-radius:15px;overflow:hidden;background:#d5e8e9}
 #raceGame canvas{display:block;width:100%;height:clamp(180px,min(39vw,calc(91dvh - 306px)),325px)}
 #raceGame .raceProgress{height:6px;background:#d4e4e5;overflow:hidden}
 #raceGame .raceProgress i{display:block;width:100%;height:100%;background:#0f8c7e;transform-origin:left center;transform:scaleX(0)}
 #raceGame .raceMeter{display:flex;align-items:center;gap:16px;min-height:26px}
 #raceGame .raceMeter b{font-size:14px;text-align:left;min-width:124px}
 #raceGame .raceBar{flex:1;position:relative;height:13px;background:#d3e0e2;border-radius:7px;margin-right:7px}
 #raceGame .raceBar i{height:100%;position:absolute;border-radius:7px;background:#51ca90}
 #raceGame .raceBar em{position:absolute;width:9px;height:23px;background:#173b4c;border:2px solid white;box-shadow:0 1px 4px #08304360;top:-5px;border-radius:6px;transform:translateX(-50%)}
 #raceGame .raceKeys{display:flex;gap:11px}
 #raceGame button{cursor:pointer;flex:1;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;min-height:56px;padding:8px 5px;border-radius:13px;border:1px solid #c9dcd9;background:#e6efed;font-weight:700;color:#315e68;font-size:17px;transition:background .09s,transform .09s}
 #raceGame button[data-lit=true]{background:#0b776b;border-color:#0b776b;color:white;box-shadow:inset 0 -3px 0 #005e54}
 #raceGame button[data-held=true]{background:#135575;border-color:#135575;box-shadow:inset 0 2px 0 #0e4260}
 #raceGame button[data-ready=true]{background:#117451;border-color:#117451;box-shadow:0 0 0 3px #98e7be}
 #raceGame .raceLegend{color:#486771;text-align:center;font-size:13px}
 @media(max-width:620px){
  #raceGame{gap:11px}
  #raceGame canvas{height:clamp(170px,58vw,300px)}
  #raceGame .raceReadout{font-size:12px}
  #raceGame .raceReadout b{display:block;margin:2px 0 0;font-size:17px}
  #raceGame .raceMeter{gap:9px}
  #raceGame .raceMeter b{min-width:96px;font-size:13px}
  #raceGame button{font-size:16px;min-height:60px}
 }
 @media(max-height:530px){
  #panel:has(#raceGame){width:min(96vw,158dvh);max-height:96dvh}
  #panel:has(#raceGame) .top{padding:6px 13px}
  #panel:has(#raceGame) #content{padding:7px 13px 9px}
  #panel:has(#raceGame) #title{font-size:17px}
  #panel:has(#raceGame) #sub{font-size:12px;margin-top:2px}
  #raceGame{gap:6px}
  #raceGame canvas{height:clamp(90px,calc(94dvh - 216px),270px)}
  #raceGame button{min-height:43px;padding:6px;font-size:15px}
  #raceGame .raceReadout b{display:inline;font-size:15px;margin-left:3px}
  #raceGame .raceLegend{font-size:12px}
 }
 `;
 window.startRace=function(kind){
   if(kind!=='run'&&kind!=='swim')return;
   if(dispose)dispose();
   const swim=kind==='swim',distance=swim?25:100,key='yj-game-race-'+kind;
   let best=memory[kind]||0;
   try{const saved=Number(localStorage.getItem(key));if(saved>0&&Number.isFinite(saved))best=saved}catch{}
   const title=swim?'25 米自由泳':'100 米短跑';
   const intro=swim?'按住蓄力，指针进入绿色区域时松开。重复划水，游到池边。':
     '交替点亮起的左右脚，或连续按空格。指针进绿色区时迈步更快。';
   const keysHTML=swim?'<button type="button" data-lit="true">按住蓄力 · 松开划水</button>':
     '<button type="button" data-lit="true">←　左脚</button><button type="button">右脚　→</button>';
   modal('race',title,intro,`
    <section id="raceGame">
      <style>${css}</style>
      <div class="raceReadout">
       <span>距离<b id="raceDist">0 / ${distance} 米</b></span>
       <span>用时<b id="raceTime">0.00 秒</b></span>
       <span>最佳<b>${best?best.toFixed(2)+' 秒':'—'}</b></span>
      </div>
      <div class="raceView">
       <canvas aria-label="${title}，中间道蓝色标记是你"></canvas>
       <div class="raceProgress"><i></i></div>
      </div>
      <div class="raceMeter">
        <b role="status">${swim?'按住开始':'左脚起跑'}</b>
        <div class="raceBar"><i></i><em></em></div>
      </div>
      <div class="raceKeys">${keysHTML}</div>
      <div class="raceLegend">${swim?'触屏按住划水键，或按住空格再松开':'触屏交替点左右脚，或反复按空格键'}</div>
    </section>`,false);
   const root=document.getElementById('raceGame'),overlay=document.getElementById('overlay');
   const surface=root.querySelector('canvas'),c=surface.getContext('2d');
   const buttons=Array.from(root.querySelectorAll('button'));
   const status=root.querySelector('[role=status]'),meter=root.querySelector('.raceBar em');
   const clock=root.querySelector('#raceTime'),counter=root.querySelector('#raceDist');
   const progressBar=root.querySelector('.raceProgress i');
   // A short, forgiving target window. Late inputs still provide forward motion.
   const cycle=swim?1.12:.92,lo=swim?.38:.33,hi=swim?.83:.59;
   const target=root.querySelector('.raceBar i');
   target.style.left=lo/cycle*100+'%';target.style.width=(hi-lo)/cycle*100+'%';
   let W=800,H=340,frame=0,closed=false,started=false,hidden=document.hidden;
   let time=0,d=0,v=0,lastPulse=-9,boost=0,next=0,holder='',pressAt=0,hits=0,sum=0,combo=0;
   let lastTick=performance.now(),flashAt=-9,flash='',bestStroke=false,phase=0,lastPointer=-1000;
   const abort=new AbortController();
   const listen=(el,name,fn,options={})=>el.addEventListener(name,fn,{...options,signal:abort.signal});
   const active=()=>!closed&&menu==='race'&&!overlay.hidden&&root.isConnected;
   const watcher=new MutationObserver(()=>{if(!active())cleanup()});
   watcher.observe(overlay,{attributes:true,attributeFilter:['hidden']});
   watcher.observe(root.parentNode,{childList:true});
   function cleanup(){
     if(closed)return;
     closed=true;cancelAnimationFrame(frame);watcher.disconnect();abort.abort();
     if(dispose===cleanup)dispose=null;
   }
   dispose=cleanup;
   function resize(){
     const box=surface.getBoundingClientRect();
     if(!box.width||!box.height)return;
     const scale=limit(window.devicePixelRatio||1,1.35,2);
     surface.width=Math.round(box.width*scale);surface.height=Math.round(box.height*scale);
     W=H*box.width/box.height;
     c.setTransform(surface.width/W,0,0,surface.height/H,0,0);
     c.lineJoin='round';c.lineCap='round';
   }
   function beep(frequency,len=.085,vol=.04){
     if(typeof tone==='function')tone(frequency,len,0,vol);
   }
   function write(el,text){if(el.textContent!==text)el.textContent=text}
   function pulse(age){
     const perfect=(lo+hi)/2,windowHalf=(hi-lo)/2,error=Math.abs(age-perfect);
     const q=limit(1-.075*Math.min(1,error/windowHalf)-Math.max(0,error-windowHalf)/(swim?.36:.24));
     bestStroke=error<=windowHalf;combo=bestStroke?combo+1:0;
     lastPulse=time;boost=swim?1.13+.78*q:5.6+2.45*q;
     hits++;sum+=q;
     flash=bestStroke?(combo>1?'完美 ×'+combo:'完美'):(age<lo?'稍快了':'稍慢了');
     flashAt=time;
     beep(bestStroke?610+Math.min(combo,6)*35:345,swim?.12:.065,swim?.04:.026);
   }
   function press(owner,side){
     if(!active()||hidden||holder)return;
     advanceTo(performance.now());
     if(!active())return;
     if(!swim&&side!==-1&&side!==next){
       write(status,next?'换右脚 →':'← 换左脚');return;
     }
     if(!swim&&time-lastPulse<.16)return;
     if(!started){
       started=true;
       if(typeof initSound==='function')initSound();
     }
     if(swim){
       holder=owner;pressAt=time;
       buttons[0].dataset.held='true';write(buttons[0],'进绿区时松开');
     }else{
       pulse(hits?time-lastPulse:.46);next=1-next;
       buttons.forEach((b,i)=>b.dataset.lit=String(next===i));
       write(status,next?'右脚跟上 →':'← 左脚跟上');
     }
   }
   function release(owner,cancel=false){
     if(!swim||!holder||holder!==owner)return;
     if(!cancel)advanceTo(performance.now());
     holder='';buttons[0].dataset.held='false';buttons[0].dataset.ready='false';
     write(buttons[0],'按住蓄力 · 松开划水');
     if(!cancel&&active())pulse(time-pressAt);
   }
   buttons.forEach((b,i)=>{
     listen(b,'pointerdown',e=>{
       if(e.button!==0)return;
       e.preventDefault();lastPointer=performance.now();
       if(b.setPointerCapture&&b.hasPointerCapture?.(e.pointerId)===false){
         try{b.setPointerCapture(e.pointerId)}catch{}
       }
       press('p'+e.pointerId,i);
     });
     listen(b,'pointerup',e=>{lastPointer=performance.now();release('p'+e.pointerId)});
     for(const name of ['lostpointercapture','pointercancel'])listen(b,name,e=>release('p'+e.pointerId,true));
     listen(b,'contextmenu',e=>e.preventDefault());
     listen(b,'click',e=>{
       // Keep keyboard/assistive clicks usable, without a second impulse after touchend.
       if(e.detail||performance.now()-lastPointer<400)return;
       press('click',i);release('click');
     });
   });
   const keyDown=e=>{
     if(!active()||e.altKey||e.ctrlKey||e.metaKey)return;
     if(!['Space','ArrowLeft','ArrowRight'].includes(e.code))return;
     e.preventDefault();e.stopPropagation();
     if(!e.repeat)press(e.code,e.code==='Space'?-1:e.code==='ArrowRight'?1:0);
   };
   listen(window,'keydown',keyDown,{capture:true});
   listen(window,'keyup',e=>{
     if(!active()||!['Space','ArrowLeft','ArrowRight'].includes(e.code))return;
     e.preventDefault();e.stopPropagation();release(e.code);
   },{capture:true});
   listen(window,'blur',()=>release(holder,true));
   listen(document,'visibilitychange',()=>{
     hidden=document.hidden;lastTick=performance.now();if(hidden)release(holder,true);
   });
   listen(window,'resize',resize);
   function finish(){
     if(!active()||d<distance)return;
     const seconds=Math.round(time*100)/100;
     const score=Math.round(limit(26+34*sum/Math.max(1,hits)+40*(swim?13.8:12.7)/seconds,1,100));
     best=best?Math.min(best,seconds):seconds;memory[kind]=best;
     try{localStorage.setItem(key,String(best))}catch{}
     cleanup();beep(988,.28,.064);
     finishSport(kind,seconds.toFixed(2)+' 秒 · '+score+' 分 · 最佳 '+best.toFixed(2)+' 秒');
   }
   function advanceTo(now){
     if(!active()){cleanup();return}
     let dt=Math.max(0,(now-lastTick)*.001);lastTick=Math.max(lastTick,now);
     if(!started||hidden)return;
     // Short substeps keep speed, coasting and the finish time independent of frame rate.
     while(dt>0&&d<distance){
       const step=Math.min(dt,1/90),age=time-lastPulse;
       const targetSpeed=boost*Math.exp(-Math.max(0,age-(swim?.86:.62))*(swim?2.9:4.9));
       v+=(targetSpeed-v)*(1-Math.exp(-(swim?5.5:6.5)*step));
       if(v<.001)v=0;
       const travel=Math.min(distance-d,v*step);
       time+=travel<v*step&&v>0?travel/v:step;
       d+=travel;phase+=travel/(swim?distance/12:3.48);
       dt-=step;
     }
     if(d>=distance){display();finish()}
   }

   // Drawing units are independent of physical display pixels.
   function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function oval(x,y,w,h,color,a=0){
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
   }
   function path(color,w,...p){
     c.beginPath();c.moveTo(p[0],p[1]);
     for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
     if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
   }
   function gradient(top,bottom,height=H){
     const g=c.createLinearGradient(0,0,0,height);g.addColorStop(0,top);g.addColorStop(1,bottom);return g
   }
   function label(value,x,y,size,color){
     c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px "Microsoft YaHei",sans-serif';
     c.fillStyle=color;c.fillText(value,x,y);
   }
   function marker(x,y){
     const offset=started?2*sin(time*6):0;
     path('#ffffff',0,x-12,y-3+offset,x+12,y-3+offset,x,y+12+offset);
     path('#086481',0,x-9,y-2+offset,x+9,y-2+offset,x,y+9+offset);
   }
   function moveTo(x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale)}
   function crowdBackground(scroll){
     fill(0,0,W,167,gradient('#8cd5ec','#f9ecce',143));
     oval(W*.83,35,22,22,'#fff5c5');
     for(let i=-1;i<W/264+3;i++){
       const x=i*264-scroll*.06%264;
       oval(x+43,46,58,7,'#f8ffffab');oval(x+30,40,24,11,'#f8ffffab');
       oval(x,92,172,37,'#88b6ac');oval(x+116,98,140,35,'#629f97');
     }
     for(let i=-1;i<W/329+2;i++){
       const x=i*329-scroll*.19%329;
       fill(x,65,278,69,'#edc196');fill(x-5,61,287,5,'#fff4d6');
       for(let j=0;j<3;j++){
         const y=71+j*19;
         fill(x+6,y,265,12,'#618c93');
         for(let k=0;k<14;k++)fill(x+5+20*k,y,3,12,'#ffe6c5');
         fill(x-2,y+12,282,5,'#ffeece');
       }
       fill(x+115,46,49,87,'#df9474');fill(x+123,52,33,80,'#6f9098');
       for(let j=0;j<4;j++)fill(x+126+8*j,52,3,79,'#ffedce');
       fill(x+111,43,57,5,'#fff1d5');
       fill(x+11,95,94,23,'#b5433b');label('阳江一中',x+58,107,15,'#fff5d5');
     }
     fill(0,136,W,42,'#88af62');
     for(let i=-1;i<W/105+2;i++){
       const x=i*105-scroll*.41%105;
       fill(x+3,104,7,45,'#78694c');
       oval(x+10,105,29,21,'#38776a');oval(x-8,98,19,15,'#438b61');oval(x+7,90,21,15,'#6baf65');
       oval(x+20,96,12,9,'#83bd65');
     }
     fill(0,142,W,6,'#46745f');
     for(let i=0;i<W/32+2;i++){
       const x=i*32-scroll*.61%32,up=Math.sin(time*5+i*2);
       path('#f3c094',4,x-13,130+5*up,x,146,x+11,130-6*up);
       oval(x,145,9,11,i%3===1?'#2c6587':'#fbf9ea');
       oval(x,130,7,8,'#efbc92');oval(x,126,8,5,'#3b3541');
     }
     fill(0,148,W,6,'#e3ebdb');fill(0,154,W,4,'#628476');
   }
   function runner(x,y,k,stride,speed,id){
     moveTo(x,y,k);
     const move=limit(speed/3.2),skin='#f0b181',hair='#252f42';
     const jersey=['#f6fbff','#f6b956','#eb7862'][id],navy=['#15537d','#684158','#454367'][id];
     const a=stride*tau,hip=-53+move*(1.4-3.2*cos(2*a)),lean=3+7*move;
     oval(0,-1,25,4,'#582b4150');
     // Each foot has a short planted phase, followed by a folded, swinging recovery.
     function leg(side){
       const u=(stride+(side?.5:0))%1;
       const swing=limit((u-.36)/.64),lift=sin(Math.PI*swing);
       const tx=u<.36?17-u/.36*40:-23+40*(.5-.5*cos(Math.PI*swing))-9*lift;
       const ankle=(side?-6:6)*(1-move)+tx*move,foot=-6-move*(lift*(32-14*swing));
       const dy=foot-hip,len=Math.max(1,Math.hypot(ankle,dy)),bend=Math.sqrt(Math.max(0,26*26-len*len*.25));
       const kneeX=ankle/2+dy*bend/len,kneeY=hip+dy/2-ankle*bend/len;
       const pigment=side?skin:'#f0a57a';
       path('#633f485c',10,kneeX,kneeY,ankle,foot);
       path(pigment,8,kneeX,kneeY,ankle,foot);
       path(pigment,10,0,hip,kneeX,kneeY);
       path(side?navy:'#26394c',14,0,hip,kneeX*.66,hip*.34+kneeY*.66);
       path('#e8f3fc',7,ankle,foot,ankle+(kneeX-ankle)*.29,foot+(kneeY-foot)*.29);
       moveTo(ankle,foot);c.rotate(move*lift*.52);
       path('#193f59',0,-4,-1,3,-3,12,1,13,5,-5,5);
       path('#fffce7',3,-4,4,12,4);path('#7cd5cd',2,2,0,7,1);c.restore();
     }
     function arm(side){
       const shoulderX=lean+(side?1:-1),shoulderY=hip-27;
       const swing=(side?1:-1)*cos(a-.34)*move;
       const elbowX=shoulderX-5-16*swing,elbowY=shoulderY+18-8*Math.abs(swing);
       const handX=elbowX+16-5*Math.abs(swing),handY=elbowY+11*(1-move)-9+14*swing;
       path(side?skin:'#cf8962',7,shoulderX,shoulderY,elbowX,elbowY,handX,handY);
       oval(handX,handY,4.4,4,side?skin:'#cf8962');
       path(side?jersey:'#c37862',11,shoulderX,shoulderY,(shoulderX+elbowX)/2,(shoulderY+elbowY)/2);
       path(navy,4,shoulderX,shoulderY,(shoulderX+elbowX)/2,(shoulderY+elbowY)/2);
     }
     leg(0);arm(0);leg(1);
     path(jersey,0,-10,hip+1,lean-10,hip-30,lean-6,hip-34,lean+9,hip-31,lean+11,hip-19,8,hip+1);
     path(navy,4,-8,hip-1,lean-6,hip-27);
     path(navy,4,-7,hip-1,7,hip-1);
     path(skin,8,lean+2,hip-33,lean+5,hip-40);
     const hx=lean+4,hy=hip-44;
     oval(hx+1,hy,10.5,12,skin,-.1);oval(hx-2,hy-4,12,10,hair);
     if(id===1)oval(hx-15,hy-1,10,5,hair,.26*sin(a));
     path(skin,0,hx+5,hy-3,hx+13,hy+3,hx+7,hy+6);
     oval(hx+7.5,hy,1.4,1.6,hair);oval(hx-4,hy+2,2.7,3.3,skin);
     path(id?'#fff9db':'#35c0c4',2.5,hx-12,hy-5,hx+10,hy-6);
     arm(1);c.restore();
   }
   function track(){
     const pixels=limit(W/18,31,54),start=W*.175;
     const scroll=limit(d*pixels-W*.19,0,distance*pixels-W*.65);
     const at=m=>start+m*pixels-scroll;
     crowdBackground(scroll);
     fill(0,167,W,173,gradient('#c55d4d','#eb8b63'));
     for(let i=0;i<=3;i++){
       const y=167+i*54;
       fill(0,y,W,2.6,'#fff0d9');
       for(let j=Math.max(0,Math.floor((scroll-start)/pixels/5));j<=distance/5;j++){
         const x=at(j*5);
         if(x>W+40)break;
         fill(x,y,2,9,'#fff3d2');
         if(i===3&&!(j%2))label(j*5+' m',x,315,17,'#fff2cd');
       }
     }
     fill(at(0),168,4,161,'#fff6e8');
     for(let i=0;i<3;i++){
       label(String(i+1),at(0)-31,193+i*54,32,'#fff5dd');
     }
     const goalX=at(distance);
     if(goalX<W+65){
       for(let j=0;j<20;j++)for(let i=0;i<2;i++)fill(goalX+8*i,168+j*8,8,8,(i+j)%2?'#fff':'#234454');
       fill(goalX,88,4,79,'#fff');fill(goalX-40,84,84,30,'#1c4b63');
       label('终点',goalX+2,100,18,'#fff');
     }
     const x=at(d);
     runner(at(rivals(1)),204,.74,rivals(1)/3.33,pace(1),1);
     runner(x,260,1.07,phase,v,0);marker(x+6,124);
     runner(at(rivals(2)),316,.88,rivals(2)/3.54,pace(2),2);
   }
   function swimmer(x,y,k,stroke,speed,id){
     moveTo(x,y,k);
     const a=tau*stroke,effort=limit(speed/.84);
     const cap=['#f9db61','#ef8057','#b2f1e3'][id],suit=['#124965','#28476c','#17706c'][id];
     const skin='#f3bd91';
     if(effort>0){
       for(let j=0;j<10;j++){
         const t=(time*1.7+j*.157)%1,s=j%2?1:-1;
         oval(-39-t*96,s*(8+t*34+3*sin(j*7)),9+t*8,1.7,'#cff9ff88',-.12*s);
       }
     }
     oval(-3,5,70,17,'#004c8444');
     for(const s of [-1,1]){
       const bend=sin(3*a)*s*effort,foot=sin(3*a-.98)*s*effort;
       path('#a6dbe5',10,-6,6*s,-32,7*s+bend*4,-57,9*s+foot*4,-64,10*s+foot*3);
       path(suit,13,-8,6*s,-29,7*s+bend*4);
       path('#54869e',3,-18,10*s,-29,10*s+bend*4);
       if(effort)for(let j=0;j<6;j++){
         const t=(j*.21+time*2.1)%1;
         oval(-55-24*t,11*s+foot*5+6*sin(j*1.19),4*(1-t)+1,2.5*(1-t)+1,'#f7ffffc9');
       }
     }
     path(suit,0,-18,-11,0,-11,20,-18,28,-9,28,9,20,18,0,11,-18,11);
     path('#56c6d1',3,-14,-7,3,-7,20,-13);path('#56c6d1',3,-14,7,3,7,20,13);
     for(const side of [-1,1]){
       const t=(stroke+(side===1?.5:0))%1,ang=t*tau;
       const fx=21+39*cos(ang),fy=side*(12+17*Math.abs(sin(ang)));
       const ex=21+18*cos(ang+.25),ey=side*(15+16*Math.abs(sin(ang)));
       const pulling=t<.5;
       path(pulling?'#9eced3':skin,8,18,14*side,ex,ey,fx,fy);
       path(suit,10,18,14*side,18+(ex-18)*.42,14*side+(ey-14*side)*.42);
       oval(fx,fy,6,4,pulling?'#a6d5da':skin);
       if(t<.23&&effort)for(let j=0;j<6;j++){
         oval(fx+7*cos(j*1.42)-26*t,fy+sin(j*1.42)*9*(1+t),4-j*.37,2.1,'#fff');
       }
     }
     oval(32,0,11,10,skin);oval(30,0,11.6,10.5,cap);
     path('#24465c',2.4,36,-10,37,0,36,10);
     oval(40,0,4.6,8,'#154260');
     for(const s of [-1,1])oval(41,4*s,1.8,2.2,'#76dfe2');
     if(effort)for(let i=0;i<2;i++){
       const s=i?-1:1,t=(stroke*3+i*.5)%1;
       path('#d3fbffad',2.7,48-14*t,s*7,28-27*t,s*(16+7*t),6-31*t,s*(18+8*t));
     }
     c.restore();
   }
   function pool(){
     // Keep feet inside the water at the start, and meet the finish wall with the reaching hand.
     const pixels=limit(W/9,55,105),start=125,scroll=limit(start+d*pixels-W*.41,0,distance*pixels-W+245);
     const at=m=>start+m*pixels-scroll,left=at(0)-70,right=at(distance)+62;
     fill(0,0,W,H,gradient('#1378a7','#29bed3'));
     for(let row=0;row<3;row++){
       const y=64+106*row;
       if(row===1)fill(0,y-50,W,100,'#45f0da30');
       fill(left+65,y-4,right-left-130,8,'#084e7885');
       for(const x of [left+65,right-65])fill(x-3.5,y-20,7,40,'#084e7885');
     }
     for(let j=0;j<14;j++)fill(0,j*26,W,1,'#a2f6f62b');
     for(let x=-(scroll%26);x<W;x+=26)fill(x,0,1,H,'#a2f6f62b');
     for(let i=0;i<13;i++){
       c.beginPath();
       for(let x=-12;x<=W+13;x+=12){
         const p=x+scroll*.78;
         const y=i*29+6*sin(p*.043+time*1.85+i*2)+4*cos(p*.097-time*1.4+i)+4*sin(p*.014+i*6.8-time);
         if(x===-12)c.moveTo(x,y);else c.lineTo(x,y);
       }
       c.strokeStyle='#b8ffff31';c.lineWidth=1.25;c.stroke();
     }
     for(let j=0;j<4;j++){
       const y=11+106*j;
       fill(0,y-3,W,9,'#12527a6e');
       const n0=Math.floor((scroll-start)/13);
       for(let n=n0;n<(W+scroll-start)/13;n++){
         const x=start+n*13-scroll;
         const end=x<at(3)||x>at(22);
         const color=end?'#ef7160':(n%4<2?'#fff3c3':'#154795');
         fill(x,y-3,11,7,color);fill(x+1,y-2,9,2,'#ffffff70');
       }
     }
     for(const end of [0,25]){
       const x=end?right:left;
       if(x< -60||x>W+60)continue;
       fill(end?x:-10,0,end?W-x+10:x+10,H,'#e3e3cf');
       fill(x-4,0,8,H,'#f4f5ee');
       for(let i=0;i<3;i++){
         const center=x+(end?31:-31),y=64+i*106;
         fill(center-19,y-19,39,40,'#577887');fill(center-19,y-22,39,39,'#fafffa');
         fill(center-16,y-19,33,33,i===1?'#10766f':'#296395');label(i+1,center,y-2,20,'#fff');
       }
     }
     const x=at(d);
     swimmer(at(rivals(1)),64,.84,rivals(1)/2.03,pace(1),1);
     swimmer(x,170,1.03,phase,v,0);marker(x,123);
     swimmer(at(rivals(2)),276,.89,rivals(2)/2.06,pace(2),2);
   }
   function pace(i){return time<.25||rivals(i)>=distance?0:(swim?(i===1?1.5:1.23):(i===1?6.42:5.36))}
   function rivals(i){
     const v=swim?(i===1?1.5:1.23):(i===1?6.42:5.36);
     return limit((time-.25)*v+.095*sin(2*time+i),0,distance);
   }
   function display(){
     const age=swim?(holder?time-pressAt:0):time-lastPulse;
     meter.style.left=(started&&(hits||holder)?100*limit(age/cycle):0)+'%';
     if(swim&&started){
       const ready=holder&&age>=lo&&age<=hi;
       buttons[0].dataset.ready=String(!!ready);
       write(status,holder?(ready?'现在松开！':age>hi?'松开再试':'蓄力中…'):'继续按住');
     }
     write(counter,(swim?(Math.floor(10*d)/10).toFixed(1):Math.floor(d))+' / '+distance+' 米');
     write(clock,time.toFixed(2)+' 秒');
     progressBar.style.transform='scaleX('+d/distance+')';
     if(swim)pool();else track();
     const ageFlash=time-flashAt;
     if(!started||ageFlash<.54||v<.1&&!holder){
       const text=!started?'蓝标是你':v<.1&&!holder&&ageFlash>.54?(swim?'按住划水':'继续迈步'):flash;
       const color=started&&ageFlash<.54&&bestStroke?'#045c4c':'#15364be8';
       const width=42+text.length*19;
       c.fillStyle=color;c.beginPath();
       if(c.roundRect)c.roundRect(W/2-width/2,18,width,36,12);
       else c.rect(W/2-width/2,18,width,36);
       c.fill();
       label(text,W/2,36,20,'#ffffff');
     }
   }
   function animate(now){
     advanceTo(now);if(closed)return;
     if(!hidden&&started)display();
     frame=requestAnimationFrame(animate);
   }
   resize();display();
   listen(window,'resize',()=>{if(active())display()});
   frame=requestAnimationFrame(animate);
 };
})();
