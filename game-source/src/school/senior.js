// Dates are fictional and editable. Advancing a school day updates the courtyard sign.
const seniorBoard=(()=>{
 const state=getItem('schoolCalendar',{today:'2026-09-07',exam:'2027-06-07'});
 const cn=document.createElement('canvas');cn.width=1320;cn.height=493;
 const ctx=cn.getContext('2d'),tex=new T.CanvasTexture(cn);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const led=new T.Mesh(new T.PlaneGeometry(10.49,3.936),new T.MeshBasicMaterial({map:tex}));
 led.rotation.y=-PI/2;led.position.set(77.06,5.47,-67.3);scene.add(led);
 const interval=()=>Math.round((Date.parse(state.exam)-Date.parse(state.today))/86400000);
 function draw(){
   let n=interval(),c=ctx,g=c.createLinearGradient(0,0,1320,493);
   g.addColorStop(0,'#540d1c');g.addColorStop(.6,'#a11b20');g.addColorStop(1,'#52101d');
   c.fillStyle=g;c.fillRect(0,0,1320,493);c.strokeStyle='#fdac48';c.lineWidth=4;c.strokeRect(16,16,1288,461);
   function text(t,x,y,size,color,w=1250){
    c.fillStyle=color;c.font='bold '+size+'px "Microsoft YaHei", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
   }
   text('高 考 倒 计 时',660,87,84,'#ffe8a0');
   if(n>0){text('距高考还有',312,256,87,'#fffcef',484);text(n,804,248,207,'#fff0a2',458);text('天',1160,256,104,'#fffcef')}
   else text(n===0?'今 天 高 考 · 加 油！':'奔 赴 下 一 站',660,253,111,'#fff0b6');
   text('把握今天　　全力以赴　　 · 　　'+state.today.replaceAll('-','.'),660,412,54,'#ffe3a2');
   for(let y=0;y<cn.height;y+=6){c.fillStyle='#12091227';c.fillRect(0,y,cn.width,2)}
   tex.needsUpdate=true
 }
 function next(){
   state.today=new Date(Date.parse(state.today)+(day===4?3:1)*86400000).toISOString().slice(0,10);
   putItem('schoolCalendar',state);draw();return hwNext()
 }
 function show(){
   walkGuide.to('zhuangyuan',0,0,'高三楼外 · 倒计时','看高考大屏',()=>{
    P.pitch=.256;P.yaw=-PI/2;move(0);toast('距高考还有 '+Math.max(0,interval())+' 天')
   },{at:[64.5,-67.3],radius:3})
 }
 function config(){
   modal('senior','高三楼外 · 倒计时','使用模拟日期，每过一个上学日推进一天，周末跳过两天。','<div class="card"><h3>高考倒计时　'+Math.max(0,interval())+' 天</h3><p>大屏朝向楼外。站在湖畔和高三楼之间的路上，向东看。</p><label>游戏日期　<input id="seniorNow" class="castInput" type="date" value="'+state.today+'"></label><br><br><label>目标考日　<input id="seniorExam" class="castInput" type="date" value="'+state.exam+'"></label><p>示例日期可以调整，不代表学校或考试院安排。只改倒计时，周课表独立运行。</p><div class="row wrap">'+btn('保存并看大屏','seniorBoard.apply()','go')+btn('去楼外看大屏','seniorBoard.show()')+'</div></div>')
 }
 function apply(){
   const today=$('seniorNow').value,exam=$('seniorExam').value;
   if(![today,exam].every(s=>/^20\d\d-\d\d-\d\d$/.test(s))||today>exam){$('sub').textContent='请填写本世纪的两个有效日期，目标考日应在当天或之后。';return}
   Object.assign(state,{today,exam});putItem('schoolCalendar',state);draw();show()
 }
 draw();return {show,config,apply,next,interval,today:()=>state.today}
})();

