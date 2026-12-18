// Five underhand passes on the west court. The game clock stays paused until settlement.
const volley=(()=>{
 let stop=null;
 function play(){
  stop?.();
  modal('volley','西侧排球场 · 接发球','看落点圈，点左右按钮或按 ← → 跑位。站稳后自动垫球，共五球。',`
   <style>
    #volGame{max-width:650px;margin:auto;line-height:1.3;user-select:none;touch-action:manipulation}
    #volGame canvas{display:block;width:100%;border-radius:15px;background:#aadbea}
    #volGame .vbRow{display:flex;gap:10px;align-items:center;justify-content:space-between}
    #volGame .vbRow:first-child{margin:0 0 10px;color:#315567;font-size:15px}
    #volCue{color:#096b63;font-weight:750}
    #volGame button{background:#deedeb;color:#175b5b;font-size:17px;font-weight:700;padding:12px 3px;border-radius:12px;margin-top:10px;flex:1;touch-action:manipulation;box-shadow:inset 0 -3px 0 #092c3c20}
    #volGame button[aria-pressed=true],#volGame #volStart{background:#116f67;color:white}
    #volGame button:focus-visible{outline:3px solid #f3b746}
    @media(max-height:540px){
     #panel:has(#volGame){width:min(96vw,calc((100dvh - 144px)*2.17 + 28px));max-height:97dvh}
     #panel:has(#volGame) .top{padding:6px 12px}#panel:has(#volGame) #title{font-size:16px}
     #panel:has(#volGame) #sub{font-size:12px;margin:2px 0 0}
     #panel:has(#volGame) #content{padding:6px 12px 9px}
     #volGame .vbRow:first-child{font-size:13px;margin:0 0 5px}#volGame button{font-size:15px;margin-top:6px;padding:8px}
    }
   </style>
   <section id="volGame"><div class="vbRow"><b id="volRound">共 5 球</b><span id="volCue" aria-live="polite">准备接球</span><span id="volScore"></span></div>
   <canvas id="volCourt" width="1440" height="660" aria-label="排球飞过球网，金色圆圈提示落点"></canvas>
   <div class="vbRow"><button id="volStart">开始接球</button><button id="volLeft" hidden>←　向左接</button><button id="volRight" hidden>向右接　→</button></div></section>`,false);
  const canvas=$('volCourt'),c=canvas.getContext('2d'),left=$('volLeft'),right=$('volRight'),begin=$('volStart');
  const events=new AbortController(),signal=events.signal,background=document.createElement('canvas');
  const {sin,cos,PI,min,max}=Math,tau=PI*2,lanes=[-1,1,-1,1,Math.random()<.5?-1:1];
  for(let i=4;i;i--){const j=Math.floor(Math.random()*(i+1));[lanes[i],lanes[j]]=[lanes[j],lanes[i]]}
  const record=Math.min(5,Math.max(0,Number(getItem('volleyBest',0))||0));
  $('volScore').textContent='最佳 '+record+' / 5';
  let frame=0,previous=0,age=0,index=-1,points=0,side=0,x=360,hit=null,clock=0,moved=false;
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()}
  function line(a,b,u,v,k,col){c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.lineWidth=k;c.strokeStyle=col;c.stroke()}
  function quad(a,b,d,e,f,g,h,i,col){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(f,g);c.lineTo(h,i);c.fillStyle=col;c.fill()}
  const sky=c.createLinearGradient(0,0,0,155);sky.addColorStop(0,'#65b9e4');sky.addColorStop(1,'#e6f5eb');
  c.scale(2,2);rect(0,0,720,165,sky);
  for(let i=0;i<18;i++)oval((i*121)%720,24+17*cos(i),26+i%4*8,7,'#fff9ef78');
  for(let i=0;i<12;i++)oval(66*i,154,128,78+21*cos(i*1.75),'#87b6a6');
  for(const a of [26,501]){
   rect(a,65,193,83,'#dc997b');rect(a-3,61,199,6,'#fff1ce');
   quad(a-2,61,a+6,50,a+186,50,a+195,61,'#425477');
   for(let j=0;j<3;j++){rect(a,86+23*j,193,4,'#ffe8c7');for(let i=0;i<11;i++)rect(a+7+i*16.5,72+23*j,12,13,'#397180')}
  }
  for(let i=0;i<28;i++){
   const a=i*27,h=112+20*cos(i*3.71);rect(a-2,h,4,154-h,'#926748');
   oval(a,h,21,28,'#317c64');oval(a-4,h-9,18,18,i%2?'#6fa858':'#80bb6a')
  }
  rect(0,151,720,179,'#a29b93');quad(177,152,543,152,703,330,17,330,'#b8ab9b');
  for(const s of [-1,1])line(360+s*183,152,360+s*343,330,3,'#fff8da');
  for(const y of [155,181,218,315])line(177-(y-152)*.9,y,543+(y-152)*.9,y,2.4,'#ffefdd');
  oval(360,162,21,4,'#45233148');
  for(const s of [-1,1]){
   line(360+s*5,141,360+s*10,162,6,'#f7c198');line(360+s*7,125,360+s*17,111,6,'#f7c198');
   rect(355+s*10,159,10,5,'#fdf6e6')
  }
  rect(351,133,18,12,'#244260');rect(350,121,20,17,'#e34e3a');
  oval(360,114,8,9,'#f8c099');oval(360,108,9,5,'#302c37');
  for(let i=0;i<=46;i++)line(107+i*11,111,107+i*11,156,1,'#1c354baf');
  for(let i=0;i<=5;i++)line(107,111+i*9,613,111+i*9,1,'#1c354baf');
  rect(103,109,514,5,'#fffefa');rect(104,155,512,2,'#fffefa');
  for(const a of [102,618]){rect(a-3,91,6,97,'#f8edcb');rect(a-6,133,12,55,'#225983');rect(a-6,143,12,4,'#e7f3fe')}
  background.width=canvas.width;background.height=canvas.height;background.getContext('2d').drawImage(canvas,0,0);
  c.lineCap='round';
  function draw(){
   c.drawImage(background,0,0,720,330);
   const dir=lanes[index]||0,land=360+dir*163,p=min(1,max(0,age/1.72)),r=min(1,max(0,(age-1.72)/.76));
   if(dir){
    const pulse=sin(clock*8)*4;
    oval(land,285,61+pulse,16+pulse/3,hit===true?'#9affc6':'#ffe48a');oval(land,285,52+pulse,11+pulse/3,'#98553b');
    oval(land,285,47,9,'#ffd779')
   }
   const swing=sin(clock*18)*min(1,Math.abs(x-360-side*163)/22),bump=hit?sin(r*PI):0;
   c.save();c.translate(x,283);oval(0,1,28,6,'#511b1544');
   for(const s of [-1,1]){
    line(s*7,-24,s*(14+4*swing),-3,8,'#e2a378');line(s*14,-3,s*18,-2,7,'#f5faf9');
    line(s*11,-51,s*(20-6*bump),-37-29*bump,7,'#f4b688');line(s*11,-51,s*15,-46-11*bump,10,'#fff9ed')
   }
   rect(-13,-33,26,12,'#173a60');quad(-14,-56,14,-56,12,-30,-12,-30,'#18629a');rect(-13,-55,26,4,'#73c9df');
   c.font='bold 17px sans-serif';c.fillStyle='white';c.textAlign='center';c.fillText('7',0,-35);
   oval(0,-62,11,11,'#eab086');oval(0,-66,12,11,'#363043');c.restore();
   const bx=360+(land-360)*p-(hit?dir*101*r:0),by=94+135*p-320*p*(1-p)+(hit?-119*r-62*sin(PI*r):61*r);
   c.save();c.translate(bx,by);c.scale(.7+.45*p,.7+.45*p);c.rotate(clock*3.7);
   oval(0,0,14,14,'#193956');oval(0,0,12.7,12.7,'#fffcef');
   for(const color of ['#1674b3','#f9bd31','#155a91']){
    c.rotate(tau/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(4,-8,12,0);c.arc(0,0,12,0,1);c.quadraticCurveTo(8,1,0,0);c.fillStyle=color;c.fill()
   }
   c.restore()
  }
  const live=()=>!signal.aborted&&menu==='volley'&&!$('overlay').hidden&&canvas.isConnected;
  function clean(){events.abort();observer.disconnect();cancelAnimationFrame(frame);if(stop===clean)stop=null}
  const observer=new MutationObserver(()=>{if(!live())clean()});stop=clean;
  observer.observe($('overlay'),{attributes:true,attributeFilter:['hidden']});observer.observe($('content'),{childList:true});
  function serve(){
   index++;age=0;hit=null;side=0;begin.hidden=true;left.hidden=right.hidden=false;
   left.setAttribute('aria-pressed','false');right.setAttribute('aria-pressed','false');
   $('volRound').textContent='第 '+(index+1)+' / 5 球';$('volScore').textContent='接住 '+points+' 球';
   $('volCue').textContent=lanes[index]<0?'← 落点在左':'落点在右 →'
  }
  function choose(n){
   if(!live()||hit!==null)return;
   if(index===-1)serve();
   if(n){side=n;moved=true;left.setAttribute('aria-pressed',String(n<0));right.setAttribute('aria-pressed',String(n>0))}
  }
  for(const [el,n] of [[left,-1],[right,1],[begin,0]])el.addEventListener('click',()=>choose(n),{signal});
  canvas.addEventListener('click',e=>{if(index>=0)choose(e.offsetX<canvas.clientWidth/2?-1:1)},{signal});
  window.addEventListener('keydown',e=>{
   if(!live()||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
   const n=({KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1,Space:0})[e.code];
   if(n!==undefined){e.preventDefault();choose(n)}
  },{signal});
  window.addEventListener('pagehide',clean,{signal});
  function tick(now){
   if(!live()){clean();return}
   const dt=document.hidden||portraitPaused?0:min(.08,(now-(previous||now))/1000);previous=now;clock+=dt;
   if(index>=0){
    age+=dt;x+=(360+side*163-x)*(1-Math.exp(-18*dt));
    if(age>=1.72&&hit===null){
     hit=side===lanes[index];if(hit){points++;x=360+side*163}
     $('volCue').textContent=hit?'好球！稳稳接住':'差一点，下次提前站位';$('volScore').textContent='接住 '+points+' 球';tone(hit?734:263,.15,0,.03)
    }
    if(age>=2.48){
     if(index<4)serve();
     else{
      clean();if(!moved){closeMenu();toast('没有移动接球，这次不计成绩。');return}
      if(points>record)putItem('volleyBest',points);
      athletics.volley=points+' / 5 球';putItem('athletics',athletics);
      result('排球接发 · 接住 '+points+' / 5 球'+(points>record?'　新纪录！':''),15,0,3,0,0,'sport');return
     }
    }
   }
   draw();frame=requestAnimationFrame(tick)
  }
  draw();frame=requestAnimationFrame(tick)
 }
 return {play}
})();
