// One notebook per school year. Only a completed lesson creates an assignment.
const hwBook=(()=>{
 const books=getItem('homework-v1',{})||{};
 const book=()=>books[schoolYear]??={tasks:[],seen:[],serial:0,talks:[],recent:[],count:0};
 function persist(){
  if(!putItem('homework-v1',books))toast('浏览器存储空间不足，作业暂存到关闭页面前。')
 }
 const exercises=[
  [/语文|阅读|写作/,'摘抄一段喜欢的文字，圈出两个动词，各写一句赏析。'],
  [/数学/,'合上笔记重做课堂例题，把最容易漏掉的条件框出来。'],
  [/英语|日语|德语|法语|俄语|西班牙语/,'选三个新词，写一段发生在校门口的简短对话。'],
  [/物理/,'重新画出例题的示意图，标好物理量和单位，再列式。'],
  [/化学/,'整理一张实验记录卡，把操作、现象和结论分三栏写。'],
  [/生物/,'画一张本节概念图，用箭头标出各个过程的联系。'],
  [/历史/,'把今天讲的事件标到时间轴上，旁边补一句影响。'],
  [/地理/,'画一张简图，标清方向和图例，再写两句成因分析。'],
  [/政治/,'选一条校园新闻，用课堂概念写一段简评。'],
  [/技术/,'用流程图说明一个你想改进的校园小设计。'],
  [/音乐|美术|艺术/,'给校园艺术节设计一张节目卡，写一句推荐语。'],
  [/实验|劳动|实践/,'整理今天的操作顺序，标记一个可以改进的环节。']
 ];
 function taskText(name){
  return exercises.find(([r])=>r.test(name))?.[1]||'整理这一课的三个要点，写下一个还没想通的问题。'
 }
 function add(b,name,text,correction=false){
  b.tasks.push({id:++b.serial,name,text,day:daynames[day],late:false,correction})
 }
 function complete(b,list){
  if(!list.length)return;
  const chosen=new Set(list);
  b.tasks=b.tasks.filter(t=>!chosen.has(t));
  b.count+=list.length;
  b.recent=[...list.map(t=>(t.late?'补交':'提交')+' · '+t.name),...b.recent].slice(0,4);
  progress.study+=list.filter(t=>!t.correction).length;
  persist();save()
 }
 function lesson(eventName,subject,evening){
  if(eventName!=='lesson')return '';
  const b=book(),slot=now(),name=String(subject||slot.name).trim();
  if(evening||/晚.*(?:自习|修)|夜.*(?:自习|修)/.test(name)||slot.a>=1080&&/自习|自修/.test(name)){
   const due=b.tasks.filter(t=>!t.late);
   complete(b,due);
   return [due.length?'已交 '+due.length+' 份作业':'',b.tasks.length?'还有 '+b.tasks.length+' 份待补交':''].filter(Boolean).join('，')
  }
  if(!name||/自习|自修|早读|晨读|班会|考试|月考|期中考|期末考|课间|午休|就寝|自由活动|早餐|午餐|晚餐/.test(name))return '';
  const key=day+'/'+slot.a+'/'+name;
  if(b.seen.includes(key))return '';
  b.seen.push(key);add(b,name,taskText(name));persist();
  return name+'作业已记下'
 }
 function missed(b,tasks){
  if(!tasks.length)return '';
  for(const t of tasks)t.late=true;
  let a=b.talks.find(t=>t.kind==='late');
  if(!a){a={kind:'late',count:0,title:tasks[0].name};b.talks.push(a)}
  a.count+=tasks.length;
  persist();
  return '缺交 '+tasks.length+' 份作业，班主任找你谈话'
 }
 function next(){
  const b=book();b.seen=[];
  const text=missed(b,b.tasks.filter(t=>!t.late));
  if(!text)persist();
  return text
 }
 function exam(score,title){
  if(!Number.isFinite(score)||score<0||score>=60)return '';
  const b=book(),name=String(title||'这次考试');
  const last=b.talks.find(t=>t.kind==='exam'&&t.title===name);
  if(last)last.score=score;
  else b.talks.push({kind:'exam',score,title:name});
  persist();
  return '班主任让你带着试卷来一趟。打开作业本去谈话。'
 }
 function title(){
  const b=book();
  if(b.talks.length)return '作业本 · 老师找你';
  return '作业本'+(b.tasks.length?' · '+b.tasks.length+' 份':'')
 }
 function teacher(line){
  const t=lookupMentor('班主任');
  return '<div class="card" style="border-left:4px solid #b27a32;overflow-wrap:anywhere"><div class="row">'+
   characterBadge(t.style,t.tint,t.glasses,55)+'<strong>班主任　'+esc(t.name)+'</strong></div><p>“'+esc(line)+'”</p></div>'
 }
 function talk(){
  const a=book().talks[0];
  if(!a)return list();
  const test=a.kind==='exam',who=character.name||'同学';
  const line=test?who+'，你这次'+a.title+'只拿到 '+a.score+' 分。试卷先别收起来。哪些题卡住了？这次得把原因找清楚，订正完了拿给我看。':
   who+'，课代表的登记表我看过了。'+a.title+(a.count>1?'等 '+a.count+' 份':'这份')+'作业没交。作业有困难要提前说，不能空着不交。你打算怎么补？';
  modal('homework','班主任找你谈话',yearProfile().name+' · '+(test?'办公室里，老师用笔点了点试卷。':'课间，老师把你叫到了走廊。'),
   teacher(line)+'<div class="card"><h3>你怎么回答？</h3><div style="display:grid;gap:9px">'+
   btn(test?'有两步我没听懂，能再讲一遍吗？':'我卡住了，想请您讲讲。','hwBook.answer(0)','go')+
   btn(test?'我太赶了，想先自己重做。':'我没安排好时间，今天就补。','hwBook.answer(1)')+
   '</div></div>'+btn('先看看作业本','hwBook.list()'))
 }
 function answer(choice){
  const b=book(),a=b.talks.shift();
  if(!a)return list();
  const test=a.kind==='exam';
  const response=test?(choice?'行。先盖住答案，重做一遍。再拿红笔标出原来错在哪一步，别只抄最后一个数。':'把草稿纸拿出来。我们从第一道错题开始，你读题，我帮你找条件。回去再自己做一遍。'):
   !b.tasks.some(t=>t.late)?'补交的本子我已经收到了。以后有问题早点来问我，别拖到催交。':
   choice?'那就把时间写在作业本上，先补最早欠的那份。补好了直接交到我这里。':'拿本子来。先把不会的地方圈起来，我们一起过第一步。剩下的你来写，补好了交给我。';
  if(test){
   const name=a.title+'订正',text=choice?'遮住答案重做错题，圈出第一处错误并写下原因。':'按老师讲的步骤，写下已知条件，再独立重做一道错题。';
   const old=b.tasks.find(t=>t.correction&&t.name===name);
   if(old)old.text=text;else add(b,name,text,true)
  }
  persist();
  modal('homework',test?'把错题弄懂':'下次记得按时交',test?'订正任务已写进作业本，原卷分数保持不变。':'老师收起登记表，等你把话说完。',
   teacher(response)+'<div class="row wrap">'+btn('打开作业本','hwBook.list()','go')+
   (b.talks.length?btn('继续谈话','homeworkMenu()'):'')+'</div>')
 }
 function list(){
  const b=book(),late=b.tasks.filter(t=>t.late),due=b.tasks.filter(t=>!t.late);
  let h=b.talks.length?'<div class="row between wrap card"><strong>班主任有话找你</strong>'+btn('去谈话','homeworkMenu()','go')+'</div>':'';
  h+='<div class="card"><div class="row between wrap"><b>待交 '+due.length+'　待补 '+late.length+'</b><span class="muted">累计提交 '+b.count+' 份</span></div>'+
   '<p>完成晚自习会交齐当天作业。已缺交的作业要在这里单独补交，每份课堂作业可得学习 +1。</p>'+
   (!b.tasks.length?'<b>本子收齐了。下一节课再记作业吧。</b>':'')+'</div>';
  for(const t of [...late,...due]){
   h+='<div class="card" style="overflow-wrap:anywhere"><div class="row between wrap"><b>'+esc(t.name)+'</b><small style="color:'+(t.late?'#a44126':'#117063')+'">'+
    esc(t.day)+' · '+(t.late?'缺交':'今晚交')+'</small></div><p>'+esc(t.text)+'</p><div class="row wrap">'+
    btn(t.late?'写完补交':'完成并提交','hwBook.submit('+t.id+')','go')+
    (!t.late?btn('没做','hwBook.skip('+t.id+')'):'')+'</div></div>'
  }
  if(b.recent.length)h+='<div class="card"><b>最近收件</b><p>'+b.recent.map(esc).join('　/　')+'</p></div>';
  h+='<div class="row wrap">'+btn('返回任务','journal()')+btn('回到校园','closeMenu()')+'</div>';
  modal('homework',yearProfile().name+' · 作业本','今天没交的作业，明早班主任会来问。',h)
 }
 function submit(id){
  const b=book(),t=b.tasks.find(t=>t.id===id);
  if(!t)return list();
  complete(b,[t]);list();
  toast(t.name+(t.late?'已补交':'已提交')+(t.correction?'，老师已收到订正。':'　学习 +1'))
 }
 function skip(id){
  const b=book(),t=b.tasks.find(t=>t.id===id&&!t.late);
  if(!t)return list();
  missed(b,[t]);talk()
 }
 return {lesson,next,exam,title,list,talk,answer,submit,skip}
})();
function homeworkMenu(){hwBook.talk()}
function homeworkTitle(){return hwBook.title()}
function hwClass(eventName,subject,evening){return hwBook.lesson(eventName,subject,evening)}
function hwNext(){return hwBook.next()}
function hwExam(score,title){return hwBook.exam(score,title)}
