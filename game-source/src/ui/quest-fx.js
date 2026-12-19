// Quest feedback that lives in the world: a marker over the classmate who is
// waiting, a banner when a story beat lands, a place card when the player
// arrives somewhere, and a waypoint over the current objective. The markers
// are drawn in the page layer, so they keep a readable size at any distance
// and never fight with the low-poly scene for attention.
const questFX=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const HEAD=1.22,MAX_BUBBLE=6;
 const GLYPH={quest:'!',ready:'?',love:'♥'};
 // Coarse areas for the arrival card. The nearest match wins, so a school
 // block never steals the title from the library in front of it.
 const REGIONS=[
  ['升旗广场',2.4,18,19],['南门',0,73,18],['教学楼',-8,-12,44],['校史展',0,-46,15],
  ['图书馆',.45,-118.9,24],['天鹅池',41,-66,22],['芬芳亭',-42,-80,20],
  ['三饭',byId.third.x,byId.third.z,13],['第二饭堂',-60.3,-117,20],['第一饭堂',-108.7,-110,20],['西区球场',-100,14,36],
  ['体育馆',-170,-52,32],['大田径场',-172,14,36],['宿舍区',-30,-205,54],
  ['教工宿舍',-135,-149,28],['行政楼',74,-118.75,20],['高三庭院',102,-61,26],
  ['小足球场',93,20,22],['篮球场',132,16,20],['游泳池',162,61,18]
 ];
 const css=[
 '#questFx{position:fixed;inset:0;z-index:6;pointer-events:none;overflow:hidden}',
 '#questFxBanner{position:fixed;left:50%;top:calc(var(--pad,22px) + 76px);transform:translate(-50%,-170%);z-index:20;pointer-events:none;',
  'display:flex;align-items:stretch;min-width:min(400px,82vw);max-width:min(520px,88vw);border-radius:16px;overflow:hidden;',
  'color:#f3fbff;background:linear-gradient(102deg,#0e3a4ff2,#155e73f0);border:1px solid #ffffff33;',
  'box-shadow:0 14px 40px #04192b66,0 1px 0 #ffffff26 inset;opacity:0;',
  'transition:transform .55s cubic-bezier(.2,1.05,.28,1),opacity .32s}',
 '#questFxBanner.on{transform:translate(-50%,0);opacity:1}',
 // The banner sits under the clock, so the quick toast steps aside for it.
 'body:has(#questFxBanner.on) #toast{top:calc(var(--pad,22px) + 168px);transition:top .32s cubic-bezier(.2,1,.3,1),opacity .2s}',
 '#questFxBanner .qfSeal{flex:none;width:60px;display:grid;place-items:center;font:900 26px/1 "Segoe UI",sans-serif;color:#4b2a08;',
  'background:linear-gradient(160deg,#ffe1a6,#ee9c38);text-shadow:0 1px 0 #fff6dc}',
 '#questFxBanner .qfText{padding:11px 20px 13px;display:flex;flex-direction:column;gap:3px;min-width:0}',
 '#questFxBanner small{font-size:11.5px;letter-spacing:.2em;color:#ffd79a}',
 '#questFxBanner strong{font-size:clamp(16px,2vw,20px);letter-spacing:.05em;color:#fffdf3;line-height:1.32}',
 '#questFxBanner p{margin:0;font-size:13px;line-height:1.62;color:#d9edf7;max-width:44ch}',
 '.qfBubble{position:absolute;left:0;top:0;width:34px;height:34px;margin:-34px 0 0 -17px;display:grid;place-items:center;',
  'border-radius:50% 50% 50% 6px;font:900 21px/1 "Segoe UI",sans-serif;transform-origin:50% 100%;',
  'background:radial-gradient(circle at 34% 24%,#fff5d2,#ffb648 58%,#ef8a1c);color:#4f2c07;',
  'box-shadow:0 0 0 3px #fffaea,0 0 16px #ffb64899,0 6px 14px #10354a66}',
 '.qfBubble::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-top-color:#ef8a1c}',
 '.qfBubble i{font-style:normal;display:block;animation:qfBob 1.9s ease-in-out infinite}',
 '.qfBubble[data-k=ready]{background:radial-gradient(circle at 34% 24%,#e8faff,#54bcec 58%,#2480bd);color:#083b57;',
  'box-shadow:0 0 0 3px #f2fbff,0 0 16px #54bcec99,0 6px 14px #10354a66}',
 '.qfBubble[data-k=ready]::after{border-top-color:#2480bd}',
 '.qfBubble[data-k=love]{background:radial-gradient(circle at 34% 24%,#ffe6ed,#ff8fab 58%,#e04f74);color:#5d1030;',
  'box-shadow:0 0 0 3px #fff3f6,0 0 16px #ff8fab99,0 6px 14px #10354a66}',
 '.qfBubble[data-k=love]::after{border-top-color:#e04f74}',
 '.qfWay{position:absolute;left:0;top:0;width:0;height:0;opacity:0;transition:opacity .35s}',
 '.qfWay.on{opacity:1}',
 '.qfWay i{position:absolute;left:-9px;top:-9px;width:18px;height:18px;background:#ffd06a;',
  'box-shadow:0 0 0 2px #fff6da,0 0 20px #ffca5faa;animation:qfSpin 4.2s linear infinite}',
 '.qfWay::after{content:"";position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;',
  'border:2px solid #ffd06a88;animation:qfPulse 2.4s ease-out infinite}',
 '.qfPlace{position:absolute;left:50%;top:31%;transform:translate(-50%,-50%);text-align:center;color:#fff;opacity:0;',
  'transition:opacity .45s}',
 '.qfPlace.on{opacity:1}',
 '.qfPlace span,.qfPlace i{display:block;height:2px;width:0;margin:0 auto;border-radius:2px;',
  'background:linear-gradient(90deg,transparent,#fffdf0,transparent);box-shadow:0 0 12px #ffffffaa;transition:width .7s cubic-bezier(.2,1,.3,1)}',
 '.qfPlace.on span,.qfPlace.on i{width:min(300px,56vw)}',
 '.qfPlace strong{display:block;font-size:clamp(22px,3.4vw,40px);letter-spacing:.34em;text-indent:.34em;font-weight:800;',
  'margin:14px 0;text-shadow:0 2px 12px #05213bcc,0 0 30px #05213b77}',
 '.qfPlace em{display:block;font-style:normal;font-size:clamp(11px,1.3vw,14px);letter-spacing:.2em;color:#fff6dd;margin-top:11px;',
  'text-shadow:0 2px 10px #05213bcc,0 0 18px #05213b88}',
 '@keyframes qfBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}',
 '@keyframes qfSpin{from{transform:rotate(45deg)}to{transform:rotate(405deg)}}',
 '@keyframes qfPulse{0%{transform:scale(.45);opacity:.85}100%{transform:scale(1.35);opacity:0}}',
 '@media(max-width:600px){#questFxBanner .qfSeal{width:48px;font-size:21px}#questFxBanner .qfText{padding:9px 15px 11px}',
  '#questFxBanner p{font-size:12px}#questFxBanner{min-width:0;width:min(360px,88vw)}}',
 '@media(prefers-reduced-motion:reduce){.qfBubble i{animation:none}.qfWay i{animation:none}.qfWay::after{animation:none}}'
 ].join('');
 let layer=null,bannerBox=null,placeBox=null,wayBox=null,bubbles=[];
 let seal=null,head=null,body=null;
 const projected=new T.Vector3();
 let rect=null,regionName='',regionAt=0,placeTimer=0,bannerTimer=0,queue=[],queueTimer=0,wayOn=false;
 let giverCache='',giverAt=0;
 const seen=new Set(getItem('questAreas',[]));

 function ensure(){
  if(layer)return;
  const style=document.createElement('style');
  style.textContent=css;
  document.head.append(style);
  layer=document.createElement('div');
  layer.id='questFx';
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="qfWay" hidden><i></i></div><div class="qfPlace" hidden><span></span><strong></strong><i></i><em></em></div>';
  document.body.append(layer);
  wayBox=layer.querySelector('.qfWay');
  placeBox=layer.querySelector('.qfPlace');
  bannerBox=document.createElement('div');
  bannerBox.id='questFxBanner';
  bannerBox.setAttribute('aria-hidden','true');
  bannerBox.innerHTML='<i class="qfSeal">★</i><div class="qfText"><small></small><strong></strong><p></p></div>';
  document.body.append(bannerBox);
  seal=bannerBox.querySelector('.qfSeal');
  head=bannerBox.querySelector('strong');
  body=bannerBox.querySelector('small');
  for(let i=0;i<MAX_BUBBLE;i++){
   const b=document.createElement('div');
   b.className='qfBubble';
   b.hidden=true;
   b.innerHTML='<i></i>';
   layer.append(b);
   bubbles.push(b)
  }
 }
 // The world is drawn through a scaled camera. Reuse the very same matrix so
 // a marker sits exactly over the classmate it belongs to.
 function screen(x,y,z){
  projected.set(x*METRE,y*HEIGHT_UNIT,z*METRE).project(viewInMetres);
  if(projected.z>1||projected.z< -1)return null;
  if(!rect)rect=canvas.getBoundingClientRect();
  return {x:rect.left+(projected.x*.5+.5)*rect.width,y:rect.top+(-projected.y*.5+.5)*rect.height,depth:projected.z}
 }
 function region(x,z){
  let best=null,score=1;
  for(const [name,rx,rz,radius] of REGIONS){
   const s=dist(x,z,rx,rz)/radius;
   if(s<score){score=s;best=name}
  }
  return best||'校园'
 }
 function subtitle(name){
  const spot=spots.find(s=>s.name===name);
  return spot?.note||''
 }
 // The classmate who asks for the story changes with every chapter step, so
 // the name is refreshed a little late rather than every single frame.
 function giver(){
  const now=performance.now();
  if(now-giverAt>700){
   giverAt=now;
   let name='';
   try{
    if(!chapterPath.finished())name=chapterPath.info().who||'';
    if(!name&&bestFriend.waiting())name='大哥'
   }catch{}
   giverCache=name
  }
  return giverCache
 }
 function companion(){
  try{return mealInvites.companion()?.name||''}catch{return ''}
 }
 // Who is worth a marker right now: the classmate who asks for the story, the
 // one who has an unsent word, and the friend walking to the canteen.
 function assign(list){
  const out=[];
  if(!list?.length)return out;
  const who=giver(),mate=companion();
  let quest=null,questD=99,ready=null,storyReady=null;
  // The story classmates are marked first. Their bubble is the one the player
  // should follow, so a passer-by never takes the spot.
  for(const w of list){
   if(w.distance>38)continue;
   if(!campusFriends.isFriend(w.name))continue;
   if(campusFriends.waiting(w.name)){out.push({w,kind:'love'});continue}
   if(!storyReady&&w.distance<24)storyReady=w
  }
  for(const w of list){
   if(w.distance>38)continue;
   if(who&&w.name===who){
    if(w.distance<questD){quest=w;questD=w.distance}
    continue
   }
   if(mate&&w.name===mate){out.push({w,kind:'love'});continue}
   if(campusFriends.isFriend(w.name))continue;
   if(!ready&&w.distance<24&&encounters.offer(w))ready=w
  }
  if(quest)out.unshift({w:quest,kind:'quest'});
  if(storyReady)out.push({w:storyReady,kind:'ready'});
  if(ready)out.push({w:ready,kind:'ready'});
  return out.slice(0,MAX_BUBBLE)
 }
 function frame(){
  ensure();
  const on=!air&&!menu&&!portraitPaused&&!document.hidden;
  const marks=on?assign(crowdShown):[];
  let used=0;
  for(const m of marks){
   const b=bubbles[used];
   if(!b)break;
   const p=screen(m.w.x,m.w.y+HEAD,m.w.z);
   if(!p||p.x< -40||p.x>innerWidth+40||p.y< -40||p.y>innerHeight+40){b.hidden=true;used++;continue}
   const s=clamp(34/max(p.depth,.05),.42,1.1);
   b.hidden=false;
   b.dataset.k=m.kind;
   b.querySelector('i').textContent=GLYPH[m.kind]||'!';
   b.style.left=p.x+'px';
   b.style.top=p.y+'px';
   b.style.transform='scale('+s.toFixed(3)+')';
   used++
  }
  for(let i=used;i<bubbles.length;i++)bubbles[i].hidden=true;
  waypoint(on);
  arrival(on)
 }
 function waypoint(on){
  const stop=typeof routeStop!=='undefined'?routeStop:null;
  const at=stop?.at;
  const hide=()=>{if(wayOn){wayBox.classList.remove('on');wayBox.hidden=true;wayOn=false}};
  if(!on||!at||!walkGuide.active()||dist(P.x,P.z,at[0],at[1])<=9){hide();return}
  const p=screen(at[0],3.4,at[1]);
  if(!p){hide();return}
  if(!wayOn){wayBox.hidden=false;wayBox.classList.add('on');wayOn=true}
  wayBox.style.left=p.x+'px';
  wayBox.style.top=p.y+'px';
  const s=clamp(30/max(p.depth,.05),.4,1);
  wayBox.style.transform='scale('+s.toFixed(3)+')'
 }
 function arrival(on){
  const now=performance.now();
  if(!on||menu){regionName='';return}
  const name=region(P.x,P.z);
  if(name===regionName)return;
  const first=!regionName;
  regionName=name;
  if(first||now-regionAt<1400)return;
  regionAt=now;
  // The first walk through a new corner of the campus is worth a small reward.
  let note=subtitle(name);
  if(name!=='校园'&&!seen.has(name)){
   seen.add(name);
   putItem('questAreas',[...seen]);
   progress.social+=2;
   save();
   note=(note?note+'　·　':'')+'首次到访　交友 +2'
  }
  place(name,note)
 }
 function place(name,note){
  ensure();
  placeBox.hidden=false;
  placeBox.querySelector('strong').textContent=name;
  placeBox.querySelector('em').textContent=note||'';
  placeBox.classList.add('on');
  clearTimeout(placeTimer);
  placeTimer=setTimeout(()=>placeBox.classList.remove('on'),2600)
 }
 function show(mark,label,title,detail){
  ensure();
  seal.textContent=mark;
  body.textContent=label;
  head.textContent=title;
  bannerBox.querySelector('p').textContent=detail||'';
  bannerBox.querySelector('p').hidden=!detail;
  bannerBox.classList.add('on');
  clearTimeout(bannerTimer);
  bannerTimer=setTimeout(()=>bannerBox.classList.remove('on'),3400)
 }
 // Several beats can land in the same second. Queue them so the last one is
 // still read instead of being overwritten mid-animation.
 function banner(mark,label,title,detail){
  queue.push([mark,label,title,detail]);
  if(queue.length>3)queue.splice(0,queue.length-3);
  if(queueTimer)return;
  const next=()=>{
   const item=queue.shift();
   if(!item){queueTimer=0;return}
   show(...item);
   queueTimer=setTimeout(()=>{queueTimer=0;next()},2500)
  };
  next()
 }
 function bannerNow(mark,label,title,detail){
  queue.length=0;
  clearTimeout(queueTimer);
  queueTimer=0;
  show(mark,label,title,detail)
 }
 addEventListener('resize',()=>{rect=null});
 addEventListener('orientationchange',()=>{rect=null});
 return {frame,banner,bannerNow,place,region:()=>region(P.x,P.z)};
})();
