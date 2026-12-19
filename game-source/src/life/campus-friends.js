// The four classmates of the postcard story are part of the campus, not a
// menu. Each of them holds a corner of the school, turns towards whoever walks
// up, and the scene in front of them is the one that carries the diary on.
// Walk over, press E, and the story continues exactly where it was left.
const campusFriends=(()=>{
 const roster=[
  {name:'林溪',where:'天鹅池东岸',zone:'lake',x:44.6,z:-68.4,spot:'swan',
   intro:'我在给班刊画插图。想画湖边的风，可纸上只有一棵树。你愿意帮我看看吗？',
   idle:['风把纸吹到你脚边了。','我总觉得这一笔该往左一点。','你看那棵树的影子，像不像在跑？']},
  {name:'周遥',where:'校史展前',zone:'class',x:0,z:-33,spot:'office',
   intro:'我是广播站的新成员。新栏目只能用十秒声音介绍校园，你愿意当第一个听众吗？',
   idle:['录完这一段就去吃饭。','十秒钟，我练了整整一个礼拜。','刚才那段风声，我留了。']},
  {name:'许棠',where:'春晖亭',zone:'lake',x:45.8,z:-82.4,spot:'chunhui',
   intro:'我打算给这一周的晚霞起名字。昨天那片叫橘子汽水，今天的还空着。一起想一个吗？',
   idle:['你猜今天这朵云像什么？','我给每一片云都编了名字。','晚霞要再等一刻钟才好看。']},
  {name:'陆扬',where:'西区南篮球场',zone:'gym',x:-97.5,z:12.2,spot:'westSouth',
   intro:'我在写班赛的解说词，开头总像念成绩单。你愿意帮我找个有意思的镜头吗？',
   idle:['解说词我改了七遍。','球场上最吵的其实是观众。','替补席那把椅子今天没人坐。']}
 ];
 const byName={};
 roster.forEach((p,i)=>byName[p.name]=Object.assign({},p,{index:i}));
 let greeted={};

 // The postcard diary is the single source of truth. Read it fresh whenever
 // the player walks up to somebody, so a reply left in the morning is still
 // waiting in the afternoon.
 function story(name){
  const f=byName[name];
  if(!f)return null;
  let info=null;
  try{info=(classPostcards.worldInfo()||[])[f.index]}catch(e){}
  return info?Object.assign({},f,{story:info}):null
 }
 // What the player can do with this classmate right now.
 function sceneOf(name){
  const f=story(name);
  if(!f)return null;
  const s=f.story;
  // An unread confession outranks everything else she has to say.
  if(s.letter==='new')return {label:'听'+name+'说完',act:()=>talk(name)};
  if(s.pending)return {label:'读'+name+'留的纸条',act:()=>talk(name)};
  if(s.canMeet)return {label:'赴'+name+'的约',act:()=>talk(name)};
  if(!s.started)return {label:'和'+name+'打招呼',act:()=>talk(name)};
  return {label:'和'+name+'聊聊',act:()=>talk(name)};
 }
 // A classmate who is waiting wears a heart marker, so the next step of the
 // story can be read from across the schoolyard.
 function waiting(name){
  const f=story(name);
  if(!f)return false;
  const s=f.story;
  return s.pending||s.letter==='new'||s.canMeet
 }
 // The postcard classmates do not take part in the random encounters. Their
 // scenes are already written, and a second story on top would blur them.
 function isFriend(name){return !!byName[name]}
 // The one the player should look for first. The diary is a choice, so the
 // hint points at whoever is actually waiting rather than a fixed order.
 function notice(){
  for(const f of roster){
   const s=story(f.name);
   if(!s)continue;
   const st=s.story;
   if(st.letter==='new')return {title:f.name+'有话要说',detail:f.where,alert:true,name:f.name};
   if(st.pending)return {title:f.name+'的纸条',detail:f.where,alert:true,name:f.name};
   if(st.canMeet)return {title:f.name+'约你',detail:f.where,alert:true,name:f.name}
  }
  return null
 }
 // The first time the player walks up to a classmate, say so. Meeting a
 // person should feel like meeting a person.
 function greet(name){
  const f=byName[name];
  if(!f||greeted[name])return;
  greeted[name]=true;
  if(typeof questFX!=='undefined')questFX.banner('✦','遇见新同学',f.name+' · '+f.where,f.intro);
  progress.social+=2;save()
 }
 function talk(name){
  const f=story(name);
  if(!f)return;
  const s=f.story;
  if(!s.started&&!s.pending&&!s.letter&&!s.canMeet)greet(name);
  classPostcards.choose(f.index)
 }
 // Point the walking guide at the classmate who is waiting, so the school
 // gives the player a line to follow instead of an empty field.
 function guide(){
  const f=notice();
  if(!f)return false;
  const p=byName[f.name];
  if(typeof walkGuide==='undefined')return false;
  walkGuide.to(p.spot,0,0,f.name+'在等你','走近'+p.name,f=>talk(f.name),{at:[p.x,p.z],radius:2.6});
  return true
 }
 function objective(){
  const f=notice();
  if(!f)return '';
  const p=byName[f.name];
  return p.name+'在'+p.where+'等你'
 }
 return {roster,byName,story,sceneOf,waiting,isFriend,notice,guide,objective,talk,greet,
  names:()=>roster.map(f=>f.name)};
})();
