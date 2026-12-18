// One short exchange for each board in lectureFor(). Rows contain the prompt,
// two possible replies and the teacher's response to each of them.
const handTopics={
 '高一数学':[
  ['x 从 1 变到 3，y 增加了多少？','4','2','对。横坐标走了两格，纵坐标每格涨二，一共涨四。','二是横坐标的变化。再乘斜率二，纵坐标就增加四。'],
  ['求两个函数值的差，常数 1 去哪了？','相减抵消了','还要加一次','正是。两个式子都有加一，相减时一减一得零。','后面整个式子都要减去。加一再减一，常数就抵消了。'],
  ['如果 b 比 a 大，图像向右怎么走？','向上升','向下降','对。二乘正数仍是正数，所以后一个函数值更大。','看看括号里的顺序。后减前是正数，图像应当向上升。']
 ],
 '高二数学':[
  ['从第 1 排走到第 5 排，跨了几次间隔？','4 次','5 次','对。站在第一排还没迈步，到第二排才跨了一次。','你数的是排数。把起点扣掉，就只跨了四个间隔。'],
  ['照这个规律，第 5 排有多少个座位？','26 个','28 个','对。十八加上四个二，正好是二十六。','二十八是第六排。第五排只比第一排多四个二。'],
  ['第 2 排和第 9 排合起来有几个座位？','54 个','52 个','对。二十加三十四，正好和首尾两排一样多。','第九排有三十四个座位，配上第二排的二十个，共五十四个。']
 ],
 '高三数学':[
  ['估算 √9.06，选哪个平方数做起点更近？','9','16','没错。九只差零点零六，适合用附近的切线。','十六也能开方，不过九离目标更近，切线估算更合适。'],
  ['沿切线向右移 0.06，纵坐标增加多少？','0.01','0.36','对。横向增量乘六分之一，就是零点零一。','斜率是六分之一。零点零六除以六，得零点零一。'],
  ['3.01 的平方为 9.0601，估值偏哪边？','略大','略小','正确。正数平方后略大，说明估值比真值略大。','九点零六零一比九点零六大，所以估值略大。']
 ],
 '晚自习':[
  ['笔尖绕着图钉走，哪一个量不变？','两段线的和','每一段的长度','对。只要拉紧，笔尖到两个焦点的距离和就不变。','靠近一端时另一段会变长。保持不变的是两段的和。'],
  ['线长 10 厘米，一段长 4 厘米，另一段呢？','6 厘米','2 厘米','对。两段线合起来是十厘米，十减四得六。','六厘米是两枚图钉之间的距离。两段线长要用十来分。'],
  ['笔尖在垂直平分线上，每段线长多少？','5 厘米','3 厘米','对。两段等长，把十厘米平分，每段就是五厘米。','三厘米是焦距的一半。要平分的是十厘米长的线。']
 ],
 '早读':[
  ['这句话里，哪儿适合稍作停顿？','风字后面','窗字后面','对。跟着逗号停一停，前半句的画面就立住了。','窗边是一个整体。试试在风字后的逗号处停一下。'],
  ['要让大家先注意是谁吹动了书，重读哪里？','风','一页','对。风一读重，听众就会留意动作的发出者。','一页强调被吹动的书。想突出是谁吹的，可以重读风。'],
  ['想让同桌先看见翻动的那一页，重读哪里？','一页','清晨','我仿佛看见书页动了。重音能把听众的目光引过去。','清晨交代时间。试着把一页读重些，让那页书突出。']
 ],
 '日语':[
  ['「朝七時に起きます」里，七時后面是什么？','に','を','对。这里用助词に，标出起床的具体时刻。','を常提示动作对象。在具体时刻七時后面用に。'],
  ['七点提前半个小时，用日语怎么说？','六時半','七時半','没错。六時半就是六点半，起床的动作没变。','七時半是往后推半小时。提前半小时应该说六時半。'],
  ['想问同桌几点起床，用哪个疑问词？','何時','どこ','对。何時に起きますか，就是问几点起床。','どこ问地点。要问时刻，我们用何時。']
 ],
 '英语':[
  ['问句里的 after school 是什么时候？','放学后','上学前','对。先听清放学后，再想要做什么。','留意 after 表示在某事之后，整句问放学后的计划。'],
  ['接在 I am going to 后，选哪个词？','visit','visiting','对。这里的 to 后面接动词原形 visit。','表示将要做某事时，going to 后接动词原形 visit。'],
  ['两个人一起练球，We 后面接什么？','are','am','对。We are going to play basketball.','am 和 I 搭配。换成复数主语 We，要用 are。']
 ],
 '语文':[
  ['盖住“犹豫”，哪一句写出了看得见的动作？','手停在半空','心里没主意','写得好。读者能看见悬着的手，也就懂了他的心情。','没主意还在解释心情。如果让手停在半空，读者能自己体会。'],
  ['先抬手又缩回去，最能看出什么？','迟疑','果断','对。第二个动作打断了第一个，迟疑就写出来了。','手已经碰到门板又缩回来，这个转折更像迟疑。'],
  ['想写急着见老朋友，哪句节奏更急？','连敲了三下','隔很久才敲','对。一个连字，就让人听见急促的敲门声。','隔很久才敲，节奏慢下来了。换成连敲三下，急切就出来了。']
 ],
 '物理':[
  ['车向前开，坐在车里看路边的树呢？','往后退','往前走','对。以车为参照物，树相对于车在向后运动。','想象树从车头移到车尾。相对车厢，树向后退。'],
  ['以车厢为参照物，固定的座椅怎样运动？','保持静止','向前运动','对。座椅和车厢之间的相对位置没有改变。','相对路面，座椅向前运动。相对车厢，它保持静止。'],
  ['两车同向同速直行，相邻车窗上的贴纸呢？','相对我静止','逐渐落后','对。相同时间走过相同距离，两车相对位置不变。','只有速度较慢才会落后。两车同向同速，贴纸相对你静止。']
 ],
 '化学':[
  ['盐粒在水里看不见了，杯子里的盐呢？','分散在水中','已经消失','对。肉眼看不清分散开的微粒，盐的成分仍留在水里。','看不见晶粒，不代表物质消失。盐的成分分散到了水里。'],
  ['氯化钠溶液整体带什么电？','呈电中性','带正电','对。等量的一价正、负离子带的电荷互相抵消。','除了钠离子，还有等量的氯离子。溶液整体呈电中性。'],
  ['同样条件下，哪杯水更容易导电？','食盐水','蒸馏水','对。食盐水里有较多能自由移动的离子。','蒸馏水中的离子很少。食盐水有较多可移动的离子。']
 ],
 '生物':[
  ['根吸收的水，主要经哪里蒸腾回到空气？','叶片气孔','根尖','对。水分可以经气孔，以水蒸气的形式离开叶片。','根尖负责吸收。水经叶脉送达叶片后，可以通过气孔散入空气。'],
  ['透明袋内壁的小水珠主要是怎么形成的？','水蒸气凝结','袋子制造水','对。蒸腾产生的水蒸气遇冷，在袋壁凝成小水珠。','袋子起收集作用。叶片散出的水蒸气会在袋壁凝结。'],
  ['比较带叶和无叶枝条，还要控制什么？','观察时间相同','只给一袋日照','对。时间和光照尽量一致，只改变是否有叶。','光照本身也影响蒸腾。两袋要在相同光照下观察同样长的时间。']
 ],
 '思想政治':[
  ['辩论赛和彩排只能选一个，限制来自哪里？','时间重合','没有兴趣','对。两件事都喜欢，可同一个下午没法同时参加。','题里两项活动都喜欢。让我们不得不选的是时间冲突。'],
  ['若选择辩论，放弃的是哪项活动的收获？','彩排','辩论赛','对。这次放弃的最佳替代选择是参加彩排。','辩论是已经选中的活动。我们要看放弃彩排损失的收获。'],
  ['彩排改到周六，两项活动还会互相排斥吗？','可以都参加','仍只能选一项','对。这两项之间原有的时间冲突解除了。','留意题目改了日期。现在可以周五辩论，周六彩排。']
 ],
 '历史':[
  ['比对两张老街照片，先用什么确认是同一处？','共同地标','照片的颜色','对。同一座街角钟楼能帮助我们对齐视角。','色调可能受冲洗影响。找一处共同地标更稳妥。'],
  ['桥在 1985 年建成，有完整桥的照片可能拍于？','1986 年','1980 年','对。桥已建成，拍摄时间可以是次年。','一九八〇年桥还没建成。要从建成之后的年份里找。'],
  ['要确定照片的拍摄日期，哪条线索更直接？','背面拍摄题记','照片大小','对。先看背面记录的拍摄日期，再用档案核对。','同样大小的照片可来自不同年份。先找背面的拍摄题记。']
 ],
 '地理':[
  ['海风吹来，风是从哪边来的？','海面','陆地','对。风向按风吹来的方向命名，海风从海面吹来。','从陆地吹向海洋叫陆风。海风的来向在海上。'],
  ['白天陆地升温较快，近地面空气怎样运动？','受热上升','受热下沉','对。热空气上升，海面一侧的空气向陆地补充。','空气受热膨胀，密度变小，更容易上升。'],
  ['深夜陆地更冷，近地面风向可能怎样变化？','陆地吹向海面','海面吹向陆地','对。此时海面相对暖，近地面可能出现陆风。','白天常出现海风。夜间温差反转，近地面可能从陆地吹向海面。']
 ],
 '班会':[
  ['新同学第一次找饭堂，哪条消息能直接帮忙？','我在门口等你','你别担心','这样的提醒给了他一个具体的见面地点。','安慰很温暖。再告诉他等候的地点，他就知道去哪了。'],
  ['这封信里提醒新同学带上什么？','校园卡','练习册','对。一个小提醒就能省去来回取卡的麻烦。','回头看第一句。我们是约去吃饭，提醒他带上校园卡。'],
  ['哪个结尾能让对方自由选择？','愿意一起去吗','你必须来','对。这句话给对方留下了说好或改天的空间。','必须来听起来有压力。换成愿意一起去吗，就能让对方选择。']
 ],
 '音乐':[
  ['模拟脚步从远处走近，声音怎样变化？','越来越强','越来越弱','对。从轻轻的远处脚步声开始，慢慢加强。','越来越弱更像走远。表现走近时，试试慢慢增强。'],
  ['只想唱出远近变化，这遍要改变什么？','强弱','音高','对。保持旋律和速度，单独改变强弱。','升高音高会改变旋律。这一遍我们只改变强弱。'],
  ['从远到近再走远，哪一刻声音最强？','经过门口时','刚从远处出发','对。脚步最近的那一刻，正好是渐强和渐弱相接的地方。','刚出发还离得远。唱到经过门口时，再把声音推到最强。']
 ],
 '艺术':[
  ['白鸟朝右飞，哪一边是它的前方？','右边','左边','对。先确定飞行方向，再安排剩下的空间。','顺着鸟喙的朝向看，它将飞往画面的右边。'],
  ['让视线跟着白鸟向前走，哪里多留些湖面？','鸟的前方','鸟的后方','对。前方的留白为视线提供了继续移动的空间。','后方留白会让前方显得紧。想让目光跟着飞，试试在前方留白。'],
  ['画《出发》，想让朝右飞的鸟前方开阔，放哪？','画面偏左','紧贴右边框','放在左边，右边还有大片湖面，观众能想象接下来的路。','紧贴右边框会显得快出画了。把鸟往左移，前方就开阔了。']
 ],
 '信息技术':[
  ['找最大值，遇到比当前记录更大的数怎么办？','更新记录','保留小的数','对。更新后，记录始终是目前见过的最大值。','保留小的数会错过更大的值。要把记录换成新读到的大数。'],
  ['读完 6、9、4，当前最大值是多少？','9','4','对。四比九小，记录保持为九。','四是刚读到的数。它没有超过九，所以记录仍是九。'],
  ['找 −5 和 −2 的最大值，初始记录用什么？','第一项 −5','直接用 0','对。读到负二时更新，最后结果就是负二。','从零开始会错误地留下零。用第一项负五开始，就能更新到负二。']
 ],
 '自习':[
  ['找出自己卡在哪一步，先怎么做？','盖住答案重做','照抄最后一行','对。独立写下第一步，才能发现哪个条件还没用上。','只看结果容易跳过难处。先盖住答案，试着自己起笔。'],
  ['已知路程和用时，怎样求平均速度大小？','路程除以用时','用时除以路程','对。比如千米除以小时，得到千米每小时。','想一想单位，千米每小时，是把路程除以用时。'],
  ['路程不变，用时变为两倍，平均速度大小呢？','变为一半','变为两倍','对。分母变为两倍，计算结果就是原来的一半。','同样的路走得更久，速度变小。用时加倍，速度减半。']
 ],
 '带着问题开始':[
  ['开始读一份新材料，怎样留下自己的疑问？','先写想问的事','只抄结论','对。把不明白的地方写清楚，再带着它寻找证据。','抄下结论还没说出困惑。试着把最想知道的事写成问句。'],
  ['比较清晨和午后的人流，先记录什么？','同时长内人数','只记自己的猜想','对。两次观察同样长的时间，人数才好比较。','猜想可以保留。再分别记下相同时长内经过的人数。'],
  ['同桌有另一种解释，接下来怎么做？','找证据比较','看谁声音更大','对。换个时段观察，看看哪种解释更符合记录。','说话音量不能验证猜想。我们可以补充观察，再比较两种解释。']
 ]
};

