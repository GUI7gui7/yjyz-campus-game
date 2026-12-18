// Weather follows the in-game school week. Time jumps within a day never reroll it.
const campusWeather=(()=>{
 const modes=['auto','rain','sun'],stored=getItem('weatherMode','auto');
 let mode=modes.includes(stored)?stored:'auto';
 let cycle=(Number(getItem('weatherWeek',0))>>>0)%5,lastDay=day;
 let rain=0,startedSky=false,found=getItem('goldenHour',false)===true;
 let stream=null,streamLevel=-1,sheltered=false;
 const phase=()=>(day+cycle)%5;
 const rainy=()=>mode==='rain'||(mode==='auto'&&(phase()===1||(phase()===4&&time>=780&&time<940)));
 function smooth(a,b,v){const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
 function evening(){
  return !rainy()&&phase()===2?smooth(1050,1080,time)*(1-smooth(1108,1136,time)):0
 }
 function label(){return rainy()?'雨天':evening()>.36?'晚霞':'晴天'}
 const toneColor=new T.Color(),baseWater=water.material.color.clone();
 const storm={value:0},coral={value:0},elevation={value:.24};
 Object.assign(sky.material.uniforms,{storm,coral,elevation});
 // Keep the original sky intact for ordinary clear evenings and dawns.
 const skyPass=`
 if(storm>.001){
  vec2 p=d.xz/(h+.21)*1.35+vec2(clock*.022,clock*.006);
  float billow=.57*value(p)+.29*value(p*2.48)+.14*value(p*5.34);
  vec3 overcast=mix(hor,zen,smoothstep(.01,.76,h));
  overcast=mix(overcast*.63,cloud,smoothstep(.16,.87,billow));
  overcast=mix(hor,overcast,smoothstep(.01,.17,h));
  c=mix(c,overcast,storm);
 }
 if(coral>.001){
  vec3 west=normalize(vec3(-.91,elevation,-.42));
  float facing=max(0.,dot(d,west));
  float edge=length(d-west);
  vec3 afterglow=mix(vec3(1.,.44,.138),vec3(1.,.215,.265),smoothstep(0.,.33,h));
  afterglow=mix(afterglow,vec3(.369,.135,.396),smoothstep(.24,.645,h));
  afterglow=mix(afterglow,vec3(.049,.089,.279),smoothstep(.54,.94,h));
  afterglow+=vec3(.57,.286,.03)*pow(facing,6.);
  vec2 bands=d.xz/(h+.125)*vec2(1.29,3.42)+vec2(clock*.005,clock*.002);
  float streak=.47*value(bands)+.32*value(bands*2.03)+.15*value(bands*4.27)+.06*s;
  float cover=smoothstep(.397,.593,streak)*smoothstep(.014,.164,h);
  vec3 lit=mix(vec3(1.,.568,.296),vec3(.964,.204,.277),smoothstep(.42,.622,streak));
  lit=mix(lit,vec3(.251,.089,.26),smoothstep(.51,.84,streak+.15*h));
  afterglow=mix(afterglow,lit,cover*.85);
  afterglow+=vec3(.763,.383,.082)*exp(-edge*7.);
  afterglow=mix(afterglow,vec3(1.75,1.48,.881),1.-smoothstep(.043,.046,edge));
  c=mix(c,afterglow,coral);
 }`;
 sky.material.fragmentShader='uniform float storm,coral,elevation;\n'+sky.material.fragmentShader.replace('gl_FragColor=',skyPass+'\n gl_FragColor=');
 sky.material.needsUpdate=true;

 // One GPU draw for the rain. Positions wrap in world space as the player
 // walks. Both endpoints share their phase, preventing streaks across the sky.
 const streaks=3700,geometry=new T.BufferGeometry(),positions=new Float32Array(streaks*6);
 for(let i=0;i<streaks;i++){
  const a=Math.random()*34,b=Math.random()*20,c=Math.random()*34;
  positions.set([a,b,c,a,b+20,c],i*6)
 }
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));
 const uniforms={seconds:{value:0},intensity:{value:0},cover:{value:new T.Vector4()},topY:{value:0},tint:{value:new T.Color()}};
 const shower=new T.LineSegments(geometry,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float seconds,intensity,topY;
   uniform vec4 cover;
   varying float opacity;
   void main(){
    float tail=step(20.,position.y);
    float seed=fract(position.x*.617+position.z*.377);
    vec3 cell=vec3(34.,20.,34.);
    vec3 v=vec3(position.x+.69*seconds,position.y-20.*tail-seconds*(8.1+seed*4.),position.z+.165*seconds);
    vec3 pos=mod(v-cameraPosition+cell*.5,cell)-cell*.5+cameraPosition;
    float range=length(pos-cameraPosition);
    bool under=pos.y<topY&&abs(pos.x-cover.x)<cover.z&&abs(pos.z-cover.y)<cover.w;
    float visible=(under||pos.y<.075)?0.:smoothstep(.72,2.3,range)*(1.-smoothstep(10.,17.,range));
    opacity=intensity*visible*mix(.54,.06,tail)*(.52+.48*seed);
    pos+=tail*vec3(-.022,.153+.214*seed,-.005);
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
   }`,
  fragmentShader:`
   uniform vec3 tint;
   varying float opacity;
   void main(){
    gl_FragColor=vec4(tint,opacity);
    #include <colorspace_fragment>
   }`
 }));
 shower.frustumCulled=false;shower.visible=false;shower.renderOrder=4;scene.add(shower);
 const roofs=[[73.87,-47.68,7.05,1.54,5.42],[79,-52.68,1.53,5.09,3.59],[-42,-80,3.17,3.17,3.45],[48,-83,3.17,3.17,3.45],
  [-170,-68.5,20.9,17.1,10.4],[79,-67.3,1.63,10.74,19.6],[-23,-21.2,1.53,28.1,19.6],[23,-21.2,1.53,28.1,19.6]];
 function shelter(){
  const b=activeB;
  if(b&&inside(b)){
   uniforms.cover.value.set(b.x,b.z-6.8,21.49,7.36);uniforms.topY.value=b.levels*H+.3;
   return roomAt(b)?.15:.48
  }
  for(const [x,z,w,d,h] of roofs)if(abs(P.x-x)<w&&abs(P.z-z)<d&&P.y<h){
   uniforms.cover.value.set(x,z,w,d);uniforms.topY.value=h;return .58
  }
  uniforms.topY.value=-1;return 1
 }

 // A filtered, seamless bed of rain generated only after an audio gesture.
 function soundLevel(level){
  if(!sound||document.hidden||!audioCtx||audioCtx.state==='closed')level=0;
  if(!stream&&level>.001&&audioCtx.createBuffer){
   const ctx=audioCtx,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),wave=buffer.getChannelData(0);
   let brown=0;
   for(let i=0;i<wave.length;i++){
    const white=Math.random()*2-1;
    brown=brown*.93+white*.07;wave[i]=.39*white+.61*brown
   }
   for(let n=0;n<410;n++){
    const i=Math.floor(Math.random()*(wave.length-700)),freq=(920+Math.random()*3100)*TAU/ctx.sampleRate;
    for(let k=0;k<700;k++)wave[i+k]+=.123*sin(freq*k)*Math.exp(-k/113)
   }
   src.buffer=buffer;src.loop=true;filter.type='lowpass';gain.gain.value=0;
   src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start();
   stream={src,filter,gain}
  }
  if(!stream||abs(level-streamLevel)<.003&&level!==0||level===streamLevel)return;
  streamLevel=level;
  const now=audioCtx.currentTime;
  stream.gain.gain.setTargetAtTime(.138*level,now,level===0?.021:.14);
  stream.filter.frequency.setTargetAtTime(sheltered?1380:6820,now,.18)
 }
 function audio(){
  const exposure=shelter();sheltered=exposure<1;
  soundLevel(rainy()&&!air?rain*exposure:0)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)soundLevel(0)});
 function tick(dt){
  if(lastDay===4&&day===0){cycle=(cycle+2)%5;putItem('weatherWeek',cycle)}
  lastDay=day;
  const target=rainy()?1:0;
  rain=startedSky?rain+(target-rain)*(1-Math.exp(-max(0,dt)*3.7)):target;
  startedSky=true;
  if(abs(target-rain)<.003)rain=target;
  const sunset=evening()*(1-rain),night=max(smooth(1100,1162,time),1-smooth(314,396,time));
  storm.value=rain;coral.value=sunset;elevation.value=.31-.225*smooth(1052,1136,time);
  scene.fog.density=air?.00067+.0011*rain:.0048+.0058*rain;
  if(rain>0){
   const wet=(value,dayColor,nightColor)=>value.lerp(toneColor.set(dayColor).multiplyScalar(1-night+night*nightColor),rain);
   wet(skies.zen.value,0x62768d,.084);wet(skies.hor.value,0xb2c2cc,.108);
   wet(skies.cloud.value,0x9cafbe,.11);wet(scene.fog.color,0x9aafbc,.084);
   wet(sun.color,0xb7d3eb,.44);wet(hemi.color,0xd4e6f7,.63);
   sun.intensity*=1-.78*rain;hemi.intensity*=1-.135*rain
  }
  water.material.color.copy(baseWater).lerp(toneColor.set(0x577687),rain).lerp(toneColor.set(0xc99598),sunset*.75);
  if(sunset>0){
   scene.fog.color.lerp(toneColor.set(0xffad83),sunset*.88);
   sun.color.lerp(toneColor.set(0xff9559),sunset);sun.intensity*=1+.19*sunset;
   hemi.color.lerp(toneColor.set(0xffd2e8),sunset*.63);
   if(!found&&sunset>.36&&started&&!air&&!inside(activeB)&&P.pitch>-.42){
    found=true;putItem('goldenHour',true);toast('橙粉色的晚霞漫过了屋顶。已记入校园日记。')
   }
  }
  audio();
  shower.visible=rain>.004&&!air;
  if(shower.visible){
   uniforms.seconds.value+=dt;
   uniforms.intensity.value=rain*(sheltered?.48:1)*(graphic?1:1.23);
   uniforms.tint.value.set(0xd2eafa).multiplyScalar(1-.58*night);
   geometry.setDrawRange(0,graphic?streaks*2:3400)
  }
 }
 function chooseMode(next){
  if(!modes.includes(next))return;
  mode=next;putItem('weatherMode',mode);startedSky=false;
  if(!rainy())soundLevel(0);
  settings()
 }
 function options(){
  if(!sound)soundLevel(0);
  return '<div class="card"><div class="row between wrap"><strong>校园天气</strong><span class="muted">'+
   daynames[day]+' · '+label()+'</span></div><div class="row wrap line">'+
   modes.map((v,i)=>'<button aria-pressed="'+(v===mode)+'" class="'+(v===mode?'go':'btn')+
    '" onclick="campusWeather.chooseMode(\''+v+'\')">'+['自动','下雨','晴天'][i]+'</button>').join('')+
   '</div><div class="muted" style="margin-top:9px">自动模式随上学日变化。进屋后雨声会变轻。</div></div>'
 }
 return {tick,label,options,chooseMode}
})();
function weatherTick(dt){campusWeather.tick(dt)}
function weatherLabel(){return campusWeather.label()}
function weatherSettings(){return campusWeather.options()}
