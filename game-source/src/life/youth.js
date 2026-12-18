// The same three classmates stay together as the timetable and school year change.
const youth=(()=>{
 const key='two-minutes-v1',title='等我两分钟';
 const cast=[
  ['林溪',1,false,'画班刊插图','你俩先别动。我想把桌上那三双筷子画下来。','一张速写。风把桌上的餐巾吹成了一面小旗。','我给画留了一块空白。你来写日期，好吗？'],
  ['周遥',0,true,'广播站剪声音','我录了十秒饭堂的声音，九秒都是阿杰在问有没有加饭。','一张手画的声波图，底下标着“碰杯声，第二遍才录上”。','广播站的麦克风已经关了。这次我只说给你听。'],
  ['许棠',2,true,'收集晚霞的颜色','我给今天这格色卡起好名字了，叫“最后一勺番茄炒蛋”。','一张从橙黄渐变到浅紫的色卡，边角还有一道汤渍。','好看的云我见过不少。第一次有人陪我看到天全黑。'],
  ['陆扬',0,false,'写球赛解说词','各位观众，阿杰端盘突破了人群！可惜，他忘了拿筷子。','一张手写的球赛门票，座位那一栏填着“老地方”。','今天没有比赛。我在球场等了半天，其实是想等你。']
 ];
 // title, required event, invitation, action
 const pages=[
  ['等我两分钟','lesson','阿杰把半张草稿纸塞过来。“兄弟，等我两分钟。今天最后那一步，我抄成了半只鸭子。”','去上课，做一次课堂练习'],
  ['第三双筷子','meal','“饭堂碰头，我带了个帮手。”过了两分钟，阿杰又发来一句，“你们谁能顺手带双筷子？”','到饭堂，刷卡点餐'],
  ['没拍到的绝杀','ball','阿杰把篮球往你怀里一塞。“我练了一周的压哨球。你先来，我给你捡。进几个都算。”','去球场投五球'],
  ['闹钟响在隔壁','dawn','寝室里，阿杰把小闹钟递给你。“我先睡。明早我叫你，闹钟放你这儿。”','回寝室，睡到下个上学日'],
  ['换我给你讲','lesson','早读声从窗户里漏出来。阿杰把一张对折的纸摊在你桌上。“你教了我一回。这回，你挑一道不会的。”','去教室，完成一次练习'],
  ['卷子先翻过去','exam','考场门口，阿杰把两块橡皮摞在一起。“一块借你。等会儿出来，谁也不许第一句就问考了多少。”','参加学期考试，交一份卷'],
  ['天鹅池的晚风','visit','晚自习前，阿杰突然说球好像忘在球场了。你看了眼他怀里的篮球。他冲你眨眨眼，还是跑了。','17:45 去天鹅池，互动看喷泉'],
  ['寄给毕业那天','dawn','熄灯前，阿杰拿出三个信封。“写一句毕业那天才准看的话。谁偷看，谁包一辈子捡球。”','回寝室，睡到下个上学日'],
  ['快门按早了','letter','三只信封叠在一起。最上面那只写着“毕业那天，别让阿杰拿相机”。','拆开毕业信']
 ];
 const saved=getItem(key,null),valid=saved&&Number.isInteger(saved.who)&&cast[saved.who]&&Array.isArray(saved.log)&&
  saved.log.length<=pages.length&&saved.log.every(row=>row&&Number.isInteger(row.pick)&&['at','text','say','reply'].every(k=>typeof row[k]==='string'));
 const book=valid?saved:{who:-1,log:[],pending:null,graduate:false};
 const step=()=>book.log.length,person=()=>cast[book.who],when=()=>daynames[day]+' '+fmt(time);
 const graduated=()=>book.graduate===true||getItem('specialEvents2',{})?.paper===true;
 const snapshot=()=>classPostcards.snapshot(),couple=()=>snapshot().states.indexOf('dating');
 const together=()=>book.who>=0&&couple()===book.who;
 const waiting=()=>snapshot().waiting[book.who];
 const canDate=()=>couple()<0&&snapshot().states[book.who]==='meet'&&!waiting();
 const relation=()=>together()?'相互喜欢':waiting()||book.log[6]?.pick===2&&canDate()?'留一点时间':'同窗好友';
 const ready=()=>!!book.pending||pages[step()]?.[1]==='letter'||step()===5&&term.part()>0;
 let stored=true,generation=0;
 if(book.pending?.index!==step())book.pending=null;
 const persist=()=>stored=putItem(key,book);
 function note(event,detail){
  if(event==='graduate'){
   if(!book.graduate&&schoolYear===3&&term.part()===3&&book.who>=0){book.graduate=true;persist()}
   return ''
  }
  const i=step(),need=pages[i]?.[1];
  if(!person()||!need||need==='letter'||book.pending)return '';
  if(need==='ball'?!['basket','volley','sport'].includes(event):event!==need)return '';
  if(need==='visit'&&(time<1020||time>1130||Math.hypot(P.x-40.7,P.z+72.8)>8.73))return '';
  const {n,seq}=chapter();
  book.pending={index:i,at:when(),course:now().name,score:String(detail??'').slice(0,48),
   source:event,diary:n?seq[n-1]?.title||'':''};
  persist();
  return '青春主线 · '+(i===6?person()[0]:'阿杰')+'有话想说，回日记看看'
 }
 function start(i){
  if(book.who!==-1||!cast[i]||couple()>=0&&couple()!==i)return open();
  book.who=i;
  const {seq,n}=chapter(),lesson=seq.slice(0,n).find(q=>q.type==='lesson');
  if(lesson)book.pending={index:0,at:when(),course:lesson.item?.name||'课堂练习',diary:lesson.title};
  persist();open()
 }
 function goNext(){
  const i=step(),q=chapter().q;
  if(!person()||!pages[i]||ready())return open();
  switch(pages[i][1]){
   case 'lesson':{
    if(q?.type==='lesson'&&q.item){questGo()}
    else term.lesson();
    break
   }
   case 'meal':
    if(q?.type==='meal')questGo();else walkGuide.to('food',1,2,'','刷卡用餐',meal);
    break;
   case 'ball':playSport('basket');break;
   case 'dawn':bedtime.open();break;
   case 'exam':term.start();break;
   case 'visit':walkGuide.to('swan',0,0,'天鹅池东岸','等到黄昏看喷泉',()=>{setCampusTime(day,1065);result('一起看了一场喷泉。',5,0,1,0,0,'visit')});break
  }
 }
 // Store a plain transcript with the same shape as older diary pages.
 const transcript=lines=>lines.map(([speaker,line])=>speaker==='旁白'?line:speaker+'　“'+line+'”').join('\n');
 const stageActor=i=>i===6?person()[0]:'阿杰';
 function sceneFor(i){
  const [name,,,,table,token,line]=person(),first=book.log[0]?.pick===0,windowSeat=book.log[1]?.pick===0;
  const place=windowSeat?'靠窗那桌':'风扇底下那桌',play=book.log[2]?.pick===0,early=book.log[3]?.pick===0;
  const current=book.pending||{},course=current.course||'这节课';
  const partner=together(),me=String(character.name||'我').slice(0,12);
  const tell=text=>['旁白',text];
  const jie=(text,mood='normal')=>['阿杰',text,mood];
  const peer=(text,mood='normal')=>[name,text,mood];
  const story=(lines,...choices)=>({lines,choices});
  const say=(text,reply,effect)=>({text,reply,effect});
  if(i===0)return story([
   tell('交完'+course+'的练习，你翻开草稿纸。等号旁一只歪歪的鸭子，脚底写着“救命”。'),
   tell('阿杰把椅子往前挪了一寸。'),
   jie('我举过手了，老师又讲了一遍。现在它有两条腿了。','smile'),
   tell(name+'在前排扭过头，把笔推了过来。')
  ],say('我画图，你来补最后一步。',[
   tell('阿杰终于把那条辅助线画对了。鸭子也没舍得擦。他把那半张纸夹进了书里。')
  ]),say('你先讲，我听听卡在哪。',[
   tell('讲到第三句，阿杰自己停下来。'),jie('哎？我把条件读反了。','blush'),
   tell(name+'把笔收回去。'),peer('这笔白借了。','smile')
  ]));
  if(i===1)return story([
   tell('三份饭端上桌。阿杰给每个人分了一双筷子，然后发现自己手里还有三双。'),
   tell(name+'笑得差点把汤洒了。'),peer(table,'smile'),
   tell('饭堂里有人喊着拼桌。'),jie('说个老地方吧。下回找不到人，就在那儿等。')
  ],say('靠窗那桌。能看见球场。',[
   tell('我们把桌号记在草稿纸背面。后来坐得多了，连哪一块玻璃看球最清楚都知道。')
  ]),say('风扇底下。面凉得快。',[
   tell('阿杰伸手按住飞起来的纸巾。'),jie('行。这里吃面得用一只手护住配菜。','smile')
  ]));
  if(i===2){
   const record=current.score?'你刚才的成绩写在纸角，'+current.score+'。':'';
   return story([
    tell(record+'轮到阿杰了。'),jie('最后一球，包在我身上！','smile'),
    tell(current.source==='basket'?'球在篮筐上绕了两圈，出来了。':'球擦过他的手腕，飞出边线。'),
    tell('旁边有人叹了口气。阿杰也跟着笑，低头把鞋带解了又系。'),
    tell(name+'按住录像键，朝你摇摇头。你知道阿杰有点难过。')
   ],say('阿杰，回来！我再陪你练两分钟。',[
    tell('天快黑时才收球。阿杰没再说自己练了多久，只问了你一句。'),jie('明天，还来吧？')
   ]),say('一起去捡球吧。刚才想说什么？',[
    tell('走过半个球场，他才开口。'),jie('我怕他们下次不叫我了。'),
    tell('你把球塞回他手里。'),['我','明天我叫你。','smile']
   ]))
  }
  if(i===3)return story([
   tell('第二天，天刚亮。有人在门口敲了三下。门一开，阿杰顶着一头乱发。'),
   jie(me+'，起床。昨天说好两分钟，'+(play?'你足足陪我练了四十分钟。':'你却陪我绕了三圈。'),'smile'),
   tell('他把热豆浆递过来，另一只手里攥着那张画了鸭子的草稿纸。')
  ],say('走，早读前把那道题讲完。',[
   tell('阿杰举起豆浆。'),jie('先把这口喝完。早读读到一半肚子叫，丢人。','blush')
  ]),say('去老地方吃早餐，边吃边说。',[
   tell('到'+place+'时，'+name+'已经把书包往里挪了两个位置。豆浆还是热的。')
  ]));
  if(i===4)return story([
   tell(early?'早读前说好的两分钟，拖到了下课。':'早餐后的那张纸，一直摊在你桌角。'),
   tell('这回卡住的是你。'+course+'练习一收，阿杰立刻拿出笔。'),
   jie(first?'我画图，你补最后一步。':'你先讲，我听听卡在哪。','smile'),
   tell('连语气都跟上回一模一样。你没忍住笑了。')
  ],say('把我做错的那一步圈出来。',[
   tell('他没圈答案，只圈了题干里的“至少”。你捂住脸。'+name+'在旁边写了一句。'),peer('鸭子有伴了。','smile')
  ]),say('换个数，咱俩各做一遍。',[
   tell('两人都算错了，答案还不一样。第三遍终于对上。你们把三页草稿都留下了。')
  ]));
  if(i===5)return story([
   tell('卷子发下来，阿杰果然把印着分数的那一面翻了过去。'),
   jie(book.log[4]?.pick?'这次我多验算了一遍。':'这次我把“至少”画了三个圈。','smile'),
   tell(name+'在最后一排等你，一直等到值日生把黑板擦干净。'),peer('有空吗？今天想早点去湖边。')
  ],say('阿杰，明早一起订正吧。',[
   jie('放心去吧。错题不会长脚跑的。'),tell('阿杰说完又看了眼草稿纸。'),jie('鸭子除外。','smile')
  ]),say('我们三个先把最难的那题弄明白。',[
   tell('弄明白的时候，窗外已经是一片橙红。阿杰把三支笔一收。'),jie('下课。现在，出发。','smile')
  ]));
  if(i===6){
   const intro=tell('喷泉的声音盖过了下课铃。'+name+'从书包里拿出'+token);
   if(partner)return story([intro,peer(line,'blush'),tell('你们早就说过互相喜欢。今天想把一句很小的约定也记下来。')],
    say('明天早点见。我把早餐带给你。',[peer('那我带两杯豆浆。等一下，三杯。阿杰会闻着味过来。','smile')]),
    say('考试忙的时候，想安静就直接说。',[peer('好。要是想我陪你坐会儿，也可以直接说。'),tell('你们在长椅上又坐了两分钟。')]));
   if(!canDate())return story([
    intro,peer('还记得第一次一起吃饭吗？说好了帮忙，最后光顾着笑了。','smile'),
    tell('我们隔着水面，看见阿杰在球场上朝这边挥手。')
   ],say('这份纪念我收好。谢谢你，老朋友。',[peer('那下次轮到你了。我要一张画得像样点的鸭子。','smile')]),
    say('阿杰，过来！一起拍张照。',[tell('他一路跑过来，最后还是慢了一拍。照片里有两张笑脸，和半颗脑袋。')]));
   return story([
    intro,peer(line,'smile'),peer('还有句话，想趁阿杰回来之前说完。','blush'),peer('我喜欢你。你想和我一起试试吗？','blush')
   ],say('我也喜欢你。我们慢慢来。',[
    peer('明天，早读前在楼下等你。','smile'),tell('走出好远，你们才发现一直往同一个方向绕圈。')
   ],'dating'),say('我更想和你做朋友。',[
    peer('好。谢谢你告诉我。'),tell('两人把纪念物收好，朝球场那边喊：“阿杰，回来啦！”')
   ],'friends'),say('我想再想想，今天先一起走回去。',[
    peer('不急。前面台阶有点湿，走里面吧。'),tell('谁也没催促谁。想好后，可以在同窗来信里回复。')
   ],'wait'))
  }
  if(i===7)return story([
   tell('又一个早晨。三只信封收进同一个饼干盒。阿杰贴好胶带，郑重地问。'),
   jie('毕业那天要是找不到人，去哪儿集合？'),
   ...(partner?[tell(name+'把手里的豆浆递给你。'),peer('还用问吗？','smile')]:[]),
   tell(name+'在盒盖上画了三个小人。最矮的那个坚称自己只是蹲着。')
  ],say('回'+place+'。三个人，一个也不能少。',[
   tell('阿杰把桌号描粗了两遍。'),jie('万一他们换桌子，我就认窗户和风扇。','smile')
  ]),say('去球场。把那颗没进的球补上。',[
   jie('那回我负责按快门。','smile'),tell('你和'+name+'对视了一眼，决定再带一台相机。')
  ]));
  return story([
   tell(graduated()?'毕业合照拍完了，走廊上还有几张没捡起的试卷。':'你趴在桌上，试着想象毕业那天。'),
   tell(book.log[7]?.pick?'球场边，阿杰隔着老远就朝你们招手。':'你们赶到'+place+'，桌上已经摆好了三双筷子。'),
   tell('盒里只有两封信。第三封贴在盒底。阿杰的字，一笔比一笔大。'),
   jie('那天我说等我两分钟。我知道你赶时间。'),jie('其实我想问的是，以后还一起走吗？')
  ],say('等你，老地方。',[
   tell('你把这几个字写在信纸背面。阿杰笑得肩膀直抖，快门按早了。'+name+'把这张糊掉的照片留了下来。'),
   peer('这张最像我们。','smile')
  ]),say('你看，画着鸭子的草稿我还留着。',[
   tell('你递给他那张旧草稿。他愣了一下，认真在鸭子底下添了两条腿。'),
   jie('这回跟得上你俩了。','smile'),tell('快门响了，三个人都没看镜头。')
  ]))
 }
 const style=`<style>
 .youthChapter{display:grid;grid-template-columns:31% minmax(0,1fr);align-items:start;gap:18px;color:#214650;line-height:1.6}
 .youthChapter aside{background:#e2efe7;border-radius:16px;overflow:hidden}
 .youthChapter .ysArt{width:100%;display:block;fill:none;stroke:none}
 .youthChapter .ysLabel{padding:12px 14px 15px}
 .youthChapter h3{font-size:22px;margin:0 0 8px;color:#17474b}
 .youthChapter p{white-space:pre-line;overflow-wrap:anywhere;line-height:1.8;font-size:16px;margin:6px 0 13px}
 .youthChapter small{font-size:13px;color:#526d71;display:block;overflow-wrap:anywhere}
 .youthChapter .ysSteps{display:flex;gap:4px;margin:11px 0 6px}
 .youthChapter .ysSteps i{flex:1;height:5px;background:#c5d8ce;border-radius:3px}
 .youthChapter .ysSteps .ysDone{background:#15736a}
 .youthChapter .ysSteps .ysHere{background:#e2954c}
 .youthChapter .ysTeam{display:flex;gap:7px;align-items:center;margin-top:5px;font-size:14px}
 .youthChapter .ysTeam>svg,.youthChapter .ysPick svg{background:#fff8e4;border-radius:50%;flex:none}
 .youthChapter article{min-width:0}
 .youthChapter .ysPick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
 .youthChapter .ysPick button{display:flex;align-items:center;gap:10px;text-align:left}
 .youthChapter .ysPick small{font-weight:400}
 .youthChapter .ysPick button{padding:11px 13px;background:#fff;border-radius:12px;border:1px solid #cbded6;line-height:1.45;font-size:15px;font-weight:650;color:#1c5856;width:100%}
 .youthChapter .ysPick button:hover{background:#e4f4e9;border-color:#4a9388}
 .youthChapter .ysMy{background:#e1efe9;padding:10px 13px;border-radius:10px;overflow-wrap:anywhere;font-weight:650}
 .youthChapter .ysReward{color:#955a24;font-weight:650;margin:7px 0}
 .youthChapter .ysNav{border-top:1px solid #d1e2db;display:flex;gap:7px;flex-wrap:wrap;margin-top:13px;padding-top:11px}
 .youthChapter .ysNav button{font-size:13px;padding:8px 10px}
 .youthChapter .ysActions{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}
 .youthChapter .ysActions button{font-size:15px;line-height:1.4}
 .youthChapter .ysMemo{font-size:14px;padding:12px;background:#fff3da;border-radius:10px;line-height:1.6}
 @media(max-width:620px) and (orientation:portrait){
  .youthChapter{grid-template-columns:1fr;gap:10px}
  .youthChapter aside{display:flex;align-items:center}
  .youthChapter .ysArt{width:38%;align-self:stretch;object-fit:cover}
  .youthChapter .ysLabel{padding:8px}
 }
 @media(max-height:510px),(max-width:760px){
  #panel:has(.youthChapter) .top{padding:7px 14px}
  #panel:has(.youthChapter) #title{font-size:17px}
  #panel:has(.youthChapter) #sub{margin-top:2px;font-size:12px}
  #panel:has(.youthChapter) #content{padding:10px 14px 15px}
  .youthChapter{gap:12px}
  .youthChapter .ysLabel{padding:8px 10px}
  .youthChapter .ysSteps{margin:6px 0}
  .youthChapter h3{font-size:18px;margin:0 0 4px}
  .youthChapter p{font-size:14px;line-height:1.55;margin:5px 0 8px}
  .youthChapter small,.youthChapter .ysTeam,.youthChapter .ysMemo{font-size:12px}
  .youthChapter .ysTeam svg,.youthChapter .ysPick svg{width:26px;height:26px}
  .youthChapter .ysPick button,.youthChapter .ysActions button{font-size:14px;padding:8px 9px;gap:6px}
  .youthChapter .ysNav,.youthChapter .ysActions{margin-top:7px;gap:6px;padding-top:6px}
 }
 </style>`;
// Vignettes drawn in the diary share the school palette. No external image requests.
 function illustration(i){
  const dusk=i>=6,night=i===3;
  const wrap=(inside)=>`<svg class="ysArt" aria-hidden="true" viewBox="0 0 260 150"><defs>
   <linearGradient id="bookSky" x1="0" x2="0" y1="0" y2="1">
   <stop stop-color="${night?'#192e4d':dusk?'#6369a1':'#64bdd0'}"/>
   <stop offset=".52" stop-color="${night?'#465f83':dusk?'#f5a28c':'#bbe1df'}"/>
   <stop offset="1" stop-color="${night?'#b58182':dusk?'#ffcc89':'#fff3bf'}"/></linearGradient>
   </defs><g stroke-linecap="round" stroke-linejoin="round">${inside}</g></svg>`;
  const repeat=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('');
  const horizon=`<path fill="url(#bookSky)" d="M0 0h260v150H0z"/>
   <circle cx="${night?83:dusk?151:194}" cy="${night?33:dusk?78:31}" r="${night?11:22}" fill="#fff1c3"/>
   <path stroke="#fff0c7" opacity=".77" stroke-width="2" d="M0 29h42m-19 4h39m91 18h92m-27-4h60M91 54h37"/>
   <path fill="#f5bf8a" d="M-5 61h108v42H-5z"/>
   <g stroke="#4f6f77" stroke-width="6">${repeat(12,k=>'<path d="M'+(k*9+1)+' 66v28"/>')}</g>
   <path d="M0 61h104M0 77h104M0 92h104" stroke="#fff1d3" stroke-width="3"/>
   <path fill="#496e68" d="M0 100V69q12-14 29-3 15-13 35 3 30-3 27 18 21-24 40 4 16-7 33-2 16-18 30-5 11-31 34-17 14-33 37-8v60H0z"/>`;
  const food=(x,y,clr)=>`<g transform="translate(${x} ${y})">
    <ellipse cy="12" rx="30" ry="9" fill="#90503b" opacity=".45"/>
    <path fill="#e8f0de" d="M-25 0q4 18 25 18T25 0z"/><ellipse rx="25" ry="9" fill="#fff9da"/>
    <ellipse rx="21" ry="7" fill="${clr}"/><circle cx="6" cy="-3" r="6" fill="#fff2bf"/>
    <circle cx="6" cy="-3" r="3.4" fill="#ffc048"/><path stroke="#426754" stroke-width="3" d="m-10-4 4 2m-9 3 3 1m14 0 2 2"/>
    <path stroke="#fff5d4" stroke-width="1.5" d="M-6-13q4-5 1-8t0-8M3-15q3-3 0-6"/><path stroke="#694436" stroke-width="2" d="m-10 23 39-6m-38 9 39-6"/></g>`;
  if(i===1)return wrap(horizon+`<path fill="#f1ebd7" d="M0 0h260v11H0zM28 0h10v83H28zM130 0h8v83h-8zM218 0h10v83h-10z"/>
   <path fill="#bc7150" d="M0 78h260v72H0z"/><path fill="#df986b" d="M0 85h260v53H0z"/>
   <path stroke="#ce8964" d="M0 105h260M0 125h260"/>`+food(120,91,'#d85f39')+food(49,113,'#deb23c')+food(200,110,'#ce7242'));
  if(i===6)return wrap(horizon+`<path fill="#65959b" d="M0 98h260v52H0z"/>
   <path fill="#497483" d="M0 102h90l42 15H19zM172 98h100v25l-32-5 20-4-69-6z"/>
   <path stroke="#ffdd98" stroke-width="2" d="M144 101h17m-24 4h14m0 3h19m-32 4h17m-25 6h25m-13 5h21m-16 5h23m-32 3h31"/>
   <path stroke="#ffeecd" d="M53 122h41m29-7h35m22-4h19m-19 13h54M16 128h43"/>
   <ellipse cx="84" cy="101" rx="33" ry="3" fill="#ece8c9"/>
   <path fill="#fffce0" d="M77 100q23-19-7-29 35 2 17 29zM81 79 61 81l14-7-15-8 22 4 8-2-8 5zM86 67 60 54q17-1 25 5 4-19 20-24l-9 21 11 1-16 6Z"/>
   <path stroke="#ffe8c1" stroke-width="1.3" d="M55 100q-1-38 11-4m45 5q4-38-8-7"/>
   <path fill="#315660" d="M0 150v-11l98-8 40 8 122-10v24z"/>
   <g stroke="#263e55" stroke-width="8"><path d="M188 132v-17m18 17v-16"/></g>
   <g fill="#263e55"><circle cx="189" cy="106" r="6"/><circle cx="205" cy="107" r="6"/>
   <path d="M170 126h55v8h-55zm6 6h3v9h-3zm40 0h3v9h-3z"/></g>
   <path stroke="#e5b57c" d="M123 45q5-2 7 2 1-5 6-5m-24-4 4 2 4-4"/>`);
  if(i===3)return wrap(horizon+`<path fill="#213d58" d="M0 0h12v117H0zM128 0h8v108h-8zm74 0h6v108h-6zM0 83h260v67H0z"/>
   <path stroke="#fff4ce" stroke-width="2" d="M34 14h.5m103 20h.5m33-14h.5m66 9h.5M42 49h.5"/>
   <path fill="#ab6d4c" d="M0 115 260 99v51H0z"/><path fill="#744c45" d="m0 135 260-17v11L0 146z"/>
   <path stroke-width="5" stroke="#334351" d="m154 103-7 14m51-14 5 11M156 66l-8-11m45 10 8-13"/>
   <path stroke-width="11" stroke="#f6ae59" d="m142 58 13-10m37-1 15 9"/>
   <circle cx="175" cy="83" r="32" fill="#f5e6bb" stroke="#c96741" stroke-width="6"/>
   ${repeat(12,k=>'<path transform="rotate('+k*30+' 175 83)" stroke="#694c48" stroke-width="2" d="M175 58v3"/>')}
   <path stroke="#263d52" stroke-width="3" d="M163 73l12 10 12-5"/><circle cx="175" cy="83" r="2" fill="#d45e37"/>
   <path stroke="#afd4c9" stroke-width="5" d="m21 120 74-5m-65-3 61-5"/>`);
  if(i>=7)return wrap(horizon+`<path fill="#92564b" d="M0 105h260v45H0z"/><path fill="#cf805a" d="M0 110h260v24H0z"/>
   ${['#f2c991','#80bcaf','#fff1c5'].map((c,n)=>'<g transform="translate('+(74+56*n)+' '+(80+6*n)+') rotate('+(-15+n*12)+')"><rect x="-43" y="-27" width="86" height="55" rx="3" fill="'+c+'"/><path stroke="#916045" opacity=".6" d="m-42-26 42 33 42-33m-83 51 33-25m49 25-31-25"/><circle r="6" cy="5" fill="#bf5746"/></g>').join('')}
   <path stroke="#fcedc2" stroke-width="1.6" d="M179 17v9m-4-4h8m-122 6v10m-5-5h10m151 5v8m-4-4h8"/>`);
  if(i===2)return '';
  const duck=`<path fill="#e7b24f" d="M-13 1q3 11 16 9 7 0 8-9L6-6l-8 1v6z"/><circle cx="6" cy="-7" r="6" fill="#ecb54a"/><path fill="#d27035" d="m11-9 6 3-6 2z"/><circle cx="8" cy="-8" r="1.2" fill="#39454d"/><path stroke="#a86339" stroke-width="1.4" d="M-3 10v4h4m5-4v4h4"/>`;
  return wrap(`<path fill="#42746a" d="M0 0h260v150H0z"/><path stroke="#d9ebca" stroke-width="1.4" d="M32 51h68M45 61l8-42 31 32m-51-5q18-34 49-6m19-17h61m-61 9h35m9 0h30m-70 11h23"/>
   <path fill="#de9562" d="M0 72h260v78H0z"/><path stroke="#794e40" stroke-width="4" d="M0 73h260"/>
   <g transform="translate(123 92) rotate(-8)"><rect x="-62" y="-41" width="127" height="92" rx="4" fill="#9c5844"/><rect x="-64" y="-45" width="126" height="91" fill="#fdf0cd" rx="3"/>
   <path stroke="#d3b884" d="M-2-44v87"/>${repeat(6,k=>'<path stroke="#97b6ac" d="M-55 '+(-32+k*11)+'h45m14 0h46"/>')}
   <g transform="translate(29 -2) scale(1.44)">${duck}</g>
   ${i===4?'<g transform="translate(-31 5) scale(-1 1)">'+duck+'</g>':i===5?'<path d="m-53-24 5 5 7-9m-12 18 5 5 7-9m-12 20 12 12m-12 0L-41 6" stroke="#c14c33" stroke-width="2"/>':'<path d="M-55 12h43l-31-29Zm13-29v29h6V7h-6" stroke="#486478" stroke-width="1.6"/>'}</g>
   <g transform="translate(235 45) rotate(21)"><rect width="7" height="78" rx="2" fill="#ffc969"/><path fill="#ffdfae" d="M0 76h7l-3.5 13z"/><path fill="#304d59" d="m2 84 1.5 5 1.5-5z"/><rect y="7" width="7" height="5" fill="#af6a45"/></g>`)
 }


 function picture(i){
  if(person()&&i!==2)return illustration(i);
  const evening=i===2||i>=6;
  const windows=Array.from({length:8},(_,k)=>'<path d="M'+(k*17+4)+' 81v27"/>').join('');
  return '<svg class="ysArt" aria-hidden="true" viewBox="0 0 260 150" preserveAspectRatio="xMidYMid slice">'+
   '<defs><linearGradient id="ysSky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="'+(evening?'#536d99':'#76bbce')+'"/><stop offset=".8" stop-color="'+(evening?'#ffa775':'#ffe5ac')+'"/></linearGradient></defs>'+
   '<rect fill="url(#ysSky)" width="260" height="150"/><circle fill="#fff4c8" cx="157" cy="'+(evening?78:42)+'" r="22"/>'+
   '<path stroke="#fff0d4" stroke-width="2" d="M0 42h69m-37-6h53m17-16h41m48 48h73"/>'+
   '<path fill="#e6b18a" d="M0 75h136v45H0z"/><g stroke="#4e7378" stroke-width="10" stroke-linecap="butt">'+windows+'</g>'+
   '<path stroke="#fff1ce" stroke-width="4" d="M0 75h139M0 94h139"/><path fill="#51766b" d="M0 131V94q13-17 31 3 17-28 42-1 30-4 35 14 13-19 32-14 21-22 33 1 21-17 40 0 26-34 47-17v56Z"/>'+
   '<path fill="#cc7d53" d="M0 119h260v31H0z"/><path stroke="#ffebc5" d="M0 128h260m-215 0-32 22m125-22 23 22"/>'+
   '<path stroke="#274a57" stroke-width="5" d="M233 140V71l-24-14"/><rect x="186" y="40" width="38" height="29" rx="2" stroke="#325863" fill="#fdf2d4"/>'+
   '<path stroke="#bb6746" d="M198 62V51h14v11M194 64h20"/><path stroke="#fff7de" stroke-width="1" d="m195 66 4 11h10l4-11m-15 1 10 10m2-10-10 10"/>'+
   '<g fill="#355260">'+[81,100,120].map((x,k)=>'<circle cx="'+x+'" cy="'+(92+k%2*3)+'" r="6"/><path d="M'+x+' 103v19m0-14-8 8m8-8 9 6m-9 7-4 15m4-15 5 15" stroke="#355260" stroke-width="5"/>').join('')+'</g>'+
   '<circle cx="136" cy="113" r="6" fill="#de874b" stroke="#553737"/><path d="m130 110 11 6m-8 2 6-10" stroke="#553737" stroke-width="1"/></svg>'
 }
 const face=i=>characterBadge(i<0?0:cast[i][1],0,i>=0&&cast[i][2],33,true);
 const dayOf=i=>i<3?1:i<7?2:3;
 function link(){
  const i=step(),text=!person()?'和阿杰组队，选一位同伴':i===pages.length?'故事已收好 · 重读毕业信':(ready()?'有新对话 · ':'下一站 · ')+pages[i][0];
  return '<button id="youthLink" onclick="youth.open()" style="display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;text-align:left;padding:13px 15px;border-radius:14px;background:linear-gradient(110deg,#18495a,#146962);color:#fffcf0"><span style="flex:1"><b>青春主线 · '+title+'</b><small style="display:block;color:#c6eee0;margin-top:3px">'+text+'</small></span><b style="color:#ffdf9d">'+i+' / '+pages.length+'　›</b></button>'
 }
 function panel(i,body,actions,history=false){
  const serial=++generation,p=person();
  const team=p?'<div class="ysTeam">'+face(-1)+'<span>阿杰 · 铁哥们</span></div><div class="ysTeam">'+face(book.who)+'<span>'+p[0]+' · '+relation()+'</span></div>':'';
  const art='<aside>'+picture(i)+'<div class="ysLabel"><b>'+(p?i>=pages.length?'毕业纪念册':'第 '+dayOf(i)+' 天 · '+pages[i][0]:'三个人的约定')+'</b><div class="ysSteps">'+pages.map((_,j)=>'<i class="'+(j===i?'ysHere':j<step()?'ysDone':'')+'"></i>').join('')+'</div>'+team+'</div></aside>';
  const nav=[['同学与故事',()=>journal('friends')],...(step()&&!history&&i<pages.length?[['从头重读',()=>replay(0)]]:[]),...(history?[['回到主线',open]]:[]),...(p?[['同窗来信',()=>classPostcards.choose(book.who)]]:[])];
  const controls=nav.map(([t],j)=>'<button id="ysNav'+j+'" class="btn">'+t+'</button>').join('');
  const status=history?'重读第 '+(i+1)+' 页':p?'已完成 '+step()+' / '+pages.length:'同龄同学的虚构故事 · 可选友情或心动';
  modal('youth',title,status+(stored?'':'　·　保存失败，本次进度仅保留在当前页面'),style+'<div class="youthChapter">'+art+'<article>'+body+'<div class="ysNav">'+controls+'</div></article></div>',false);
  nav.forEach(([,fn],j)=>actions['ysNav'+j]=fn);
  for(const [id,fn] of Object.entries(actions))$(id).onclick=()=>{if(menu==='youth'&&serial===generation)fn()}
 }
 const button=(id,t,main=true)=>'<button id="'+id+'" class="'+(main?'go':'btn')+'">'+t+'</button>';
 function intro(){
  const match=couple(),ids=match>=0?[match]:[0,1,2,3],actions={};
  const options=ids.map(i=>{
   const p=cast[i],id='ysPick'+i;
   actions[id]=()=>start(i);
   return '<button id="'+id+'">'+face(i)+'<span>'+p[0]+'<small>'+(match===i?'和喜欢的人一起出发':p[3])+'</small></span></button>'
  }).join('');
  panel(0,'<h3>“兄弟，等我两分钟！”</h3><p>第一次听见这句话，阿杰还在系鞋带。后来你才知道，他的两分钟，有时候够吃一顿饭，有时候够走完一整个高中。</p><p>'+(match>=0?'阿杰一把拉住你们俩。“正好，三个人一组。一起走？”':'阿杰摊开一本空白纪念册。“咱们仨，一人写一页。第三个人，叫上谁？”')+'</p><div class="ysPick">'+options+'</div><small style="margin-top:10px">同一组伙伴会陪你走完三天。完成校园活动后，从日记回来继续。</small>',actions)
 }
 function choose(i,j,scene){
  if(step()!==i||!ready()||!person())return;
  const a=scene.choices[j];if(!a)return;
  if(a.effect&&!classPostcards.agree(book.who,a.effect))return open();
  const row={at:book.pending?.at||when(),text:transcript(scene.lines),pick:j,say:a.text,reply:transcript(a.reply),diary:book.pending?.diary||''};
  book.log.push(row);book.pending=null;
  // Commit this choice before awarding anything. Reading memories has no effects.
  if(persist()){
   if(i===2||i===8){const n=i===2?1:2;progress.social+=n;save();row.reward='交友 +'+n}
   if(i===4)row.reward=term.study()||'已把互助笔记夹进复习册。';
   if(row.reward)persist()
  }
  const lines=[['我',a.text,a.effect==='dating'?'blush':'normal'],...a.reply];
  if(row.reward)lines.push(['旁白',row.reward]);
  if(!stored)lines.push(['旁白','本次进度未能保存，关闭游戏后会丢失。']);
  novel.show({title:pages[i][0],actor:stageActor(i),lines,next:open,back:()=>journal('friends')})
 }
 function receipt(r){
  return '<div class="ysMy">我　'+esc(r.say)+'</div><p>'+esc(r.reply)+'</p>'+(r.reward?'<small class="ysReward">'+esc(r.reward)+'</small>':'')
 }
 function replay(i){
  const r=book.log[i];if(!r)return open();
  const actions={ysForward:()=>i+1<step()?replay(i+1):open()};
  if(i)actions.ysBack=()=>replay(i-1);
  panel(i,'<small>'+esc(r.at)+'</small><p>'+esc(r.text)+'</p>'+receipt(r)+'<div class="ysActions">'+(i?button('ysBack','上一页',false):'')+button('ysForward',i+1<step()?'下一页':'回到主线')+'</div>',actions,true)
 }
 function ending(){
  const real=graduated(),p=person()[0],done=schoolYear===3&&term.part()===3;
  const story=together()?p+'在照片背面画了一条歪歪的路线，从我们班一直画到天鹅池。旁边补了一句，“以后想见面，也可以是很普通的一天。”':p+'把照片印了三张，一张塞进阿杰的球包，另一张放进你常翻的那本书。最后一张留给自己。';
  const bonus=real?'高三楼的走廊，最后一张试卷打着旋落地。阿杰已经跑下两级台阶，又折回来，伸手接过你最重的那袋书。“今天换我等你。”':'这封信先放在纪念册里。高三完成三场学期考试，参加“让试卷飞”后，还能读到毕业当天的加页。';
  const actions={ysRead:()=>replay(0),ysLetter:()=>replay(8),ysYear:real?()=>festival.night():done?()=>festival.graduate():()=>term.home()};
  panel(pages.length,'<h3>'+(real?'毕业快乐，老地方见':'写给毕业那天的我们')+'</h3><p>'+esc(story)+'</p><p class="ysMemo">'+bonus+'</p><div class="ysActions">'+button('ysRead','从第一天重读')+button('ysLetter','重读毕业信',false)+button('ysYear',real?'一起看烟花':done?'毕业 · 让试卷飞':'学期主线',false)+'</div>',actions)
 }
 function open(){
  if(!person())return intro();
  const i=step(),next=pages[i];if(!next)return ending();
  let body='',actions={};
  if(ready()){
   const scene=sceneFor(i);
   const stamp=i===8?(graduated()?'毕业日':'想象中的毕业日 · 不改变学期进度'):i===5&&!book.pending?'从已经交过的试卷说起':book.pending?.at||when();
   return novel.show({
    title:next[0]+' · '+stamp,actor:stageActor(i),lines:scene.lines,
    choices:scene.choices.map(({text},j)=>[text,()=>choose(i,j,scene)]),
    back:()=>journal('friends')
   })
  }else{
   const q=chapter().q,follow=!!q&&(q.type===next[1]||i===2&&q.type==='sport'&&!edited);
   body='<h3>'+next[0]+'</h3><p>'+next[2]+'</p>';
   if(follow)body+='<small>日记同行 · '+esc(q.title)+'</small>';
   body+='<div class="ysActions">'+button('ysGo',next[3]);actions.ysGo=goNext;
   if(i===2){body+=button('ysVolley','改约排球',false);actions.ysVolley=()=>playSport('volley')}
   if(i===2&&q?.type==='rest'){
    body+=button('ysRest','先完成日记午休',false);actions.ysRest=()=>{questGo()}
   }
   if(next[1]==='lesson'){
    body+=button('ysLibrary','去图书馆听讲座',false);
    actions.ysLibrary=()=>{walkGuide.to('lib',3,2,'','听讲座',()=>result('做了一页讲座笔记。',30,2,0,0,0,'lesson'))}
   }
   body+='</div><small>完成互动后回到校园日记，接着读下一段对话。'+(i===4?'互相讲题可再得一枚备考印章。':'')+'</small>';
   if(i)body+='<p class="ysMemo">上一页　'+esc(book.log[i-1].reply)+'</p>'
  }
  panel(i,body,actions)
 }
 return {link,open,note}
})();
