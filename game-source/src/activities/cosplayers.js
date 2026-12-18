// Six original costumes. All accessories on one joint share one draw call.
function makeCosplayer(i=0){
 const T=THREE,pi=Math.PI,s=Math.sin,c=Math.cos;
 const [name,seed,base,trim,accent,ink,hair]=[
  ['星砂术士',11,0x57359c,0xffcd53,0xdba5ff,0x241946,0xc9aedf],
  ['潮汐信使',3,0x0d948b,0xffd694,0x8df6dc,0x153b58,0x156086],
  ['赤羽领航员',6,0xe54321,0xffb627,0xffebca,0x293043,0x773637],
  ['流火剑士',8,0xad1833,0xffbd47,0xff5529,0x272038,0x311c2c],
  ['零度机甲',4,0xeef8ff,0x3c94ed,0x61f5ff,0x1d345a,0x91caff],
  ['樱铃魔法使',15,0xfa629d,0xffcf55,0xffeafa,0x872957,0xf7a8b7]
 ][i];
 const snow=0xfffaea,root=makeStudent(seed,false,{tint:i===1?snow:base,glasses:false});
 root.name=name;root.userData.costume=name;
 const hips=root.children[0],body=hips.children[0],head=body.children[0];
 const shoulders=body.children.slice(1,3),legs=hips.children.slice(1,3);
 const tint=new T.Color(),lookup=new Map();
 function palette(to,...from){for(const f of from)lookup.set(f,new T.Color(to))}
 palette(i===5?0xffeff4:ink,0x323645);palette(i===1?base:i===5?accent:trim,0x243952);
 palette(hair,0x292637,0x261e24,0x342733,0x202332,0x332526);
 const clones=new Map();
 root.traverse(m=>{
  if(!m.isMesh)return;
  if(!clones.has(m.geometry)){
   const g=m.geometry.clone(),a=g.attributes.color;
   for(let k=0;k<a.count;k++){
    const col=lookup.get(tint.fromBufferAttribute(a,k).getHex());
    if(col)a.setXYZ(k,col.r,col.g,col.b)
   }
   clones.set(m.geometry,g)
  }
  m.geometry=clones.get(m.geometry)
 });
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 let points=[],colors=[],normals=[],idx=[];
 const v=new T.Vector3(),rotation=new T.Euler();
 function add(geo,color,x,y,z,rz=0,rx=0,ry=0){
  const {position,normal}=geo.attributes,n=points.length/3;
  rotation.set(rx,ry,rz,'YXZ');tint.set(color);
  for(let j=0;j<position.count;j++){
   v.fromBufferAttribute(position,j).applyEuler(rotation);
   points.push(v.x+x,v.y+y,v.z+z);colors.push(tint.r,tint.g,tint.b);
   v.fromBufferAttribute(normal,j).applyEuler(rotation);normals.push(v.x,v.y,v.z)
  }
  if(geo.index)for(const k of geo.index.array)idx.push(n+k);
  else for(let k=0;k<position.count;k++)idx.push(n+k);
  geo.dispose()
 }
 function finish(parent,x=0,y=0,z=0){
  const g=new T.BufferGeometry();
  for(const [key,arr] of [['position',points],['normal',normals],['color',colors]])
   g.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  g.setIndex(idx);
  const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
  parent.add(m);points=[];colors=[];normals=[];idx=[];return m
 }
 function orb(t,x,y,z,w,h=w,d=w,r=0){add(new T.SphereGeometry(1,12,8).scale(w,h,d),t,x,y,z,r)}
 function band(t,x,y,z,b,a,h,depth=1,r=0){add(new T.CylinderGeometry(a,b,h,20).scale(1,1,depth),t,x,y,z,r)}
 function bar(t,x,y,z,w,h,d,r=0,rx=0,ry=0){add(new T.BoxGeometry(w,h,d),t,x,y,z,r,rx,ry)}
 function loop(t,x,y,z,r,w){add(new T.TorusGeometry(r,w,6,32),t,x,y,z)}
 function cut(t,x,y,z,pts,d=.009,rz=0,rx=0,ry=0){
  const path=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,v)));
  add(new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false}),t,x,y,z,rz,rx,ry)
 }
 function star(t,x,y,z,r,n=5){
  cut(t,x,y,z,Array.from({length:2*n},(_,k)=>{
   const a=k*pi/n,b=k%2?r*.42:r;
   return [s(a)*b,c(a)*b]
  }),.012)
 }
 function bow(x,y,z,a){
  for(const u of [-1,1]){
   orb(base,x+u*a*.57,y+.13*a,z,.54*a,.38*a,.223*a,u*.37);
   cut(base,x,y,z-.01,[[0,0],[u*.64*a,-.81*a],[u*.31*a,-.72*a],[u*.22*a,-1.02*a]],.014)
  }
  orb(trim,x,y,z+a*.18,a*.237)
 }
 function bell(x,y,z,r){
  orb(trim,x,y,z,r);band(trim,x,y-r*.24,z,r*1.06,r*1.06,r*.23);
  orb(ink,x,y-r*.38,z+r*.9,r*.16)
 }
 const ribbons=[];
 // Embroidered belt, collar, layered sleeves, boot cuffs.
 band(ink,0,.128,0,.183,.177,.072,.65);
 band(trim,0,.115,0,.188,.189,.016,.668);
 bar(trim,0,.14,.119,.058,.058,.013,.785);
 bar(base,0,.14,.13,.031,.031,.012,.785);
 band(i===2?snow:ink,0,.515,0,.153,.101,.069,.85);
 for(const side of [-1,1]){
  bar(i===2?ink:trim,.073*side,.435,.114,.022,.195,.012,-side*.77);
  orb(i===2?snow:accent,.063*side,.486,.118,.065,.033,.023,side*.43)
 }
 star(trim,0,.438,.148,.047,4);
 if(i===0){
  band(ink,0,.011,0,.261,.166,.212,.79);
  band(base,0,-.088,0,.274,.255,.054,.79);
  band(trim,0,-.115,0,.275,.272,.014,.79);
  for(let j=-3;j<=3;j++)star(j%2?accent:trim,.239*s(j*.37),-.044,.192*c(j*.37),.018,4);
  for(const side of [-1,1]){
   cut(base,0,.46,-.165,[[0,0],[side*.16,.02],[side*.344,-.891],[side*.175,-.792],[side*.088,-.898],[0,-.626]],.018,0,.2);
   bar(trim,side*.232,.037,-.245,.019,.93,.018,side*.223,.2)
  }
 }else if(i===1){
  band(base,0,.003,0,.226,.175,.217,.73);
  band(accent,0,-.101,0,.232,.223,.027,.73);
  bar(ink,-.01,.311,.136,.036,.574,.016,.799);
  orb(ink,.167,.084,.136,.129,.108,.054);
  for(let j=-3;j<=3;j++)
   orb(j%2?trim:snow,.167+.06*s(.36*j),.055+.063*c(.36*j),.175,.028,.087,.023,-.36*j);
  orb(accent,.167,.046,.197,.027);
  for(const side of [-1,1])cut(base,0,.485,-.13,[[0,0],[side*.128,0],[side*.33,-.489],[side*.198,-.402],[side*.122,-.497]],.018,0,.29)
 }else if(i===2){
  band(ink,0,.025,0,.187,.19,.052,.68);
  for(const side of [-1,1]){
   bar(ink,.091*side,.224,.108,.097,.078,.023,-.12*side);
   bar(snow,.091*side,.248,.124,.083,.015,.005,-.12*side);
   for(let j=0;j<3;j++)orb(trim,.033*side,.218+j*.054,.125,.008)
  }
  bar(ink,0,.338,-.144,.27,.336,.135);
  bar(trim,0,.338,-.213,.132,.239,.02)
 }else if(i===3){
  band(ink,0,-.019,0,.227,.175,.231,.79);
  band(trim,0,-.125,0,.23,.227,.019,.79);
  for(const u of [-1,1]){
   bar(ink,u*.017,.318,.126,.061,.395,.016,u*.72);
   bar(trim,u*.002,.322,.139,.012,.382,.008,u*.72);
   cut(base,0,.082,.178,[[u*.012,0],[u*.146,0],[u*.239,-.436],[u*.06,-.307]],.012);
   bar(trim,u*.134,-.095,.197,.012,.273,.01,u*.31);
   star(accent,u*.122,-.073,.203,.053,4)
  }
  band(base,0,.13,0,.211,.191,.076,.805);
  band(accent,0,.509,0,.173,.123,.065,.932);
  bar(trim,0,.131,.178,.075,.075,.021,.785);
  bar(base,0,.131,.195,.044,.044,.018,.785)
 }else if(i===4){
  for(const u of [-1,1]){
   cut(ink,0,.481,.126,[[0,0],[u*.169,-.03],[u*.135,-.139],[0,-.237]],.036);
   cut(base,0,.471,.164,[[0,-.052],[u*.171,.013],[u*.164,-.059],[0,-.191]],.022);
   bar(trim,.111*u,.379,.192,.094,.024,.012,.545*u);
   bar(ink,u*.122,.103,.119,.103,.166,.067,.18*u);
   bar(accent,u*.122,.103,.159,.061,.031,.011,.18*u);
   bar(ink,u*.106,.332,-.183,.114,.42,.128,.168*u);
   for(let k=0;k<3;k++)bar(accent,u*(.093+k*.01),.417-.064*k,-.252,.082,.027,.017,.168*u)
  }
  for(let k=0;k<3;k++)bar(k===0?trim:ink,0,.183+.039*k,.121,.179,.026,.029);
  bar(ink,0,.363,.199,.112,.112,.029,.785);
  bar(accent,0,.363,.219,.074,.074,.016,.785);
  bar(snow,0,.363,.23,.031,.031,.015,.785)
 }else{
  band(snow,0,-.069,0,.293,.183,.285,.784);
  band(base,0,-.023,0,.296,.172,.237,.806);
  for(let k=0;k<16;k++){
   const a=k*pi/8;
   orb(accent,.276*s(a),-.133,.216*c(a),.065,.055,.045);
   orb(trim,.287*s(a),-.116,.227*c(a),.014)
  }
  band(accent,0,.128,0,.194,.179,.063,.701);
  for(const u of [-1,1])bar(accent,.083*u,.301,.115,.053,.255,.016,-.24*u);
  bow(0,.423,.185,.124);bell(0,.374,.218,.037)
 }
 finish(body);
 for(const [j,arm] of shoulders.entries()){
  if(i===4){
   bar(ink,0,-.033,0,.166,.19,.181);
   bar(base,0,.014,0,.197,.161,.207);
   bar(trim,0,.017,.113,.153,.053,.021);
   bar(accent,0,.017,.125,.079,.021,.011);
   finish(arm);
   bar(base,0,-.126,0,.144,.205,.142);
   bar(accent,0,-.126,.073,.062,.151,.012);
  }else if(i===5){
   orb(accent,0,-.059,0,.105,.126,.102);finish(arm)
  }
  band(i===1?base:ink,0,-.162,0,i===0?.093:.063,.052,.152);
  band(trim,0,-.229,0,i===0?.095:.067,i===0?.093:.066,.024);
  finish(arm.children[0]);
  band(i===1?base:ink,0,-.276,0,.079,.086,.191);
  band(trim,0,-.181,0,.087,.087,.024);
  band(base,0,-.342,0,.08,.08,.036);
  if(i===4){
   bar(base,0,-.216,.081,.143,.269,.074);
   bar(trim,0,-.188,.125,.085,.146,.022);
   bar(accent,0,-.186,.14,.035,.104,.013)
  }
  if(i===5)bow(0,-.195,.094,.057);
  bar(accent,0,-.413,.112,.096,.025,.07);
  finish(legs[j].children[0]);
 }
 const feathers=[];
 if(i===0){
  band(ink,0,.116,0,.269,.254,.028,.91);
  band(trim,0,.111,0,.273,.27,.011,.91);
  band(base,0,.229,0,.166,.084,.214,.94,-.141);
  band(base,.058,.386,0,.089,.007,.156,.94,-.49);
  band(accent,-.011,.161,0,.164,.151,.044,.94,-.141);
  star(trim,-.051,.175,.15,.064);orb(ink,-.051,.175,.162,.016);
  for(const side of [-1,1]){
   bar(trim,side*.208,.056,.143,.003,.118,.004);
   star(trim,side*.208,-.007,.143,.028,4)
  }
 }else if(i===1){
  for(const side of [-1,1]){
   orb(snow,.126*side,-.014,0,.039,.046,.032);
   for(let k=0;k<3;k++){
    const a=side*(.66+k*.537);
    orb(k===1?base:accent,side*.117+.075*s(a),.075*c(a),-.037,.032,.103,.024,-a);
    orb(trim,side*.117+.171*s(a),.171*c(a),-.037,.011)
   }
   for(let k=0;k<4;k++)orb(hair,.108*side,-.104-k*.054,-.057,.041-k*.003,.055,.043);
   orb(trim,.11*side,-.297,-.055,.029)
  }
  band(ink,0,.116,-.01,.142,.147,.042,.91);
  band(snow,0,.162,-.017,.167,.128,.061,.91);
  band(accent,0,.139,-.017,.17,.167,.015,.91);
  star(trim,0,.129,.136,.04,4)
 }else if(i===2){
  band(ink,0,.071,-.005,.132,.124,.044);
  for(const side of [-1,1]){
   orb(ink,.119*side,-.009,-.018,.036,.056,.051);
   orb(trim,.142*side,-.009,-.018,.021,.034,.032);
   orb(0x17465e,.062*side,.07,.109,.058,.052,.03);
   loop(trim,.062*side,.07,.124,.048,.011);
   bar(0x8ae7f7,.062*side,.083,.14,.047,.009,.005,.45)
  }
  bar(trim,0,.074,.119,.041,.013,.012)
 }else if(i===3){
  band(base,0,.055,-.005,.131,.127,.039);
  bar(trim,0,.056,.126,.037,.037,.013,.785);
  orb(hair,0,.181,-.062,.068,.079,.067);
  band(trim,0,.147,-.061,.075,.072,.023);
  bar(trim,0,.184,-.057,.244,.009,.01,.147);
  orb(accent,-.12,.166,-.058,.018);
  for(const u of [-1,1])orb(hair,.101*u,-.034,.041,.019,.089,.033,-.11*u)
 }else if(i===4){
  for(const u of [-1,1]){
   bar(ink,u*.122,.002,0,.046,.129,.135);
   bar(base,u*.15,.005,0,.04,.111,.126);
   bar(accent,u*.175,.006,0,.014,.045,.09);
   cut(base,u*.135,.044,0,[[0,0],[u*.096,.155],[u*.059,.001],[0,-.035]],.047);
   bar(trim,u*.181,.09,.052,.012,.09,.016,-.49*u)
  }
  for(let k=-2;k<3;k++)band(hair,.04*k,.137,-.008,.045,.002,.113+.021*(2-Math.abs(k)),.91,-.421);
  bar(ink,0,-.013,.114,.258,.064,.031);
  bar(trim,0,-.014,.131,.232,.042,.021);
  bar(accent,0,-.013,.146,.204,.017,.01)
 }else{
  for(const u of [-1,1]){
   orb(hair,.15*u,.031,-.056,.074,.082,.074);
   for(let k=0;k<4;k++)orb(hair,u*(.172+.022*s(k*2)),-.061-.088*k,-.101,.06-k*.008,.079,.059);
   bow(u*.151,.074,.047,.07);
   bell(u*.164,.018,.061,.024)
  }
  bow(0,.164,-.036,.108)
 }
 finish(head);
 if(i===3)for(const u of [-1,1]){
  cut(u>0?base:accent,0,0,0,[[0,0],[-.133,.043],[-.301,.018],[-.497,.112],[-.396,.002],[-.452,-.013],[-.289,-.053],[-.144,-.028],[0,-.049]],.012);
  ribbons.push(finish(head,0,.14,-.135))
 }
 if(i===2)for(const side of [-1,1]){
  for(let k=0;k<3;k++){
   const len=.542-.087*k;
   cut(k===1?trim:base,0,-k*.104,-.019*k,[[0,-.101],[side*len,.093],[side*(len+.073),.24],[0,.023]],.034);
   bar(snow,side*(len-.067),.109-k*.104,.034-k*.019,.054,.117,.01,-.52*side)
  }
  feathers.push(finish(body,.086*side,.367,-.205))
 }
 // Local prop pivot is attached to the palm. Its tilt cancels elbow rotation.
 if(i===0){
  band(ink,0,.039,0,.018,.014,1.19);
  for(const y of [-.556,.068,.542,.66])orb(trim,0,y,0,.032,.044,.032);
  loop(trim,0,.812,0,.154,.014);
  star(trim,0,.812,-.017,.134);orb(accent,0,.812,.004,.052,.052,.038);
  for(let k=0;k<4;k++)star(accent,.162*s(k*pi/2),.812+.162*c(k*pi/2),.002,.04,4)
 }else if(i===1){
  band(0x5ccabf,0,.076,0,.059,.064,.207);
  band(accent,0,.205,0,.064,.032,.054);
  band(ink,0,.257,0,.032,.032,.053);
  band(trim,0,.291,0,.037,.037,.037);
  band(trim,0,.034,0,.064,.065,.019);
  bar(snow,0,.117,.06,.082,.083,.012,.785);
  star(base,0,.117,.07,.044,4);
  loop(trim,0,.354,0,.049,.007)
 }else if(i===2){
  for(const side of [-1,1]){
   cut(snow,0,.088,0,[[0,.242],[side*.197,-.114],[side*.043,-.068]],.009,0,pi/2);
   cut(base,0,.087,0,[[0,.242],[side*.043,-.068],[0,-.071]],.009,0,pi/2);
   bar(trim,side*.109,.097,-.066,.054,.01,.019,0,0,-side*.55)
  }
  cut(snow,0,0,0,[[-.07,0],[.242,.088],[-.07,.088]],.01,0,0,-pi/2)
 }else if(i===3){
  // Blunt, rounded foam stage sword with a two-tone painted flame.
  band(ink,0,.004,0,.021,.021,.24);
  for(let k=-2;k<=2;k++)band(trim,0,k*.04,0,.023,.023,.008);
  orb(trim,0,-.126,0,.032);
  bar(base,0,-.223,0,.033,.144,.012);
  bar(trim,0,.139,0,.234,.048,.063);
  for(const u of [-1,1])orb(accent,u*.105,.159,0,.028,.057,.029,-u*.36);
  bar(trim,0,.455,0,.099,.592,.039);
  orb(trim,0,.749,0,.05,.051,.022);
  bar(accent,0,.46,.023,.073,.566,.013);
  cut(snow,0,.199,.031,[[-.014,0],[.017,.127],[0,.293],[.021,.267],[0,.51],[-.025,.212],[-.008,.23]],.006);
  bar(base,0,.158,.039,.071,.071,.019,.785)
 }else if(i===4){
  bar(ink,0,0,.043,.044,.185,.086);
  const hex=Array.from({length:6},(_,k)=>[.19*s(k*pi/3),.19*c(k*pi/3)]);
  cut(ink,0,0,.086,hex,.04);
  cut(trim,0,0,.129,hex.map(([x,y])=>[.89*x,.89*y]),.02);
  loop(base,0,0,.155,.115,.012);
  for(let k=0;k<6;k++){
   const a=k*pi/3;
   bar(accent,.085*s(a),.085*c(a),.179,.025,.127,.021,-a)
  }
  star(snow,0,0,.196,.098,6)
 }else{
  band(snow,0,.172,0,.018,.017,.583);
  for(const y of [-.113,.087,.374])orb(trim,0,y,0,.028);
  for(let k=0;k<5;k++){
   const a=k*.4*pi;
   orb(base,.087*s(a),.523+.087*c(a),0,.069,.103,.032,-a);
   orb(accent,.085*s(a),.523+.085*c(a),.023,.045,.077,.022,-a)
  }
  loop(trim,0,.523,.053,.064,.012);
  bell(0,.523,.067,.056);bow(0,.329,.037,.095)
 }
 const prop=finish(shoulders[1].children[0],0,-.279,.018);
 const pose=root.userData.pose;
 root.userData.pose=(phase=0,amount=0,time=0,jumpWeight=0)=>{
  pose(phase,amount,time,jumpWeight);
  const t=time+i*2.1,pulse=s(t*2.33),wave=s(t*3.12);
  const left=shoulders[0],right=shoulders[1];
  left.rotation.z=-.79-.134*pulse;
  left.rotation.x=-.41;
  left.children[0].rotation.z=-1.46-.365*wave;
  left.children[0].rotation.x=-.59;
  right.rotation.z=.45+.058*wave;
  right.rotation.x=-.26;
  right.children[0].rotation.x=-1.02-.106*pulse;
  prop.quaternion.copy(right.quaternion).multiply(right.children[0].quaternion).invert();
  prop.rotateZ(-.099+.049*pulse);
  if(i===2){prop.rotateY(.8);prop.rotateX(.22-.1*wave)}
  if(i===3)prop.rotateZ(-.233+.054*pulse);
  if(i===4)prop.rotateZ(time*.61);
  if(i===5)prop.rotateZ(-.122+.084*wave);
  ribbons.forEach((m,j)=>{m.rotation.z=.181+j*.315+.144*s(t*3+j);m.rotation.y=-.312-.101*wave});
  feathers.forEach((m,j)=>m.rotation.y=(j?1:-1)*(.333+.145*pulse))
 };
 root.userData.pose();return root
}
