// Run the real editable timetable, lecture titles and exam controller without a browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=file=>fs.readFileSync(path.join(__dirname,'..','game-source','src',file+'.js'),'utf8');
const storage=new Map(),noop=()=>{};
let timer,scene;
function boot(){
 const game={
  START:[0,0],day:0,time:0,manual:null,menu:'',progress:{study:0},character:{name:'测试'},
  document:{hidden:false},byId:{a:{name:'高一楼',kind:'school'},track:{kind:'sport'},
   lab1:{kind:'school'},t1:{kind:'school'},lab:{kind:'lab'},c:{kind:'lab'},
   d1:{kind:'dorm'},d2:{kind:'dorm'},d3:{kind:'dorm'},food:{kind:'food'},food2:{kind:'food'},
   gym:{kind:'gym'},lib:{kind:'lib'}},
  destination:(b,it)=>({level:it.level,room:it.room}),
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  setInterval(fn){assert.equal(timer,undefined);timer=fn;return 1},
  clearInterval(){timer=undefined},
  modal(key){game.menu=key},closeMenu(){game.menu=''},
  advance(n){game.time+=n},novel:{show(s){scene=s}},
  fmt:n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':'),
  $:noop,btn:()=>'',esc:String,toast:noop,go:noop,save:noop,bell:noop,
  hwExam:noop,homeworkTitle:()=>'',youth:{note:noop}
 };
 const sim=source('core/sim').split('const TIME_RATES=')[0];
 const api=vm.runInNewContext([sim,source('school/lectures'),source('school/exam-bank'),source('school/term'),
  '({term,lessonStatus,courseLabel,setCampusTime,now,get week(){return week},custom(){edited=true},'+
  'courseTrack,setCourseTrack,changeSchoolYear,useCustomWeek,validSchoolDay,lectureFor})'].join('\n'),game);
 return Object.assign(api,{game})
}
const {game,term,lessonStatus,courseLabel,setCampusTime,now,week,custom}=boot();
const before=JSON.stringify(week);
setCampusTime(0,499);
assert.match(courseLabel(now()),/^语文 · /);
assert.equal(lessonStatus().rest,false);
setCampusTime(0,500);
assert.equal(lessonStatus().title,'课间休息');
assert.equal(lessonStatus().minutes,10);
assert.equal(lessonStatus().next,week[0][3]);
term.recess();term.fingers();scene.choices[1][1]();
assert.equal(lessonStatus().minutes,8);
term.resume();
assert.match(lessonStatus().title,/^数学 · /);
setCampusTime(0,550);
assert.equal(lessonStatus().rest,true);
assert.equal(lessonStatus().minutes,30);
assert.equal(JSON.stringify(week),before);
assert.match(term.preview().title,/月考 · 今天 19:00/);
custom();
week[1]=[{name:'课间休息',a:535,b:540,place:'a'},{name:'月考',a:540,b:585,place:'a'}];
assert.match(term.preview().title,/明天 09:00/);
setCampusTime(1,535);
assert.equal(lessonStatus().rest,true);
assert.equal(term.preview().urgent,true);
assert.equal(term.preview().ready,false);
setCampusTime(1,540);
assert.match(term.preview().title,/开考/);
setCampusTime(1,585);
assert.match(term.preview().title,/补考/);
term.study();term.start();term.choose(0);
game.document.hidden=true;timer();
assert.match(term.preview().title,/04:00/);
game.document.hidden=false;timer();
term.home();
assert.equal(timer,undefined);
assert.match(boot().term.preview().title,/03:59/);
assert.match(boot().term.preview().detail,/1 \/ 6/);
function submit(){
 for(let i=0;i<6;i++){term.jump(i);term.choose(0)}
 term.hand();assert.equal(timer,undefined);
}
term.start();submit();
assert.match(term.preview().title,/期中考/);
const score=game.progress.study;
term.start(0);submit();
assert.equal(game.progress.study,score);
term.study(5);term.start();
for(let i=0;i<240;i++)timer();
assert.match(term.preview().title,/加时/);
submit();assert.match(term.preview().title,/期末考/);
term.start();submit();
assert.equal(term.preview().done,true);
const year=JSON.parse(storage.get('yj-game-term-v2'))[1];
assert.deepEqual(year.timings.map(v=>v.bonus),[1,0,1]);
assert.equal(year.timings[0].late,true);
assert.equal(year.papers.length,3);
console.log('PASS · 课间、课名、自定考期、暂离续答、加时与补考');

// A track is a per-year example selector. It does not reset a paper or a
// player-authored timetable, even when importing a pre-track save.
const planner=boot();
const minor='音乐 美术 信息技术 通用技术 心理健康教育 体育 班会 劳动 综合实践活动'.split(' ');
const bells=list=>JSON.stringify(list.map(({a,b})=>[a,b]));
function checkWeek(which){
 assert.equal(planner.courseTrack(),which);
 const names=planner.week.flat().map(slot=>slot.name);
 assert.equal(planner.week.length,5);
 for(const list of planner.week){
  assert(planner.validSchoolDay(list));
  assert.equal(bells(list),bells(week[0]))
 }
 for(const name of ['语文','数学','英语',...minor])assert(names.includes(name),name);
 for(const name of ['物理','化学','生物'])assert.equal(names.includes(name),which!=='arts',name);
 for(const name of ['历史','地理','政治'])assert.equal(names.includes(name),which!=='science',name);
 for(const name of minor)assert.match(planner.lectureFor(name,1)[0].title,/ · /)
}
checkWeek('general');
assert.equal(planner.setCourseTrack('arts'),false);
planner.changeSchoolYear(2);checkWeek('science');
planner.useCustomWeek(true);
planner.week[0][2].name='播音主持';
const customCopy=JSON.stringify(planner.week);
planner.useCustomWeek(false);
const legacy=JSON.parse(storage.get('yj-game-timetables'));
for(const entry of legacy.years)delete entry.track;
storage.set('yj-game-timetables',JSON.stringify(legacy));
const imported=boot();
assert.equal(imported.courseTrack(),'science');
imported.useCustomWeek(true);
assert.equal(JSON.stringify(imported.week),customCopy);
planner.setCourseTrack('arts');checkWeek('arts');
planner.changeSchoolYear(3);checkWeek('arts');
planner.setCourseTrack('science');checkWeek('science');
const reloaded=boot();
assert.equal(reloaded.courseTrack(),'science');
reloaded.changeSchoolYear(2);
assert.equal(reloaded.courseTrack(),'arts');
reloaded.useCustomWeek(true);
assert.equal(JSON.stringify(reloaded.week),customCopy);
reloaded.changeSchoolYear(1);
assert.equal(reloaded.term.preview().done,true);
console.log('PASS · 高一全科、高二高三独立文理方向、小科目、旧课表和考试存档');