function raiseHand(bar,say,display){
 const ask=$('lessonRaise'),label=$('raiseLabel'),answers=$('handAnswers'),reply=$('classmateLine');
 const choices=Array.from(answers.children);
 const saved=getItem('participation-v1',{}),history=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
 let s=null,topic=null,question=null,phase='',key='',spoken='',at=0,peer=null,correct=false,right=0;
 const mask=()=>Number(history[key])&7;
 const count=()=>[1,2,4].filter(bit=>bit&mask()).length;
 function update(){
  bar.classList.toggle('handOpen',!!phase);
  bar.classList.toggle('handQuestion',phase==='question');
  bar.classList.toggle('handResponse',phase==='feedback');
  answers.hidden=phase!=='question';
  reply.hidden=phase!=='feedback';
  label.textContent=phase?'继续听讲':'举手';
  $('raiseTotal').textContent=phase?'':count()+'/3';
  ask.setAttribute('aria-expanded',String(!!phase));
  ask.title=phase?'回到当前讲解（H）':'举手回答本句问题（H），每句只记一次参与';
  if(phase)$('lessonCount').textContent='第 '+(s.index+1)+' 句 · 已答 '+count()+'/3'
 }
 function reset(session){
  s=session;phase='';spoken='';peer=null;question=null;
  if(s){
   key=[schoolYear,day,now().a].join('.');
   topic=s.parts[0].title.split(' · ')[0];
   question=(handTopics[topic]||handTopics['带着问题开始'])[s.index]
  }
  update()
 }
 function toggle(){
  if(!s||!question)return;
  if(phase){display(s.index);return}
  phase='question';at=gameSec;
  const name=String(character.name||'同学').trim().slice(0,12)||'同学';
  $('speaking').textContent=teacherName()+'  ·  '+name+'，请你来答';
  $('whatTeacherSays').textContent=question[0];
  right=(day+schoolYear+now().a+s.index)&1;
  choices.forEach((el,i)=>el.lastElementChild.textContent=question[i===right?1:2]);
  update();say(spoken=name+'，请你来答。'+question[0])
 }
 function respond(i){
  if(!s||phase!=='question')return;
  phase='feedback';at=gameSec;correct=i===right;
  // The bit for this sentence survives replay and re-entry. This separate
  // participation log never awards marks, minutes, study credit or currency.
  const before=mask(),after=before|(1<<s.index);
  if(before!==after){history[key]=after;putItem('participation-v1',history)}
  $('speaking').textContent=teacherName()+'  ·  你答「'+question[correct?1:2]+'」';
  $('whatTeacherSays').textContent=question[correct?3:4];
  const reactions=correct?
   ['同桌朝你点点头，把这句话圈了起来。','后排传来一句轻轻的“我也想到了”。','同桌笑了笑，在笔记边上画了颗星。']:
   ['同桌小声说“我刚才也想岔了”。','前排的同学停下笔，回头向你笑了笑。','同桌把笔记悄悄往你这边推了推。'];
  reply.dataset.answer=correct?'yes':'no';
  const pos=new T.Vector3();
  let nearest=4.22;
  for(const m of indoorPeople){
   if(!m.visible||m===s.neighbor||Math.abs(m.position.x-s.b.x-s.roomX)>4.34)continue;
   m.getWorldPosition(pos);
   const d=pos.distanceTo(s.eye);
   if(d<nearest){peer=m;nearest=d}
  }
  reply.textContent=reactions[s.index].replace('同桌',peer?.name||'同桌');
  update();say(spoken=$('whatTeacherSays').textContent)
 }
 function pose(teacher){
  if(!phase)return;
  // Both models have just received their normal pose for this frame.
  const age=gameSec-at,turn=Math.min(1,age*3.5);
  if(teacher){
   const aim=Math.atan2(s.eye.x-teacher.position.x,s.eye.z-teacher.position.z);
   const angle=aim-teacher.rotation.y;
   teacher.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(phase==='question'?turn:1);
   const head=teacher.children[0]?.children[0]?.children[0];
   if(head&&phase==='feedback'&&age<1.4)head.rotation.x+=.14*Math.sin(age*8)*Math.sin(age*2.24)
  }
  if(peer?.visible&&age<2.2){
   const head=peer.userData.head;
   if(head){
    const sway=Math.sin(Math.PI*age/2.2);
    head.rotation.y+=sway*(s.seat%2?-.42:.42);
    head.rotation.x+=sway*(correct?.16*Math.sin(8*age):-.12)
   }
  }
 }
 function keypress(e){
  if(e.code==='KeyH'){toggle();return true}
  if(!phase)return false;
  if(e.code==='Escape'||e.code==='Space'||e.code==='Enter'){toggle();return true}
  if(/^(Digit1|Numpad1|KeyA)$/.test(e.code)){respond(0);return true}
  if(/^(Digit2|Numpad2|KeyB)$/.test(e.code)){respond(1);return true}
  return false
 }
 ask.onclick=toggle;
 choices.forEach((el,i)=>el.onclick=()=>respond(i));
 return {reset,pose,keypress,active:()=>!!phase,line:()=>spoken}
}
