// Visual-novel scenes use the actual campus as the backdrop. No audio capture.
const novel=(()=>{
 let scene=null;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function current(s){return scene===s&&menu==='novel'&&s.root.isConnected}
 function finish(s,action){
  if(!current(s)||s.busy)return;
  s.busy=true;
  cancelAnimationFrame(s.raf);
  scene=null;
  if(action)action();else closeMenu()
 }
 function reveal(s){
  if(!current(s))return;
  cancelAnimationFrame(s.raf);
  s.typing=false;
  s.copy.textContent=s.text;
  const choose=s.index===s.lines.length-1&&s.choices.length;
  s.options.hidden=!choose;
  s.next.hidden=!!choose;
  s.skip.hidden=s.index===s.lines.length-1;
  s.hint.textContent=choose?'选择你的回答':phoneInput?'轻触继续':'点击或按空格继续'
 }
 function line(s){
  if(!current(s))return;
  const [speaker,text,expression]=s.lines[s.index];
  const lead=speaker==='旁白'||speaker==='我'?s.actor:speaker;
  const mood=expression||s.mood;
  if(lead!==s.face||mood!==s.expression){
   s.art.innerHTML=schoolPortrait(lead,mood);
   s.face=lead;s.expression=mood
  }
  s.root.dataset.mood=mood;
  s.name.textContent=speaker==='我'?character.name||'我':speaker;
  s.counter.textContent=(s.index+1)+' / '+s.lines.length;
  s.options.hidden=true;s.next.hidden=false;s.typing=true;
  s.text=text;s.copy.textContent='';
  s.hint.textContent=phoneInput?'轻触显示全文':'点击或按空格显示全文';
  s.skip.hidden=s.index===s.lines.length-1;
  cancelAnimationFrame(s.raf);
  if(reduce.matches)return reveal(s);
  const letters=Array.from(text),since=performance.now();
  function type(t){
   if(!current(s))return;
   const n=Math.floor((t-since)/28)+1;
   if(n>=letters.length)return reveal(s);
   s.copy.textContent=letters.slice(0,n).join('');
   s.raf=requestAnimationFrame(type)
  }
  s.raf=requestAnimationFrame(type)
 }
 function advanceLine(s){
  if(!current(s))return;
  if(s.typing)return reveal(s);
  if(s.index+1<s.lines.length){s.index++;return line(s)}
  if(!s.choices.length)finish(s,s.nextAction)
 }
 function show({title,actor,lines,choices=[],next,back,mood='normal'}){
  // A travel action may have moved the player and opened dialogue between frames.
  modal('novel',title,'','<section class="vn" id="sceneTalk"><div class="vnGlare"></div><div class="vnArt" aria-hidden="true"></div>'+
   '<header><strong></strong><span></span><button id="vnSkip">跳到选择 »</button><button id="vnLeave">返回</button></header>'+
   '<div id="vnOptions" hidden></div><section class="vnBox"><b class="vnSpeaker"></b><p aria-live="off"></p>'+
   '<footer><small></small><i id="vnNext">▾</i></footer></section></section>',false);
  $('panel').classList.add('novelPanel');
  if(heroModel)heroModel.visible=false;
  move(0);people(0);lighting();drawCampus(cam);
  const root=$('sceneTalk'),options=$('vnOptions'),skip=$('vnSkip');
  const s=scene={root,actor,lines,choices,index:0,mood,options,skip,nextAction:next,back,
   name:root.querySelector('.vnSpeaker'),art:root.querySelector('.vnArt'),copy:root.querySelector('p'),
   next:$('vnNext'),hint:root.querySelector('small'),counter:root.querySelector('header span')};
  root.querySelector('strong').textContent=title;
  root.onclick=e=>{if(!e.target.closest('button,header,#vnOptions'))advanceLine(s)};
  $('vnLeave').onclick=()=>finish(s,back);
  skip.textContent=choices.length?'跳到选择 »':'快进 »';
  skip.onclick=()=>{s.index=lines.length-1;line(s);reveal(s)};
  choices.forEach(([text,action],i)=>{
   const b=document.createElement('button');
   b.type='button';b.innerHTML='<i>'+(i+1)+'</i><span>'+esc(text)+'</span>';
   b.onclick=()=>finish(s,action);
   options.append(b)
  });
  line(s)
 }
 // Only full, quoted lines are speech. Unquoted stage directions stay narration.
 function read(actor,scene){
  return scene.split('\n').filter(Boolean).map(line=>line.startsWith('“')&&line.endsWith('”')?
   [actor,line.slice(1,-1)]:['旁白',line])
 }
 addEventListener('keydown',e=>{
  const s=scene;
  if(!s||!current(s)||e.ctrlKey||e.altKey||e.metaKey)return;
  const pick=/^(Digit|Numpad)([1-9])$/.exec(e.code);
  if(!pick&&!['Escape','Enter','Space','ArrowRight'].includes(e.code))return;
  if(e.target.closest?.('#vnOptions button')&&['Space','Enter'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(e.code==='Escape')finish(s,s.back);
  else if(pick){if(!s.options.hidden)s.options.children[Number(pick[2])-1]?.click()}
  else advanceLine(s)
 },true);
 return {show,read}
})();
