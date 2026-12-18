// The three papers have independent local save slots in each school year.
const term=(()=>{
 const names=['月考','期中考','期末考'],story=['开学那天写给自己的目标，还夹在课本里。','半个学期过去了，同桌在你的笔袋里塞了一张加油纸条。','值日生擦掉黑板上的倒计时。窗外的蝉声盖过了翻书声。'];
 const book=getItem('term-v2',{}),letters='ABCD';
 let cursor=0,practice=false,deck=[],topic=0,seen=[],turns=0,flipped=[],busy=false,token=0;
 const record=()=>book[schoolYear]??={papers:[],study:0,draft:[],best:0,repeat:[]};
 const part=()=>record().papers.length;
 const bank=i=>EXAM_BANK[schoolYear-1][i];
 const needed=i=>[1,3,6][i]||6;
 const ready=()=>part()<3&&record().study>=needed(part());
 function persist(){if(!putItem('term-v2',book))toast('存储空间不足，本次进度只能保留到关闭页面。')}
 function study(n=1){
   let r=record(),was=ready();
   if(part()===3||r.study>=6)return '';
   r.study=Math.min(r.study+n,6);persist();
   return !was&&ready()?'可以参加'+names[part()]+'了':'备考 '+r.study+' / 6'
 }
 // The playable school week compresses a term. These are suggestions only.
 // Keep custom periods, slot references and saved assignment IDs unchanged.
 function forecast(i){
   let d=i*2,slot;
   if(edited){
     const namedDay=index=>week.findIndex(list=>list.some(t=>isExamSlot(t,index)&&t.name!=='考试'));
     const named=namedDay(i);
     if(named>=0){d=named;slot=week[d].find(t=>isExamSlot(t,i)&&t.name!=='考试')}
     else{
       const exams=week.flatMap((list,day)=>list.filter(t=>isExamSlot(t,i)&&t.name==='考试').map(t=>({day,t})));
       const number=names.slice(0,i).filter((_,index)=>namedDay(index)<0).length;
       if(exams[number]){d=exams[number].day;slot=exams[number].t}
     }
   }
   const a=slot?.a??week[d].find(t=>t.a>=1080&&/自习/.test(t.name))?.a??1140;
   const left=(d-day)*1440+a-Math.floor(time);
   const late=day>d||day===d&&time>=(slot?.b??a+45);
   return {d,a,b:slot?.b??a+45,slot,left,late,when:daynames[d]+' '+fmt(a),label:late?'补考开放':left<=0?'正在开考':
     left<=60?'还剩 '+left+' 分':(day===d?'今天':day+1===d?'明天':daynames[d])+' '+fmt(a)}
 }
 const timeLimit=240;
 let timer=null;
 function timeText(){
   const n=record().seconds;
   return n>0?String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'):'加时'
 }
 function preview(){
   const i=part(),r=record();
   if(i>=3)return {title:'学期成绩单',detail:'三场考试已完成',urgent:false,ready:false,done:true};
   const exam=forecast(i),started=Number.isFinite(r.seconds);
   const title=names[i]+' · '+(started?'答卷 '+timeText():exam.label);
   const detail=started?'已答 '+r.draft.filter(Number.isInteger).length+' / 6 · 继续答卷':
     !ready()?'备考 '+r.study+'/'+needed(i)+' · 再上 '+(needed(i)-r.study)+' 节课':
     exam.late?'老师留了补考卷 · 不扣分':exam.left>0?'可提前进场 · 六道选择题':'准考证已就绪 · 现在进场';
   return {title,detail,urgent:started||exam.left<=60,ready:ready(),done:false,remaining:Math.max(0,needed(i)-r.study)}
 }
 function title(){return preview().title}
 function stopTimer(){
   if(timer===null)return;
   clearInterval(timer);timer=null;persist()
 }
 function startTimer(){
   const r=record(),year=schoolYear;
   if(practice||!r.seconds)return;
   timer=setInterval(()=>{
     if(menu!=='exam'||schoolYear!==year||practice)return stopTimer();
     if(document.hidden)return;
     r.seconds--;
     const display=$('paperTime');
     if(display)display.textContent=timerLabel();
     if(!r.seconds)stopTimer();
     else if(r.seconds%5===0)persist()
   },1000)
 }
 function timerLabel(){
   return record().seconds>0?'冲刺 '+timeText()+' · 按时交卷学习 +1':'加时答题 · 不扣分，请慢慢检查'
 }
 function recess(){
   const s=lessonStatus();
   if(!s.rest)return scheduleMenu();
   const next=s.next;
   let h='<div class="card"><h3>'+esc(next?'下一节 · '+courseLabel(next):'今天的课都结束了')+'</h3><p>铃声一响，阿杰把手里的笔一扔，转过来朝你晃了晃拳头。</p><div class="row wrap">'+
     btn('和阿杰猜拳','term.fingers()','go')+btn('趴桌小憩','term.rest()')+
     (s.minutes>=8?btn('知识翻牌 · 8 分钟','term.pairs()'):'')+'</div></div>';
   if(next)h+=btn('快进到 '+fmt(next.a),'term.resume()')+' ';
   modal('recess',s.title,s.detail,h+btn('自由走走','closeMenu()'))
 }
 function rest(){
   const s=lessonStatus();closeMenu();
   if(!s.rest)return;
   advance(Math.min(s.minutes,3),false);
   toast('你枕着校服眯了一会儿，同桌轻轻拍了拍你的肩。')
 }
 function resume(){
   const s=lessonStatus();closeMenu();
   if(!s.rest||!s.next)return;
   setCampusTime(day,s.next.a);bell();toast(fmt(time)+' · '+s.next.name)
 }
 function fingers(move){
   const s=lessonStatus();
   if(!s.rest)return closeMenu();
   const hands=['石头','剪刀','布'];
   if(move==null)return novel.show({title:'课间 · 一局定胜负',actor:'阿杰',lines:[['阿杰','输了的人帮忙擦黑板！三、二、一……','smile']],
     choices:hands.map((name,j)=>['出'+name,()=>fingers(j)]),back:recess});
   const other=Math.floor(Math.random()*3),outcome=(other-move+3)%3;
   advance(Math.min(2,s.minutes),false);
   novel.show({title:'课间 · '+['平局','你赢了','阿杰赢了'][outcome],actor:'阿杰',
     lines:[['旁白','你出了'+hands[move]+'，阿杰出了'+hands[other]+'。'],['阿杰',['怎么又跟我一样！那就一人擦一半？','好吧，我擦。你可别把黑板上那道题忘了抄。','嘿，今天轮到你了！粉笔灰多，我帮你抖板擦。'][outcome],'smile']],
     next:()=>lessonStatus().rest?recess():closeMenu()})
 }
 function score(i){let r=record().papers[i];return Math.round(r.filter((a,j)=>a===bank(i)[j].k).length*100/6)}
 function isExamSlot(it,i){
   return edited&&!!names[i]&&[names[i],names[i]+'试','考试'].includes(it.name)&&
     ['school','lab','lib'].includes(byId[it.place]?.kind)
 }
 function examAt(i){
   const it=now();
   if(time<it.a||!isExamSlot(it,i))return null;
   return {school:it.place,...destination(byId[it.place],it)}
 }
 function atExamRoom(i){
   const d=examAt(i);
   return !!d&&inside(activeB)&&activeB.id===d.school&&activeF===d.level&&roomAt(activeB)===d.room
 }
 // Use the edited room for early entry and make-up papers too. The moment
 // a student arrives, a paper starts its own countdown, independent of pace.
 function examInfo(i){
   const {d,a,b,slot}=forecast(i);
   const p=slot?{school:slot.place,...destination(byId[slot.place],slot)}:yearProfile();
   return {i,d,a,b,name:names[i],school:p.school,level:p.level,room:p.room}
 }
 function walk(p,label,act,group){
   const y=schoolYear;
   return walkGuide.to(p.school,p.level,p.room,byId[p.school].name+' '+p.level+'0'+p.room,label,
    ()=>y===schoolYear?act():home(),{group})
 }
 function home(){
   stopTimer();
   let i=part(),r=record(),h='';
   if(i<3){
     const p=examInfo(i),exam=forecast(i),status=preview(),started=Number.isFinite(r.seconds);
     const info=started?'答题进度已保留，回到考场再继续计时。':exam.late?'老师把试卷留在讲台。备考完成就能补考，分数照常记录。':
       status.urgent?'走廊里响起广播，同桌把备用的笔递给你。「别慌，先做会的。」':story[i];
     const help=ready()?'六道选择题，4 分钟内交卷额外获得学习 +1。暂离暂停计时，超时仍可继续作答。':'完成一次课堂互动或一局知识翻牌，各获一枚印章。多出的印章可留到下次考试。';
     h+='<div class="card termCover"><small>建议考期 '+exam.when+'　·　'+byId[p.school].name+' '+p.level+'0'+p.room+'</small>'+
       '<h3>'+status.title+'</h3><p>'+info+'</p><b>备考印章　'+r.study+' / '+needed(i)+'</b><div class="routebar"><i style="width:'+Math.min(r.study/needed(i)*100,100)+'%"></i></div>'+
       '<p>'+help+'</p><div class="row wrap">'+(ready()?btn(started||r.draft.some(Number.isInteger)?'继续答卷':exam.late?'参加补考':'进入考场','term.start()','go'):'')+
       btn('按课表上课','term.lesson()',ready()?'btn':'go')+btn('知识翻牌','term.pairs()')+(lessonStatus().rest?btn('课间休息','term.recess()'):'')+'</div></div>';
   }else{
     const avg=Math.round([0,1,2].reduce((s,j)=>s+score(j),0)/3);
     h+='<div class="card termCover"><small>本学期已完成　·　'+yearProfile().name+'</small><h3>'+esc(character.name)+' 的成绩单　'+avg+' 分</h3><p>'+(schoolYear===3?'最后一张卷子也交了。全班约好在①高三楼的走廊上，让写满草稿的旧试卷再飞一次。':'最后一场铃声响了，放假前再和同桌玩一局吧。')+'</p><div class="row wrap">'+(schoolYear===3?btn('毕业 · 让试卷飞','festival.graduate()','go'):btn('切换年级','scheduleMenu()','go'))+btn('知识翻牌','term.pairs()')+'</div></div>';
   }
   names.forEach((name,j)=>{h+='<div class="sportbox"><div><b>0'+(j+1)+'　'+name+'</b><p>'+(j<i?'首次成绩 '+score(j)+' 分'+(r.repeat[j]!=null?'　重练 '+r.repeat[j]+' 分':''):j>i?'完成'+names[j-1]+'后开启':ready()?'准考证已就绪':'再收集 '+(needed(j)-r.study)+' 枚印章')+'</p></div>'+(j<i?btn('查看试卷','term.report('+j+')'):j===i&&ready()?btn('去考试','term.start()','go'):'')+'</div>'});
   h+='<div class="row wrap line">'+btn('返回任务','journal()')+btn('切换课表','scheduleMenu()')+'</div>';
   modal('term',yearProfile().name+' · 学期主线','跟着金线走到考场，开始答题后计时。交卷会推进 45 分钟。',h)
 }
 function lesson(){
   const today=day;
   for(let offset=0;offset<=5;offset++){
     let d=(day+offset)%5;
     const it=week[d].find(t=>!isRecess(t)&&t.b>(offset===0?time:0)&&(['school','lab'].includes(byId[t.place]?.kind)||isExamSlot(t,part())));
     if(!it)continue;
     const p={school:it.place,...destination(byId[it.place],it)};
     const wait=offset||time<it.a?'等到 '+(offset?daynames[d]:'')+fmt(it.a)+' · ':'';
     return walk(p,wait+it.name,()=>{
      if(!week[d].includes(it)||day!==today||(!offset&&time>=it.b))return lesson();
      if(wait&&(offset||time<it.a))setCampusTime(d,it.a);
      classMenu()
     },'按课表上课')
   }
   walk(yearProfile(),'自习',()=>yjClassroom.open(),'自主学习')
 }
 function scheduled(){
   const i=part();
   if(!ready()||!atExamRoom(i))return false;
   openPaper(i);return true
 }
 function start(i=part()){
   if(!Number.isInteger(i)||i<0||i>2||i>part()||i===part()&&!ready())return home();
   const action=i<part()?'重练':Number.isFinite(record().seconds)?'继续':'开始';
   return walk(examInfo(i),action+names[i],()=>openPaper(i),names[i])
 }
 function openPaper(i){
   const r=record();
   stopTimer();
   practice=i<part();
   if(!practice&&!Number.isFinite(r.seconds)){r.seconds=timeLimit;persist()}
   if(practice)r.retry=[];
   r.which=i;
   cursor=Math.max(0,bank(i).findIndex((_,j)=>!Number.isInteger(answers()[j])));
   draw();startTimer()
 }
 function answers(){return practice?record().retry:record().draft}
 function draw(){
   const i=record().which,arr=answers(),all=bank(i),q=all[cursor],done=arr.filter(Number.isInteger).length;
   let h=(practice?'':'<b id="paperTime">'+timerLabel()+'</b>')+'<div class="examN">'+all.map((_,j)=>'<button class="'+(j===cursor?'focus':Number.isInteger(arr[j])?'hit':'')+'" onclick="term.jump('+j+')">'+(j+1)+'</button>').join('')+'</div><div class="card examQ"><small>'+q.s+'　·　单选</small><h3>'+esc(q.q)+'</h3>';
   q.a.forEach((a,j)=>{h+='<button aria-pressed="'+(arr[cursor]===j)+'" class="examOpt" onclick="term.choose('+j+')"><b>'+letters[j]+'</b><span>'+esc(a)+'</span></button>'});
   h+='</div><div class="row between wrap">'+btn(practice?'退出练习':'暂离考场','term.home()')+(cursor?btn('上一题','term.jump('+(cursor-1)+')'):'')+(done===all.length?btn('交卷','term.hand()','go'):btn(cursor<5?'下一题':'找未答题','term.jump('+(cursor<5?cursor+1:all.findIndex((_,j)=>!Number.isInteger(arr[j])))+')','go'))+'</div>';
   modal('exam',yearProfile().name+' · '+names[i]+(practice?'重练':''),'已答 '+done+' / 6　·　'+(practice?'本次练习不改首考分数。':'进度自动保存，可点上方题号检查。'),h)
 }
 function choose(n){if(menu!=='exam'||n<0||n>3||!Number.isInteger(n))return;answers()[cursor]=n;persist();draw()}
 function jump(n){if(menu!=='exam'||n<0||n>5)return;cursor=n;draw()}
 function hand(){
   if(menu!=='exam')return;
   let r=record(),a=answers(),i=r.which,qs=bank(i);
   if(qs.some((_,j)=>!Number.isInteger(a[j])||a[j]<0||a[j]>3))return;
   let points=Math.round(qs.filter((q,j)=>a[j]===q.k).length*100/6);
   if(practice)r.repeat[i]=points;
   else{
     if(i!==part()||!ready())return;
     if(atExamRoom(i)){awardStage('lesson');settleInvite('lesson');bondEvent('lesson');chapterPath.note('lesson')}
     stopTimer();
     const bonus=r.seconds>0?1:0;
     (r.timings??=[])[i]={bonus,late:forecast(i).late};delete r.seconds;
     r.papers.push([...a]);r.draft=[];hwExam(points,names[i]);progress.study+=3+bonus+Math.floor(points/20);save();advance(45,false);bell()
   }
   persist();if(!practice)youth.note('exam',i);report(i,practice)
 }
 function report(i,retry=false){
   let r=record();if(!r.papers[i])return home();
   let answers=retry?r.retry:r.papers[i],value=retry?r.repeat[i]:score(i);
   const timing=!retry&&r.timings?.[i];
   const feedback=timing?(timing.late?'补考':'首考')+(timing.bonus?' · 交卷及时，学习 +1':' · 已加时，成绩照常记录'):retry?'重练':'首次考试';
   let h='<div class="card termCover"><small>'+esc(character.name)+'　·　'+feedback+'</small><h3>'+value+' 分　'+(value===100?'全对！':value>=80?'只差一步满分':'看看错在哪里吧')+'</h3><p>'+(!retry&&value<60?'老师在卷角圈出一道题。「先别收书包，一起看看你是从哪一步开始走偏的。」':['午休时，同桌带着两瓶汽水来找你对答案。','老师把你的卷子折好，夹了一张期末寄语。','最后的铃声响起，教室里传来一阵欢呼。'][i])+'</p><div class="row wrap">'+(i===2&&schoolYear===3?btn('毕业 · 让试卷飞','festival.graduate()','go'):'')+btn(part()===3?'学期成绩单':'继续学期主线','term.home()','go')+btn('重新练习','term.start('+i+')')+'</div></div>';
   bank(i).forEach((q,j)=>{
     let correct=answers[j]===q.k;
     h+='<details class="examResult" '+(correct?'':'open')+'><summary><b style="color:'+(correct?'#0d7565':'#ae432b')+'">'+(correct?'✓':'×')+' '+(j+1)+'　'+q.s+'</b>　'+esc(q.q)+'</summary><p>你的选择　'+letters[answers[j]]+'　'+esc(q.a[answers[j]])+'</p><b>正确选项　'+letters[q.k]+'　'+esc(q.a[q.k])+'</b><p>'+esc(q.e)+'</p></details>'
   });
   if(homeworkTitle().includes('老师'))h='<div class="card row between wrap"><b>班主任在等你</b>'+btn('去谈话','homeworkMenu()','go')+'</div>'+h;
   modal('report',names[i]+' · 试卷讲评','展开题目查看答案与解析。重练只更新最近一次练习成绩。',h+btn('回到学期','term.home()'))
 }
 function pairs(n=Math.floor(Math.random()*3)){
   const decks=[
     [['力','牛顿'],['功','焦耳'],['电流','安培'],['频率','赫兹'],['功率','瓦特'],['电压','伏特']],
     [['《呐喊》','鲁迅'],['《边城》','沈从文'],['《茶馆》','老舍'],['《雷雨》','曹禺'],['《围城》','钱钟书'],['《背影》','朱自清']],
     [['钠','Na'],['钙','Ca'],['镁','Mg'],['铜','Cu'],['铝','Al'],['铁','Fe']]
   ];
   topic=n;
   token++;deck=decks[n].flatMap(([a,b],k)=>[{a,k},{a:b,k}]);for(let j=deck.length-1;j>0;j--){let x=Math.floor(Math.random()*(j+1));[deck[j],deck[x]]=[deck[x],deck[j]]}
   seen=[];turns=0;flipped=[];busy=false;
   modal('pairs','课间 · 知识翻牌',['物理量与单位','作品与作者','元素与符号'][n]+'　·　翻开两张相关的卡。','<div class="row between"><b id="pairMark"></b><small>最佳 '+(record().best||'—')+' 轮</small></div><div id="pairBoard"></div><div class="row between wrap">'+btn('学期主线','term.home()')+btn('重新洗牌','term.pairs('+n+')')+'</div>');grid()
 }
 function grid(){
   $('pairMark').textContent='配对 '+seen.length+' / 6　·　第 '+(turns+1)+' 轮';
   $('pairBoard').innerHTML=deck.map((c,j)=>'<button class="'+(seen.includes(c.k)?'paired':flipped.includes(j)?'face':'')+'" onclick="term.flip('+j+')">'+(seen.includes(c.k)||flipped.includes(j)?c.a:'✧')+'</button>').join('')
 }
 function flip(j){
   if(menu!=='pairs'||busy||!deck[j]||flipped.includes(j)||seen.includes(deck[j].k))return;
   flipped.push(j);grid();tone(458,.13,0,.035);
   if(flipped.length!==2)return;
   const ok=deck[j].k===deck[flipped[0]].k,t=token;turns++;busy=true;
   setTimeout(()=>{
     if(menu!=='pairs'||token!==t)return;
     if(ok){seen.push(deck[j].k);tone(820,.22,0,.04)}
     busy=false;flipped=[];
     if(seen.length<6)return grid();
     const r=record();r.best=Math.min(turns,r.best||Infinity);
     const best=r.pairRecords??=[];
     best[topic]=Math.min(turns,best[topic]||Infinity);
     let stamp=study();progress.study+=2;save();persist();advance(8,false);
     const exam=ready()?btn('去参加'+names[part()],'term.start()','go'):'';
     modal('paired','全部配对成功','用时 '+turns+' 轮　·　最佳 '+r.best+' 轮','<div class="card"><h3>学习 +2　'+stamp+'</h3><p>下课铃响了。你把最后两张卡片夹回了书里。</p><div class="row wrap">'+exam+btn('学期主线','term.home()')+btn('再来一次','term.pairs()')+'</div></div>')
   },ok?360:950)
 }
 return {home,preview,recess,rest,resume,fingers,lesson,scheduled,start,choose,jump,hand,report,study,title,pairs,flip,part,examInfo,bestPair:i=>record().pairRecords?.[i]}
})();
