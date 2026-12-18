// The three papers have independent local save slots in each school year.
const term=(()=>{
 const names=['月考','期中考','期末考'],story=['开学那天写给自己的目标，还夹在课本里。','半个学期过去了，同桌在你的笔袋里塞了一张加油纸条。','值日生擦掉黑板上的倒计时。窗外的蝉声盖过了翻书声。'];
 const book=getItem('term-v2',{}),letters='ABCD';
 let cursor=0,practice=false,deck=[],seen=[],turns=0,flipped=[],busy=false,token=0;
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
 function title(){let i=part();return i===3?'学期成绩单':names[i]+(ready()?' · 可考试':' · '+record().study+'/'+needed(i))}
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
 function home(){
   let i=part(),r=record(),p=examAt(i)||yearProfile(),h='';
   if(i<3){
     h+='<div class="card termCover"><small>第 '+(i+1)+' 章　·　'+byId[p.school].name+' '+p.level+'0'+p.room+'</small><h3>'+names[i]+'前的铃声</h3><p>'+story[i]+'</p><b>备考印章　'+r.study+' / '+needed(i)+'</b><div class="routebar"><i style="width:'+Math.min(r.study/needed(i)*100,100)+'%"></i></div><p>'+(ready()?'六道综合选择题。可随时暂离，交卷后记入成绩单。':'完成一次课堂互动或一局知识翻牌，各获一枚印章。多出的印章可留到下次考试。')+'</p><div class="row wrap">'+(ready()?btn(r.draft.some(Number.isInteger)?'继续答卷':'进入考场','term.start()','go'):'')+btn('按课表上课','term.lesson()',ready()?'btn':'go')+btn('知识翻牌','term.pairs()')+'</div></div>';
   }else{
     const avg=Math.round([0,1,2].reduce((s,j)=>s+score(j),0)/3);
     h+='<div class="card termCover"><small>本学期已完成　·　'+yearProfile().name+'</small><h3>'+esc(character.name)+' 的成绩单　'+avg+' 分</h3><p>'+(schoolYear===3?'最后一张卷子也交了。全班约好在①高三楼的走廊上，让写满草稿的旧试卷再飞一次。':'最后一场铃声响了，放假前再和同桌玩一局吧。')+'</p><div class="row wrap">'+(schoolYear===3?btn('毕业 · 让试卷飞','festival.graduate()','go'):btn('切换年级','scheduleMenu()','go'))+btn('知识翻牌','term.pairs()')+'</div></div>';
   }
   names.forEach((name,j)=>{h+='<div class="sportbox"><div><b>0'+(j+1)+'　'+name+'</b><p>'+(j<i?'首次成绩 '+score(j)+' 分'+(r.repeat[j]!=null?'　重练 '+r.repeat[j]+' 分':''):j>i?'完成'+names[j-1]+'后开启':ready()?'准考证已就绪':'再收集 '+(needed(j)-r.study)+' 枚印章')+'</p></div>'+(j<i?btn('查看试卷','term.report('+j+')'):j===i&&ready()?btn('去考试','term.start()','go'):'')+'</div>'});
   h+='<div class="row wrap line">'+btn('返回任务','journal()')+btn('切换课表','scheduleMenu()')+'</div>';
   modal('term',yearProfile().name+' · 学期主线','连续完成三场考试。自由安排备考时间，交卷后游戏时间推进 45 分钟。',h)
 }
 function lesson(){
   const p=yearProfile();
   for(let offset=0;offset<=5;offset++){
     let d=(day+offset)%5;
     const it=week[d].find(t=>t.b>(offset===0?time:0)&&(['school','lab'].includes(byId[t.place]?.kind)||isExamSlot(t,part())));
     if(!it)continue;
     setCampusTime(d,Math.max(it.a,offset===0?Math.floor(time):0));jumpNow();classMenu();return
   }
   go(p.school,p.level,p.room);yjClassroom.open()
 }
 function scheduled(){
   const i=part();
   if(!ready()||!atExamRoom(i))return false;
   start(i,true);return true
 }
 function start(i=part(),inClass=false){
   if(!Number.isInteger(i)||i<0||i>2||i>part()||i===part()&&!ready())return home();
   const p=(i===part()&&examAt(i))||yearProfile(),r=record();if(!inClass)go(p.school,p.level,p.room);
   practice=i<part();
   if(practice)r.retry=[];
   r.which=i;
   cursor=Math.max(0,bank(i).findIndex((_,j)=>!Number.isInteger(answers()[j])));
   draw()
 }
 function answers(){return practice?record().retry:record().draft}
 function draw(){
   const i=record().which,arr=answers(),all=bank(i),q=all[cursor],done=arr.filter(Number.isInteger).length;
   let h='<div class="examN">'+all.map((_,j)=>'<button class="'+(j===cursor?'focus':Number.isInteger(arr[j])?'hit':'')+'" onclick="term.jump('+j+')">'+(j+1)+'</button>').join('')+'</div><div class="card examQ"><small>'+q.s+'　·　单选</small><h3>'+esc(q.q)+'</h3>';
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
     if(atExamRoom(i)){awardStage('lesson');settleInvite('lesson');bondEvent('lesson')}
     r.papers.push([...a]);r.draft=[];hwExam(points,names[i]);progress.study+=3+Math.floor(points/20);save();advance(45,false);bell()
   }
   persist();if(!practice)youth.note('exam',i);report(i,practice)
 }
 function report(i,retry=false){
   let r=record();if(!r.papers[i])return home();
   let answers=retry?r.retry:r.papers[i],value=retry?r.repeat[i]:score(i);
   let h='<div class="card termCover"><small>'+esc(character.name)+'　·　'+(retry?'重练':'首次考试')+'</small><h3>'+value+' 分　'+(value===100?'全对！':value>=80?'只差一步满分':'看看错在哪里吧')+'</h3><p>'+(['午休时，同桌带着两瓶汽水来找你对答案。','老师把你的卷子折好，夹了一张期末寄语。','最后的铃声响起，教室里传来一阵欢呼。'][i])+'</p><div class="row wrap">'+(i===2&&schoolYear===3?btn('毕业 · 让试卷飞','festival.graduate()','go'):'')+btn(part()===3?'学期成绩单':'继续学期主线','term.home()','go')+btn('重新练习','term.start('+i+')')+'</div></div>';
   bank(i).forEach((q,j)=>{
     let correct=answers[j]===q.k;
     h+='<details class="examResult" '+(correct?'':'open')+'><summary><b style="color:'+(correct?'#0d7565':'#ae432b')+'">'+(correct?'✓':'×')+' '+(j+1)+'　'+q.s+'</b>　'+esc(q.q)+'</summary><p>你的选择　'+letters[answers[j]]+'　'+esc(q.a[answers[j]])+'</p><b>正确选项　'+letters[q.k]+'　'+esc(q.a[q.k])+'</b><p>'+esc(q.e)+'</p></details>'
   });
   if(homeworkTitle().includes('老师'))h='<div class="card row between wrap"><b>班主任在等你</b>'+btn('去谈话','homeworkMenu()','go')+'</div>'+h;
   modal('report',names[i]+' · 试卷讲评','展开题目查看答案与解析。重练只更新最近一次练习成绩。',h+btn('回到学期','term.home()'))
 }
 function pairs(){
   const decks=[
     [['力','牛顿'],['功','焦耳'],['电流','安培'],['频率','赫兹'],['功率','瓦特'],['电压','伏特']],
     [['《呐喊》','鲁迅'],['《边城》','沈从文'],['《茶馆》','老舍'],['《雷雨》','曹禺'],['《围城》','钱钟书'],['《背影》','朱自清']],
     [['钠','Na'],['钙','Ca'],['镁','Mg'],['铜','Cu'],['铝','Al'],['铁','Fe']]
   ],n=Math.floor(Math.random()*3);
   token++;deck=decks[n].flatMap(([a,b],k)=>[{a,k},{a:b,k}]);for(let j=deck.length-1;j>0;j--){let x=Math.floor(Math.random()*(j+1));[deck[j],deck[x]]=[deck[x],deck[j]]}
   seen=[];turns=0;flipped=[];busy=false;
   modal('pairs','课间 · 知识翻牌',['物理量与单位','作品与作者','元素与符号'][n]+'　·　翻开两张相关的卡。','<div class="row between"><b id="pairMark"></b><small>最佳 '+(record().best||'—')+' 轮</small></div><div id="pairBoard"></div><div class="row between wrap">'+btn('学期主线','term.home()')+btn('重新洗牌','term.pairs()')+'</div>');grid()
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
     let stamp=study();progress.study+=2;save();persist();advance(8,false);
     modal('paired','全部配对成功','用时 '+turns+' 轮　·　最佳 '+r.best+' 轮','<div class="card"><h3>学习 +2　'+stamp+'</h3><p>下课铃响了。你把最后两张卡片夹回了书里。</p>'+btn('学期主线','term.home()','go')+' '+btn('再来一次','term.pairs()')+'</div>')
   },ok?360:950)
 }
 return {home,lesson,scheduled,start,choose,jump,hand,report,study,title,pairs,flip,part}
})();
