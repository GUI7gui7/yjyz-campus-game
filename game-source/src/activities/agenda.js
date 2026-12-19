// Spotlight one activity at a time. The week's timetable supplies the exam
// dates, and existing grades, bests and photos are the only proof of completion.
const campusAgenda=(()=>{
 const periods=['上午','午间','下午','晚间'],begins=[0,675,850,1140];
 const address=p=>byId[p.school].name+' '+p.level+'0'+p.room;
 function pairs(topic,title,what){
  return ()=>{
   const p=yearProfile(),best=term.bestPair(topic);
   return {title,detail:address(p)+' · '+(best?'最佳 '+best+' 轮':'配对六组'+what+'，拿备考印章'),
    done:!!best,action:best?'再挑战':'去教室',
    join:()=>walkGuide.to(p.school,p.level,p.room,address(p),'开始翻牌',()=>term.pairs(topic),{group:title})}
  }
 }
 function photo(i,title,detail){
  return ()=>{
   const done=campusPhotos.has(i);
   return {title,detail,done,action:done?'看照片':'去取景',join:()=>done?campusPhotos.view(i):campusPhotos.frame(i)}
  }
 }
 function contest(id,title,place,instruction){
  return ()=>{
   const points=schoolFair.best(id);
   const record=id==='volley'?athletics.volley:Number.isFinite(points)?points+' 分':'';
   return {title:'运动会 · '+title,detail:place+' · '+(record?'已参赛，成绩 '+record:instruction),
    done:!!record,action:record?'再参赛':'去比赛',join:()=>playSport(id)}
  }
 }
 function plaza(i,title,detail,action){
  return ()=>({title,detail:'升旗广场 · '+detail,done:schoolFair.stamps()[i],action,join:()=>schoolFair.enter(i)})
 }
 function choir(){
  const {b,level,room}=bedtime.room(true),label=b.name+' '+level+'0'+room;
  return {title:'校庆合唱排练',detail:label+' · 和舍友一起唱完六个音',done:dormLife.practiced(),action:'回寝排练',
   join:()=>walkGuide.to(b.id,level,room,label,'一起唱歌',dormLife.rehearse,{group:'合唱排练'})}
 }
 function ducks(){
  const score=getItem('duck-best',0);
  return {title:'湖畔护鸭日',detail:'天鹅池南岸 · '+(score?'最高 '+score+' 分':'给小鸭喂食，先喂金圈里的那只'),
   done:score>0,action:'去投食',join:duckPond.start}
 }
 const lights=plaza(0,'校庆晚会','照着灯序点亮舞台','去舞台');
 const plan=[
  [pairs(0,'物理翻牌赛','物理量和单位'),plaza(2,'爱心义卖','选一件同学做的手作','去义卖摊'),contest('run','百米短跑','大田径场','交替踏步，冲过终点'),choir],
  [photo(0,'喷泉摄影赛','天鹅池东岸 · 拍下白鸟和水柱'),ducks,contest('basket','五球投篮','篮球场','指针进绿区时出手，连投五球'),choir],
  [pairs(1,'文学翻牌赛','作品和作者'),photo(2,'白拱光影展','状元廊 · 拍下整座白拱'),contest('swim','自由泳','游泳池','掌握划水节奏，游完 25 米'),lights],
  [photo(1,'亭台写影','芬芳亭 · 把檐下的红柱拍进照片'),plaza(3,'动漫社摄影日','和原创装扮的同学拍张合影','去合影'),contest('volley','排球接发','西侧排球场','看清落点，接好五个球'),lights],
  [pairs(2,'化学翻牌赛','元素和符号'),photo(3,'运动会摄影展','大田径场 · 让看台和绿茵场同框'),photo(4,'晚霞摄影展','升旗广场 · 在晴天 18:10 拍下屋顶和霞光'),choir]
 ];
 function assessment(paper){
  if(paper.i<term.part())return {title:paper.name,detail:'已交卷 · 可以查看成绩和逐题解析',
   done:true,action:'看成绩',join:()=>term.report(paper.i)};
  // Never jump over a missing paper. The same route leads to a warm-up if
  // a player arrives with too few stamps, then offers the real exam.
  const p=term.examInfo(term.part()),status=term.preview();
  const order=p.i===paper.i?'':'先完成'+p.name+' · ';
  const detail=status.ready?status.detail:'还差 '+status.remaining+' 枚印章，每局翻牌得一枚';
  return {title:paper.name,detail:order+address(p)+' · '+detail,done:false,
   action:status.ready?'去考场':'翻牌备考',join:()=>status.ready?term.start(p.i):
    walkGuide.to(p.school,p.level,p.room,address(p),'翻牌拿备考印章',()=>term.pairs(p.i),{group:p.name+'备考'})}
 }
 function current(){
  const n=time>=begins[3]?3:time>=begins[2]?2:time>=begins[1]?1:0,end=begins[n+1]??1440;
  const exams=[0,1,2].map(term.examInfo).sort((a,b)=>a.a-b.a);
  function pick(d,k,t){
   const active=exams.find(x=>x.d===d&&t>=x.a&&t<x.b);
   const list=exams.filter(x=>x.d===d&&x.a>=begins[k]&&x.a<(begins[k+1]??1440));
   const paper=active||list.find(x=>x.a>=t)||list[list.length-1];
   return paper?assessment(paper):plan[d][k]()
  }
  const entry=pick(day,n,time);
  const later=exams.find(x=>x.d===day&&x.a>time&&x.a<end&&x.name!==entry.title);
  const next=later?fmt(later.a)+' '+later.name:n===3?'明早 '+pick((day+1)%5,0,380).title:fmt(end)+' '+pick(day,n+1,end).title;
  return {...entry,period:daynames[day]+periods[n],next}
 }
 function card(){
  const q=current();
  return '<style>.periodInvite{border:1px solid #e8cea2;background:linear-gradient(105deg,#fff1ce,#fff9ee);color:#53412a;border-radius:15px;margin:0 0 12px;padding:13px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;line-height:1.55}.periodInvite small{color:#8b5423;font-size:12px}.periodInvite b{display:block;font-size:18px}.periodInvite button{flex:none}.periodInvite span{font-size:13px}@media(max-height:530px){.periodInvite{padding:7px 12px;margin-bottom:8px}.periodInvite b{font-size:15px}}</style>'+
   '<section class="periodInvite"><div><small>'+q.period+'　 /　下一场　'+q.next+'</small><b>'+q.title+(q.done?'　✓ 已完成':'')+
   '</b><span>'+esc(q.detail)+'</span></div>'+btn(q.action+' ›','campusAgenda.join()','go')+'</section>'
 }
 return {current,card,join:()=>current().join()}
})();
