// Enhance only the editor's draft. The existing validation, save and cancel
// paths still own all timetable changes.
function installCourses(){
 const rows=$('rows'),notice=$('notice');
 if(!rows||!notice||rows.dataset.courses)return;
 rows.dataset.courses='ready';
 const groups=[
  ['语数外与选考','语文 数学 英语 思想政治 政治 历史 地理 物理 化学 生物学 生物'],
  ['其他外语','日语 俄语 德语 法语 西班牙语'],
  ['艺术与体育','音乐 美术 艺术 艺术鉴赏 体育与健康 体育 篮球 足球 游泳 田径'],
  ['技术与实验','信息技术 通用技术 物理实验 化学实验 生物实验'],
  ['劳动与综合实践','劳动 综合实践活动 研究性学习 社会实践 志愿服务'],
  ['成长与校本','心理健康教育 校本课程 班会 社团活动 生涯规划'],
  ['学习安排','早读 自习 晚自习 阅读分享 写作训练 错题整理 试卷讲评 专题讲座 视频讲演课 月考 期中考 期末考 考试'],
  ['校园作息','大课间 晨练 早餐 午餐 晚餐 午休 就寝']
 ];
 const popular='语文 数学 英语 物理 化学 生物 政治 历史 地理 体育 自习'.split(' ');
 const toolbar=document.createElement('div');
 toolbar.id='courseTools';
 toolbar.innerHTML=`<style>
 #courseTools{display:flex;align-items:center;gap:6px;padding:8px 0 1px}
 #courseTools select{flex:0 0 114px;width:114px;color:#125f5d;background:#eef7f4;height:36px;padding:4px}
 #courseTools button,#rows .coursePick,#courseBox button{background:#e2f0ed;color:#165759;border-radius:8px;padding:6px 10px;font-weight:600;font-size:13px;white-space:nowrap;transition:none}
 #courseTools .allCourses,#courseBox button[aria-pressed=true]{background:#106f67;color:white}
 #courseTools .frequent{display:flex;overflow-x:auto;min-width:0;gap:5px;scrollbar-width:thin;touch-action:pan-x;overscroll-behavior-x:contain}
 #courseTools .frequent button{flex-shrink:0;min-height:35px;touch-action:pan-x}
 #rows .editRow>input:nth-child(3){grid-row:1;grid-column:3;padding-right:56px;min-height:40px}
 #rows .editRow.selectedCourse>input:nth-child(3){border-color:#208778;box-shadow:inset 0 0 0 1px #208778;background:#f4fffa}
 #rows .editRow>.coursePick{grid-row:1;grid-column:3;place-self:center end;position:relative;margin-right:4px;min-height:32px;padding:4px 7px}
 #courseBox{width:min(570px,94vw);max-height:88vh;max-height:88dvh;overflow:auto;overscroll-behavior:contain;border:0;border-radius:18px;padding:0 15px 15px;background:#f8fcfa;color:#183a48;box-shadow:0 18px 46px #00152e44}
 #courseBox::backdrop{background:#112e40a0}
 #courseBox header{position:sticky;top:0;background:#f8fcfa;padding:13px 0 10px;border-bottom:1px solid #d7e5e2}
 #courseBox label{font-size:13px;display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}
 #courseBox input{accent-color:#10766f;width:17px;height:17px;margin:0}
 #courseBox h4{margin:10px 0 6px;color:#306269;font-size:13px}
 #courseBox .courseGroup{display:flex;flex-wrap:wrap;gap:6px}
 #courseBox button{min-height:38px;font-size:14px;touch-action:pan-y}
 #courseBox button:hover,#courseTools button:hover,#rows .coursePick:hover{background:#116b63;color:white}
 @media(max-width:600px){
  #rows .editRow>input:nth-child(3),#rows .editRow>.coursePick{grid-row:2;grid-column:1/3}
  #courseTools select{width:92px;flex-basis:92px;font-size:13px}
  #courseTools .allCourses{padding:6px 8px;min-height:36px}
  #rows>.editRow{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 32px}
  #courseBox button{padding:6px 9px}
 }
 @media(max-height:450px){#courseTools{padding-top:4px}#courseBox header{padding:6px 0}}
 </style><select aria-label="要编辑的时段"></select><button class="allCourses" type="button">全部课程</button><div class="frequent" role="group" aria-label="常用课程"></div>`;
 notice.before(toolbar);
 const picker=document.createElement('dialog');
 picker.id='courseBox';picker.setAttribute('aria-labelledby','courseBoxTitle');
 picker.innerHTML='<header><div class="row between"><strong id="courseBoxTitle"></strong><button type="button">返回</button></div>'+
  '<label><input type="checkbox" checked>按课程推荐地点，稍后仍可修改</label></header>';
 rows.after(picker);
 const follow=picker.querySelector('input'),timeChoice=toolbar.querySelector('select');
 let selected=null;
 function rowName(row){
  const [from,,title]=row.children;
  return (from.value||'--:--')+' '+(title.value.trim()||'待填写')
 }
 function selectRow(row){
  if(row!==selected){selected?.classList.remove('selectedCourse');selected=row;row?.classList.add('selectedCourse')}
  if(row)timeChoice.selectedIndex=Array.prototype.indexOf.call(rows.children,row)
 }
 function reveal(){
  if(!selected)return;
  const area=$('content'),a=selected.getBoundingClientRect(),minY=notice.parentElement.getBoundingClientRect().bottom,maxY=area.getBoundingClientRect().bottom;
  if(a.top<minY)area.scrollTop+=a.top-minY-4;
  else if(a.bottom>maxY)area.scrollTop+=a.bottom-maxY+4
 }
 function destinationFor(name){
  const p=yearProfile();
  if(['午休','就寝'].includes(name))return [p.dorm,p.dormLevel,p.dormRoom];
  if(['早餐','午餐','晚餐'].includes(name))return [name==='晚餐'?'food2':'food',1,2];
  if(['体育','体育与健康','田径','大课间','晨练'].includes(name))return ['track'];
  const special={
   篮球:['court'],足球:['smalltrack'],游泳:['pool'],社团活动:['gym',1,2],
   物理实验:['lab',3,1],化学实验:['lab',2,2],生物实验:['c',2,3],
   信息技术:['lab',1,4],通用技术:['c',1,4],阅读分享:['lib',2,2],专题讲座:['lib',3,2],视频讲演课:['lib',3,2]
  };
  return special[name]||[p.school,p.level,p.room]
 }
 function apply(name){
  if(!selected||!rows.contains(selected))return;
  const [,,title,site,room]=selected.children;
  title.value=name;
  if(follow.checked){
   const [id,level=0,n=0]=destinationFor(name);
   if(byId[id]){
    site.value=id;updateRooms(site);
    const code=String(level*100+n);
    if([...room.options].some(opt=>opt.value===code))room.value=code
    selected.dataset.followHome=isHomeRoom(byId[id],level,n)?'1':'0'
   }
  }
  title.dispatchEvent(new Event('input',{bubbles:true}));
  title.dispatchEvent(new Event('change',{bubbles:true}));
  if(picker.open)picker.close();
  reveal()
 }
 function makeCourse(name){
  const b=document.createElement('button');
  b.type='button';b.textContent=name;b.onclick=()=>apply(name);return b
 }
 function open(){
  if(!selected)return;
  picker.querySelector('strong').textContent='选课 · '+rowName(selected);
  for(const b of picker.querySelectorAll('.courseGroup button'))
   b.setAttribute('aria-pressed',String(b.textContent===selected.children[2].value));
  picker.showModal();picker.scrollTop=0
 }
 for(const name of popular)toolbar.querySelector('.frequent').append(makeCourse(name));
 for(const [title,names] of groups){
  const h=document.createElement('h4'),part=document.createElement('div');
  h.textContent=title;part.className='courseGroup';
  part.append(...names.split(' ').map(makeCourse));picker.append(h,part)
 }
 const custom=document.createElement('button');
 custom.type='button';custom.textContent='自己输入课名';custom.style.marginTop='12px';
 custom.onclick=()=>{picker.close();const t=selected.children[2];t.focus();t.select();reveal()};
 picker.append(custom);
 picker.querySelector('header button').onclick=()=>picker.close();
 picker.onkeydown=e=>e.stopPropagation();
 picker.onclick=e=>{
  const r=picker.getBoundingClientRect();
  if(e.target===picker&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))picker.close()
 };
 toolbar.querySelector('.allCourses').onclick=open;
 timeChoice.onchange=()=>{selectRow(rows.children[timeChoice.selectedIndex]);reveal()};
 function sync(records=[]){
  const entries=[...rows.children],fresh=records.length===1&&records[0].addedNodes.length===1&&records[0].addedNodes[0];
  timeChoice.replaceChildren();
  for(const row of entries){
   timeChoice.add(new Option(rowName(row)));
   if(row.querySelector('.coursePick'))continue;
   const b=document.createElement('button');
   b.type='button';b.className='coursePick';b.textContent='选课';
   b.setAttribute('aria-label','选择课程');b.setAttribute('aria-haspopup','dialog');
   b.onclick=()=>{selectRow(row);open()};
   row.children[2].placeholder='输入课名';row.append(b)
  }
  for(const b of toolbar.querySelectorAll('select,button'))b.disabled=!entries.length;
  selectRow(entries.includes(fresh)?fresh:entries.includes(selected)?selected:entries[0]||null)
 }
 for(const key of ['pointerdown','focusin','input'])rows.addEventListener(key,e=>{
  const row=e.target.closest('.editRow');if(!row)return;
  selectRow(row);
  if(key==='input'&&timeChoice.selectedIndex>=0)timeChoice.options[timeChoice.selectedIndex].textContent=rowName(row)
 });
 sync();
 new MutationObserver(sync).observe(rows,{childList:true})
}

