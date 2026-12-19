// The diary keeps the open-ended story independent of the editable day plan.
const missionDesk=(()=>{
 const skin=`<style>
 #panel.missionOpen{width:min(920px,100%);background:#f7f7ef;border-color:#fbfff8}
 #panel.missionOpen .top{padding:15px 22px;background:#fffef9;border-color:#dfe5db}
 #panel.missionOpen .top>div{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap}
 #panel.missionOpen #title{color:#174c4a;line-height:1.3}
 #panel.missionOpen #sub{margin:0;line-height:1.5;color:#4c6b68;font-size:14px}
 #panel.missionOpen #content{padding:18px 22px;color:#183f44;line-height:1.44;scrollbar-color:#b7cec5 transparent;scrollbar-width:thin}
 #missionBoard{--mint:#116d60;--ink:#1b484d;--ivory:#fffdf5;--pale:#f3f8ee;--dim:#53726d;--line:#d6e1d9}
 #missionBoard :is(h3,p){margin:0}
 #missionBoard button:focus-visible{outline:3px solid #edab50;outline-offset:-3px}
 #missionBoard button{line-height:1.38}
 #missionBoard small{font-size:12px}
 #missionBoard .mbGrid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px}
 #missionBoard .mbLead{min-width:0;display:flex;flex-direction:column;gap:12px}
 #mbCard{position:relative;isolation:isolate;flex:1 0 auto;overflow:hidden;border-radius:18px;background:#124f53;color:white;display:flex;flex-direction:column;justify-content:space-between;padding:23px;gap:15px;min-height:270px}
 #mbCard .mbSky{position:absolute;width:100%;height:100%;inset:0;z-index:-1;fill:none;stroke:none;pointer-events:none}
 #mbCard .mbLabel{display:flex;align-items:center;gap:7px;font-size:13px;letter-spacing:.07em;font-weight:650;color:#ffdc96}
 #mbCard .mbLabel:before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 0 3px #ffdc9625;margin:0 3px}
 #mbCard h3{font-weight:800;font-size:27px;letter-spacing:.02em;line-height:1.25;color:#fffdf2;max-width:80%;overflow-wrap:anywhere;text-wrap:balance}
 #mbCard .mbMeta{display:grid;gap:6px;font-variant-numeric:tabular-nums}
 #mbCard .mbMeta span{display:flex;align-items:center;gap:6px;color:#e4f7e9;font-weight:550;font-size:14px}
 #mbCard .mbMeta svg{flex-shrink:0;color:#bce2d4}
 #mbCard p{color:#fffdf4;line-height:1.55;max-width:78%;font-size:15px;text-wrap:pretty;text-shadow:0 1px 4px #18363588}
 #mbCard .mbActions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 #mbCard .mbActions button{font-size:14px;padding:10px 15px;border-radius:10px;font-weight:700;background:#f7fffbeb;color:#15514c}
 #mbCard .mbActions button:first-child{background:#ffd281;color:#40341d}
 #mbCard .mbActions button:hover{background:#fff}
 #mbCard .mbActions button:first-child:hover{background:#ffe6ad}
 #missionBoard .mbPlan{background:#fffffc;border-radius:18px;display:flex;min-width:0;flex-direction:column;border:1px solid var(--line);padding:17px 15px 12px;gap:11px}
 #missionBoard .mbPlanHead{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:0 3px}
 #missionBoard .mbPlanHead h3{font-size:17px;color:var(--ink)}
 #missionBoard .mbPlanHead strong{font-size:13px;color:var(--mint)}
 #missionBoard .mbProgress{height:6px;display:flex;gap:3px}
 #missionBoard .mbProgress i{flex:1;display:block;background:#dfeae4;border-radius:3px}
 #missionBoard .mbProgress i.mbTick{background:#19806d}
 #missionBoard .mbProgress i.mbHere{background:#e9ac56}
 #mbSteps{display:flex;flex-direction:column;justify-content:flex-start;gap:3px;flex:1 1 0;min-height:245px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#b7cec5 transparent}
 #mbSteps button{display:grid;align-items:center;text-align:left;grid-template-columns:24px 46px minmax(0,1fr) auto;gap:8px;flex:1 0 auto;min-height:38px;max-height:50px;padding:5px 8px;border-radius:9px;background:transparent;color:var(--ink)}
 #mbSteps button:hover{background:#f2f7f3}
 #mbSteps button[aria-pressed=true]{background:#e1f0e7;color:#0c5e4e}
 #mbSteps .mbDot{display:grid;place-items:center;border-radius:50%;width:24px;height:24px;font-weight:700;font-size:12px;background:#eaf1ec;color:#506b67}
 #mbSteps .mbCurrent .mbDot{background:#efbc6b;color:#493315}
 #mbSteps .mbCompleted .mbDot{background:#147568;color:white}
 #mbSteps .mbTime{font-variant-numeric:tabular-nums;font-weight:650;font-size:13px;color:#53716f}
 #mbSteps b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #mbSteps small{font-weight:700;color:#117061}
 #mbSteps .mbArrow{font-size:17px;color:#72928d}
 #mbSteps button.mbCompleted:not([aria-pressed=true]) b{color:#53716f;font-weight:500}
 #missionBoard .mbStamp{display:flex;align-items:center;gap:9px;border-top:1px solid var(--line);padding:11px 4px 0;color:#765137}
 #missionBoard .mbStamp svg{transform:rotate(-14deg);flex:none;width:29px;color:#c56941}
 #missionBoard .mbStamp b{font-size:13px}
 #missionBoard .mbStamp small{display:block;color:#806149}
 #missionBoard #youthLink{margin:0!important;padding:13px 17px!important;border:1px solid #efd6ac;background:#fff0d2!important;color:#694724!important;border-radius:15px!important}
 #missionBoard #youthLink:hover{background:#ffe9bd!important}
 #missionBoard #youthLink small,#missionBoard #youthLink>b{color:#8c511c!important}
 #missionBoard #youthLink>b{white-space:nowrap}
 #missionBoard #youthLink>span{flex:1;min-width:0}
 #missionBoard .mbPerson{display:grid;grid-template-columns:1fr 1.15fr;gap:13px;margin-top:14px}
 #missionBoard :is(.pupilCard,.classLink){margin:0;min-width:0}
 #missionBoard .pupilCard{overflow-wrap:anywhere}
 #missionBoard .mbSunset{border-radius:11px;padding:12px 16px;margin-top:9px;color:#683c44;background:linear-gradient(115deg,#fff0d8,#ffdcd8 64%,#e3d8ed)}
 @media(max-width:760px),(max-height:520px){
  #overlay:has(#missionBoard){padding:max(5px,env(safe-area-inset-top)) max(9px,env(safe-area-inset-right)) max(5px,env(safe-area-inset-bottom)) max(9px,env(safe-area-inset-left))}
  #panel.missionOpen{max-height:100%;border-radius:15px}
  #panel.missionOpen .top{padding:4px 13px}
  #panel.missionOpen .top>div{gap:5px 13px}
  #panel.missionOpen #title{font-size:18px}
  #panel.missionOpen #sub{font-size:12px}
  #panel.missionOpen #content{padding:9px 12px 12px}
  #missionBoard .mbGrid{gap:9px}
  #missionBoard .mbLead{gap:7px}
  #mbCard{padding:14px;gap:8px;min-height:196px;border-radius:13px}
  #mbCard .mbLabel{font-size:12px}
  #mbCard h3{font-size:21px}
  #mbCard .mbMeta{gap:3px}
  #mbCard .mbMeta span{font-size:12px}
  #mbCard p{font-size:13px;max-width:87%;line-height:1.4}
  #mbCard .mbActions{gap:6px}
  #mbCard .mbActions button{padding:9px 10px;font-size:13px;border-radius:8px}
  #missionBoard .mbPlan{padding:9px 9px 7px;gap:6px;border-radius:13px}
  #missionBoard .mbPlanHead h3{font-size:15px}
  #missionBoard .mbProgress{height:4px}
  #mbSteps{min-height:196px;gap:2px}
  #mbSteps button{grid-template-columns:20px 40px minmax(0,1fr) auto;gap:5px;min-height:31px;font-size:13px;padding:3px 5px}
  #mbSteps .mbDot{width:20px;height:20px;font-size:11px}
  #mbSteps .mbTime,#mbSteps small{font-size:12px}
  #missionBoard .mbStamp{gap:6px;padding:6px 2px 0}
  #missionBoard .mbStamp svg{width:23px}
  #missionBoard .mbStamp b{font-size:12px}
  #missionBoard #youthLink{padding:8px 11px!important;border-radius:11px!important;font-size:13px;gap:7px!important}
  #missionBoard .mbPerson{margin-top:9px;gap:7px}
  #missionBoard .classLink button,#missionBoard .pupilCard{padding:8px;font-size:13px}
 }
 @media(max-height:366px){
  #mbSteps{min-height:184px}
  #mbSteps button{min-height:29px;padding-block:2px}
 }
 @media(max-width:605px){
  #missionBoard .mbPerson{grid-template-columns:minmax(0,1fr)}
  #mbCard .mbActions button{padding-inline:8px;font-size:12px}
 }
 @media(max-width:520px){
  #missionBoard .mbGrid{grid-template-columns:minmax(0,1fr)}
  #mbSteps{min-height:208px}
 }
 </style>`;

 // A tiny illustration of the east arch changes with the selected stop.
 function arch(t){
  const night=t>=1110||t<345,late=t>=960;
  const tint=night?['#173658','#715e8c','#fcc36d','#30496b']:late?['#7886b4','#feb67c','#ffe6ad','#ac6955']:['#58abc0','#ffe495','#fff4bb','#dc8c65'];
  return `<svg aria-hidden="true" class="mbSky" viewBox="0 0 440 284" preserveAspectRatio="none">
   <defs>
    <linearGradient id="mbAir" x2="0" y2="1"><stop stop-color="${tint[0]}"/><stop offset=".7" stop-color="${tint[1]}"/></linearGradient>
    <linearGradient id="mbShade"><stop stop-color="#103f4a"/><stop offset=".44" stop-color="#124c52"/><stop offset=".76" stop-color="#134b4c" stop-opacity=".69"/><stop offset=".96" stop-color="#164b4c" stop-opacity=".02"/></linearGradient>
    <pattern id="mbWindows" width="18" height="21" patternUnits="userSpaceOnUse">
     <rect width="18" height="21" fill="${tint[3]}"/><rect width="13" height="12" y="5" fill="${night?'#ffd980':'#426776'}"/>
     <path d="M6.5 5v12M0 8h13M0 1h18" fill="none" stroke="#ffe4c4" stroke-width="1"/>
    </pattern>
   </defs>
   <path fill="url(#mbAir)" d="M0 0h440v284H0z"/>
   <circle cx="374" cy="53" r="24" fill="${tint[2]}"/>
   ${night?'<circle cx="363" cy="48" r="21" fill="#344366"/>':''}
   <path d="M341 66h65m-136 14h61m60-54h27m-42 43h52" stroke="#fff4d4" stroke-opacity=".8" stroke-width="2"/>
   <path d="M278 42q6-3 10 2q4-7 11-6m4-11q5-3 9 1q4-6 9-6" stroke="#204550" stroke-width="2"/>
   <path d="M0 131L301 105L338 118L395 84L440 110V281H0Z" fill="#2e7776"/>
   <path d="M253 134h111v67H253zM403 87h42v112h-42z" fill="url(#mbWindows)"/>
   <path d="M251 134h115m35-47h48m-45-1V65h36" stroke="#f9d5ab" stroke-width="5"/>
   <path fill="#205c51" d="M226 235V140q29-32 52-5q24-55 52-11q29-33 45 15q24-28 43-3q19-31 32-8v96Z"/>
   <path fill="#6e9472" d="M240 186h200v98H240z"/><path fill="#e3ac77" d="M338 187h47l78 98H227Z"/>
   <path stroke="#fff5da" stroke-width="10" d="M292 190Q360 53 430 190M251 136h79m63 0h52"/>
   <path stroke="#fff5da" stroke-width="4" d="M308 165l-10-2m118 2l10-2m-132 22 28-49m80 0 28 48"/>
   <path stroke="#fcf2d9" stroke-width="1.3" d="M276 251l39-30m99 3 26 22"/>
   <path d="M438 224q-3-84-12-128m10 46-20-36" stroke="#244e4d" stroke-width="5"/>
   <path fill="#245955" d="M433 139q-43 2-36-33q-25-22 4-38q9-24 30-12q1-28 27-28v98Z"/>
   <path fill="#478365" d="M437 91q-19-14-23 0q-32 0-9-16q1-23 23-16q3-23 26-11v38Z"/>
   <path fill="#164e4d" d="M407 284q-16-22 4-25q-9-23 17-18q-2-19 24-22v65Z"/>
   <path fill="url(#mbShade)" d="M0 0h440v284H0z"/>
  </svg>`
 }
 const stamp=`<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><circle cx="20" cy="20" r="15" stroke-dasharray="1 3"/><path d="m20 10 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#f9dbb1"/></svg>`;
 const clock=`<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>`;
 const where=q=>q.type==='drone'?'校园上空':q.type==='sport'&&!edited?'任选运动':byId[q.place].name+(q.level&&q.room?' · '+q.level+'0'+q.room:'');
 const hint=q=>{
  if(q.type==='drone')return '起飞无人机，飞到取景点上方，按 C 键拍下一张照片。';
  if(q.type==='visit'&&q.place==='swan')return '看天鹅喷泉，或在南岸喂鸭子。';
  if(q.type==='lesson'&&q.item){
   if(['月考','期中考','期末考'].some(s=>q.item.name.includes(s)))return '到考场答题并交卷。';
   if(q.place==='lib'&&q.level===3)return '在三楼报告厅听一场讲座。';
   if(q.place==='lib'&&q.level===2&&q.room===1)return '到 201 看学生美术作品展。';
   if(q.item.name==='早读')return '坐到课桌前，完成一道早读练习。';
  }
  if(q.type==='sport'&&edited)return ({pool:'完成一趟 25 米自由泳。',court:'投完五个球，进几个都算。',gym:'投完五个球，进几个都算。',track:'跑完 100 米，记下自己的成绩。',smalltrack:'跑完 100 米，记下自己的成绩。'})[q.place]||q.prompt;
  return q.prompt
 };
 const describe=(q,active)=>{
  const {item}=q;
  if(!item)return '时间自由';
  const duration=fmt(item.a)+' – '+(item.b===1440?'24:00':fmt(item.b));
  if(!active)return duration;
  return duration+'　'+(time<item.a?Math.ceil(item.a-time)+' 分钟后开始':time>=item.b?'可回到该时段':'进行中')
 };
 function card(seq,n,i){
  const q=seq[i],active=i===n;
  if(!q){
   const count=Object.entries(logBook).filter(([key,v])=>key.split('.').length-2===v).length;
   return arch(1060)+'<div class="mbLabel">今日已完成</div><h3>这一天，写进了校园日记</h3><p>已收集 '+count+' 枚日记印章。下个上学日，换个地方看晚霞吧。</p><div class="mbActions">'+btn('下一上学日','bedtime.open()','go')+'</div>'
  }
  const area=byId[q.place],label=active?'当前任务':i<n?'已完成':'预览';
  const extra=q.item&&q.item.name!==q.title?' · '+esc(q.item.name):'';
  const status='<div class="mbLabel">'+label+' · 第 '+(i+1)+' 站'+extra+'</div>';
  const meta='<div class="mbMeta"><span>'+clock+describe(q,active)+'</span><span>'+icon('pin',16)+esc(where(q))+'</span></div>';
  const actions=active?(q.type==='drone'?btn('起飞无人机','droneFly.takeoff()','go'):btn('追踪今日任务','questGo()','go'))+(q.type==='sport'&&!edited?btn('选择运动','exercise()'):''):'<button class="go" id="mbBack">'+(n===seq.length?'查看今日成果':'回到当前任务')+'</button>';
  return arch(q.item?.a??(q.type==='visit'?1080:time))+status+'<h3>'+esc(q.title)+'</h3>'+meta+'<p>'+esc(hint(q))+'</p>'+
   '<div class="mbActions">'+actions+(active&&q.place==='swan'&&q.type==='visit'?btn('喂鸭子','questFeed()'):'')+btn('查看地图',"mapMenu('"+area.id+"')")+(active&&q.type==='arrive'?btn('确认打卡','confirmVisit()'):'')+'</div>'
 }
 function agenda(seq,n){
  const complete=n===seq.length;
  const dot='<svg viewBox="0 0 24 24" width="15" height="15"><path d="m5 12 5 5L20 7" stroke-width="3"/></svg>';
  const steps=seq.map((q,i)=>{
   const done=i<n,active=i===n,when=q.item?fmt(q.item.a):'自由';
   return `<button type="button" data-stop="${i}" aria-pressed="${active}" class="${done?'mbCompleted':active?'mbCurrent':''}" aria-label="${esc([done?'已完成':active?'当前任务':'预览',when,q.title,where(q)].join(' · '))}">
   <span class="mbDot">${done?dot:i+1}</span><span class="mbTime">${when}</span><b>${esc(q.title)}</b>${active?'<small>当前</small>':'<span class="mbArrow">›</span>'}</button>`
  }).join('');
  return `<aside class="mbPlan"><div class="mbPlanHead"><h3>今日安排</h3><strong>已完成 ${n} / ${seq.length}</strong></div>
   <div class="mbProgress" aria-hidden="true">${seq.map((_,i)=>'<i class="'+(i<n?'mbTick':i===n?'mbHere':'')+'"></i>').join('')}</div>
   <div id="mbSteps" aria-label="按顺序完成，点选查看各站详情">${steps}</div>
   <div class="mbStamp">${stamp}<div><b>${complete?'今日已获得':'按顺序完成全部任务'}</b><small>日记印章 ×1　交友 +2　活力 +2</small></div></div></aside>`
 }
 const glyphs={
  heart:'<path d="M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13Z"/>',
  bowl:'<path d="M2 11h20q-2 9-10 9T2 11M8 21h8M7 8q3-1 1-5M13 8l5-6m-2 6 6-4"/>',
  star:'<path d="m12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z"/>',
  team:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 5 0 0 1 14 0v2m0-18a4 4 0 0 1 0 8m2 4q4 0 4 6"/>',
  ball:'<circle cx="12" cy="12" r="10"/><path d="M5 5l14 14M19 5 5 19M2 11q11 0 11 11M11 2q0 11 11 11"/>',
  lens:'<path d="M3 6h5l1-3h6l1 3h5v14H3Z"/><circle cx="12" cy="13" r="4"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  chat:'<path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4v-4a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2ZM7 8h10M7 13h7"/>'
 };
 function drawIcon(k,size=21){
  return glyphs[k]?'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg>':icon(k,size)
 }
 function tile(k,title,desc,action,alert=false){
  return btn('<i>'+drawIcon(k)+'</i><span><b>'+esc(title)+(alert?'<em>新</em>':'')+'</b><small>'+esc(desc)+'</small></span><strong>›</strong>',action,'diaryEntry '+k)
 }
 function messages(){
  const a=mealInvites.summary(),b=heartStory.summary();
  return tile('bowl',a.title,a.detail,'mealInvites.open()',a.alert)+tile('heart',b.title,b.detail,'heartStory.open()',b.alert)
 }
 function mainPage(){
  const q=chapterPath.info(),done=chapterPath.finished(),spot=campusAgenda.current();
  const place=walkGuide.storyTarget(),meal=mealInvites.summary(),heart=heartStory.summary(),exam=term.preview();
  const {seq,n}=chapter(),dayTask=seq[n];
  const current=walkGuide.active()?walkGuide.group():'';
  const tracking=current==='校庆主线';
  const marks=chapterPath.places.map((title,i)=>'<span class="'+(chapterPath.has(i)?'filled':i===q.i?'nextTake':'')+'">'+(chapterPath.has(i)?'✓ ': '')+title+'</span>').join('');
  const entries=[
   ['校庆主线','star',q.title,place?.title||'校园广播站',q.line,walkGuide.objective()||'重听班级节目',
    walkGuide.actions(q)+(done?btn('接着去备考','term.home()'):q.i===0&&!tracking?btn('追踪主线','walkGuide.follow()'):''),
    done?'已播出':tracking?'追踪中':'第 '+(q.i+1)+' 幕'],
   ['今日任务','cal',dayTask?.title||'今日已完成',dayTask?where(dayTask):'校园日记',dayTask?hint(dayTask):'今天的行程都完成了，去看看同学们在忙什么吧。',
    dayTask?describe(dayTask,true):'查看今日成果',(dayTask?btn(dayTask.type==='drone'?'起飞无人机':'追踪今日任务',dayTask.type==='drone'?'droneFly.takeoff()':'questGo()','go'):'')+btn('今日行程',"journal('day')"),n+' / '+seq.length],
   ['同学邀约','bowl',meal.title,'饭堂',meal.detail,'和同学约一顿饭',btn('查看饭约','mealInvites.open()','go'),meal.alert?'新消息':''],
   ['心情故事','heart',heart.title,'同学手帐',heart.detail,'查看你们的故事',btn('查看故事','heartStory.open()','go'),heart.alert?'新消息':''],
   ['学期目标','book',exam.title,'我的班级',exam.detail,'查看考试安排与复习进度',btn('进入备考','term.home()','go'),exam.urgent?'临近考试':''],
   ['校园活动','ball',spot.title,spot.period,'课余时间，去参加一场活动，收集属于你的校园回忆。','挑选一项活动',btn('查看活动',"journal('fair')",'go'),'']
  ];
  // Keep the tracked errand in focus even if it came from outside the journal.
  let selected=0;
  if(current){
   const here=walkGuide.reached(routeStop);
   const instruction=here?'已到达':walkGuide.guidance()?.text;
   if(current==='今日安排')selected=1;
   else if(!tracking){
    selected=entries.length;
    entries.push([current,'pin',routeStop.title,routeStop.site.name,
     here?'已经到达目的地，可以直接互动。':phoneInput?'轻点顶部的方向箭头对准路线，再沿金线走。':'按 G 对准路线，沿金线走。到达时按 E 互动。',
     routeStop.pin?'到达地图标记':routeStop.label,'',''])
   }
   const row=entries[selected];
   row[7]=here?'已到达':'追踪中';
   if(instruction)row[3]+='　·　'+instruction;
   if(!tracking){
    row[6]=btn(here?esc(routeStop.label):'继续步行',here?'walkGuide.use()':'closeMenu()','go')+
     (selected===1?btn('今日行程',"journal('day')"):btn('查看地图','mapMenu()'))+btn('取消追踪','walkGuide.pause()')
   }
  }
  function detail(i){
   const [group,k,title,where,line,goal,actions]=entries[i];
   return '<div class="folioSky">'+arch(i===0&&q.i>=5?1190:time)+'<small>'+drawIcon(k,16)+group+'　／　'+(i===0?'放学以后':'校园日记')+'</small><h3>'+esc(title)+'</h3><div>'+icon('pin',16)+esc(where)+'</div></div>'+
    '<div class="folioBody"><div class="folioGoal"><i></i>'+esc(goal)+'</div><p>'+(i===0?'<b>'+esc(q.who)+'</b>　':'')+esc(line)+'</p>'+
    (i===0?'<button class="takes" onclick="chapterPath.scrapbook()"><strong>采声记录　'+q.count+' / 6</strong><small>查看回忆 ›</small><div>'+marks+'</div></button>':'')+'</div>'+
    '<div class="mbActions">'+actions+'</div>'
  }
  const order=entries.map((_,i)=>i);
  if(selected===6)order.unshift(order.pop());
  const rows=order.map(i=>{const [group,k,title,,,,,state]=entries[i];return '<button data-quest="'+i+'" aria-pressed="'+(i===selected)+'"><i>'+drawIcon(k,19)+'</i><span><small>'+group+'</small><b>'+esc(title)+'</b></span><em>'+state+'</em></button>'}).join('');
  const html='<div class="folio"><div class="questList" aria-label="任务列表">'+rows+'</div><article id="mbCard" aria-live="polite">'+detail(selected)+'</article></div>';
  return {html,detail,selected}
 }
 function friends(){
  const invite=currentInvite();
  return '<div class="deskTiles">'+tile('book','小满 · '+comicClub.title(),comicClub.where(),'comicClub.open()',!!comicClub.notice())+
   tile('team','好兄弟 · 大哥',bestFriend.location(),'bestFriend.find()')+
   tile('moon','宿舍日常','拼外卖 · 洗衣 · 唱歌 · 夜谈','dormLife.open()')+
   tile('bowl','选饭搭子','和兄弟或闺蜜并肩去吃饭','mealInvites.choose()')+
   (bestFriend.waiting()?tile('ball','大哥的约球','西区篮球场 · 完成五球投篮',"walkGuide.brother('hoops')"):'')+messages()+
   tile('team',invite?invite.name+' · '+invite.title:'同学的邀请','约球、自习、散步和午休','invitations()')+
   tile('chat','围栏边的外卖','去见室友，听听他的计划','openTakeout()')+
   tile('chat','找人聊聊','聊近况，听同学讲课间趣事','friendBoard.contacts()')+
   (lessonStatus().rest?tile('cal',lessonStatus().title,lessonStatus().detail,'term.recess()'):'')+
   '</div><div class="afterTiles">'+encounters.link()+youth.link()+'</div>'
 }
 function activities(){
  const stamps=schoolFair.stamps(),count=stamps.filter(Boolean).length;
  return campusAgenda.card()+'<div class="deskTop"><b>活动护照　'+count+' / 4</b><span>选择活动，沿地面金线到场</span></div><div class="deskTiles">'+
   [['star','校庆日','点亮舞台','舞台之光'],['ball','运动会','短跑 · 投篮 · 游泳','全能接力'],['heart','爱心义卖','挑一件手作','爱心摊主'],['lens','动漫社','换装与合影','定格青春']].map(([k,title,desc,badge],i)=>
    tile(k,title,stamps[i]?'✓ '+badge:desc,'schoolFair.enter('+i+')')).join('')+
   tile('pin','天鹅池喂鸭','瞄准水面，投喂五只小鸭','duckPond.start()')+tile('lens','校园摄影',albumProgress(),'openAlbum()')+
   tile('map','无人机航拍',droneSummary(),'droneFly.takeoff()')+
   '</div><div class="castChoice">'+btn('自由运动','exercise()')+btn('知识翻牌','term.pairs()')+(festival.link()||btn('校庆谢幕后看烟花',"journal('story')"))+'</div>'
 }
 function tools(){
  const list=[
   ['map','校园地图','标记地点 · 航拍','mapMenu()'],['cal','我的课表','查看课表 · 切换年级','scheduleMenu()'],
   ['gear','游戏设置','倍速 · 操控 · 声音','settings()'],['book','自由排课','编辑科目和上课时间','editMenu(day)'],
   ['sun','调整时间','选择日期和时段','clockMenu()'],['team','我的班级','班名 · 座位 · 教室','homeroom.open()'],
   ['pin','当前位置',manual?manual.name:now().name,'taskMenu()'],['moon','回宿舍','睡到第二天','bedtime.open()'],
   ['book',homeworkTitle(),'交作业和订正','homeworkMenu()'],['star','高考倒计时','调整日期 · 查看大屏','seniorBoard.config()'],
   ['bowl','食堂点餐','吃饭 · 校园卡充值',"walkGuide.to('food',1,2,'','刷卡用餐',meal)"],['heart','角色与老师','昵称 · 外观 · 视角','characterMenu()']
  ];
  return campusSave.card()+'<div class="deskTiles toolGrid">'+list.map(a=>tile(...a)).join('')+'</div><div class="castChoice">'+btn('回教室听课','homeroom.enter(true)')+btn('下一时段','nextSlot()')+'</div>'
 }
 function open(tab='story'){
  walkGuide.update();
  campusSave.write();
  const {seq,n}=chapter(),sub=formName(yearProfile(),true)+'　·　'+daynames[day]+' '+fmt(time)+'　·　'+(edited?'自定课表':'示例课表');
  const tabs=[['story','任务','star'],['day','今日','cal'],['friends','同学','team'],['fair','活动','ball'],['tools','全部','grid']];
  const nav=tabs.map(([id,name,k])=>'<button data-desk="'+id+'" aria-pressed="'+(id===tab)+'">'+drawIcon(k,17)+name+'</button>').join('');
  const sunset=getItem('goldenHour',false)?'<div class="mbSunset"><b>收藏 · 那天的晚霞</b><p>放学时抬头，天空正好变成了橘子汽水的颜色。</p></div>':'';
  const today=()=>'<div class="mbGrid"><div class="mbLead"><article aria-live="polite" id="mbCard"></article><div class="castChoice">'+btn('周课表','scheduleMenu()')+btn('自由排课','editMenu(day)')+btn('调整时间','clockMenu()')+'</div></div>'+agenda(seq,n)+'</div><div class="mbPerson">'+idCard()+classLink()+'</div>'+sunset;
  const story=tab==='story'?mainPage():null;
  const body=story?story.html:({day:today,friends,tools,fair:activities})[tab]();
  modal('journal',story?'任务手帐':'校园手帐',sub,skin+'<div id="missionBoard"><nav class="deskTabs">'+nav+'</nav>'+body+'</div>',false);
  $('panel').classList.add('missionOpen');
  for(const b of document.querySelectorAll('[data-desk]'))b.onclick=()=>open(b.dataset.desk);
  if(story){
   $('panel').classList.add('folioOpen');
   const rows=[...$('missionBoard').querySelectorAll('[data-quest]')];
   const list=rows[0].parentElement,active=rows.find(r=>+r.dataset.quest===story.selected);
   list.scrollTop=active.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom;
   list.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    const i=rows.indexOf(document.activeElement);
    const next=e.key==='Home'?0:e.key==='End'?rows.length-1:clamp(i+(e.key==='ArrowUp'?-1:1),0,rows.length-1);
    rows[next].focus();rows[next].click()
   };
   for(const row of rows)row.onclick=()=>{
    rows.forEach(r=>r.setAttribute('aria-pressed',String(r===row)));
    $('mbCard').innerHTML=story.detail(+row.dataset.quest)
   }
  }
  if(tab!=='day')return;
  const list=$('mbSteps'),steps=[...list.children];
  function display(i){
   $('mbCard').innerHTML=card(seq,n,i);
   if($('mbBack'))$('mbBack').onclick=()=>display(n);
   steps.forEach((button,k)=>button.setAttribute('aria-pressed',String(i===k)));
   const row=steps[Math.min(i,steps.length-1)];
   if(!row)return;
   const dy=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(dy<0||dy+row.offsetHeight>list.clientHeight)list.scrollTop+=dy-(list.clientHeight-row.offsetHeight)/2
  }
  steps.forEach((button,i)=>button.onclick=()=>display(i));
  display(n)
 }
 $('journalBtn').onclick=()=>open();
 const activityPanel=taskMenu;
 taskMenu=function taskMenu(){
  activityPanel();
  if(menu==='task')$('content').insertAdjacentHTML('beforeend',btn('查看今日任务',"journal('day')"))
 };
 return {open}
})();
function journal(tab){missionDesk.open(tab)}

