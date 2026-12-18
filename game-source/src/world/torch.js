// A runner carrying the flame, on the forecourt of the administration building.
;(()=>{
 const {x:X,z:Z}=torchBase,turn=yawOf(byId.annex),plinth=1.18,scale=2.04;
 const V=T.Vector3,vec=(x,y,z)=>new V(x,y,z);
 let state=72459;
 const rng=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
 const metal=new T.MeshPhongMaterial({vertexColors:true,specular:0xd4a267,shininess:29});
 const light=new T.MeshPhongMaterial({vertexColors:true,emissive:0x992000,specular:0xffc271,shininess:17});
 const skin=0xc48343,glint=0xdda455,shade=0x965429,deep=0x593823,patina=0x765338;
 const shirt=0xb1783b,shorts=0x875733,trim=0xe1a64e;
 // Sweep elliptical sections through the limbs. Transport the section axes
 // between samples so even the small curved fingers keep a continuous surface.
 const points=[],indices=[],colors=[];
 let basis=new T.Matrix4();
 function local(x,y,z,rx,ry,rz,make){
  const prev=basis;
  basis=prev.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
  make();basis=prev
 }
 function loft(rows,tint,N=12,vertical=false,ribs=0){
  const first=points.length/3,centers=rows.map(r=>vec(...r)),L=rows.length-1;
  let axis;
  rows.forEach((row,j)=>{
   const dir=vertical?vec(0,1,0):centers[min(L,j+1)].clone().sub(centers[max(0,j-1)]).normalize();
   if(!axis)axis=abs(dir.z)>.88?vec(1,0,0):dir.clone().cross(vec(0,0,1));
   axis.addScaledVector(dir,-axis.dot(dir)).normalize();
   const second=axis.clone().cross(dir),color=new T.Color(row[5]??tint);
   for(let k=0;k<N;k++){
    const a=k*TAU/N,q=1+ribs*cos(6*a+.675*j);
    const p=centers[j].clone().addScaledVector(axis,q*row[3]*sin(a))
     .addScaledVector(second,q*(row[4]??row[3])*cos(a)).applyMatrix4(basis);
    points.push(p.x,p.y,p.z);
    const f=.94+.075*rng()+.025*cos(3*a+j*.36);
    colors.push(color.r*f,color.g*f,color.b*f);
    if(j<L){
     const i=first+j*N+k,m=first+j*N+(k+1)%N;
     indices.push(i,m,i+N,m,m+N,i+N)
    }
    if(k>0&&k<N-1){
     const end=first+L*N;
     indices.push(first,first+k+1,first+k,end,end+k,end+k+1)
    }
   }
  })
 }
 function bead(x,y,z,w,h,d,tint,n=10){
  loft([-.995,-.82,-.39,.18,.65,.91,.995].map(t=>{
   const r=Math.sqrt(1-t*t);return [x,y+t*h,z,w*r,d*r]
  }),tint,n,true)
 }
 function bake(mat){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices.slice());
  geo.computeVertexNormals();geo.computeBoundingSphere();
  unit(geo,X,plinth,Z,scale,scale,scale,0xffffff,turn,0,0,mat);
  points.length=indices.length=colors.length=0
 }
 // Supporting foot flat, trailing heel lifted. Build each shoe about its toe.
 function shoe(){
  loft([[0,.001,-.123,.049,.113],[0,.01,-.124,.054,.124],[0,.028,-.123,.058,.126],
   [0,.036,-.123,.054,.119]],shade,22,true);
  loft([[0,.022,-.124,.059,.127],[0,.029,-.124,.059,.127]],glint,22,true);
  loft([[0,.029,-.124,.057,.125],[0,.049,-.127,.056,.123],[0,.069,-.144,.051,.104],
   [0,.095,-.178,.046,.065],[0,.106,-.188,.039,.046]],shorts,20,true);
  for(let i=0;i<4;i++){
   const z=-.079-.015*i,y=.076+.0062*i;
   loft([[-.036,y-.013,z,.0032],[0,y+.003,z,.0038],[.036,y-.013,z,.0032]],glint,7)
  }
  for(const s of [-1,1])loft([[s*.056,.04,-.111,.003],[s*.053,.058,-.17,.005],[s*.037,.082,-.216,.003]],glint,7)
 }
 local(.178,0,.467,0,.105,0,shoe);
 local(-.265,-.008,-.283,.62,-.16,0,shoe);
 loft([[.157,.073,.282,.035,.042],[.156,.13,.279,.036,.038],[.159,.214,.273,.046,.046],
  [.164,.32,.249,.062,.066],[.169,.39,.25,.055,.057],[.163,.447,.266,.055,.053],
  [.163,.487,.27,.061,.059],[.154,.55,.23,.073,.078],[.135,.64,.159,.089,.094],[.11,.82,.05,.084,.085]],skin,16);
 loft([[-.237,.165,-.48,.035,.04],[-.23,.217,-.425,.035,.035],[-.217,.295,-.35,.048,.05],
  [-.203,.369,-.275,.061,.065],[-.187,.433,-.191,.054,.059],[-.177,.473,-.131,.054,.053],
  [-.169,.49,-.105,.06,.059],[-.153,.56,-.091,.066,.071],[-.132,.68,-.07,.091,.095],[-.104,.84,-.062,.09,.091]],skin,16);
 for(const [x,y,z] of [[.163,.478,.302],[-.173,.494,-.074]])bead(x,y,z,.041,.045,.028,skin);
 // Hemmed running shorts and the raised seam along each outside panel.
 for(const s of [-1,1]){
  const f=s>0;
  local(s*.134,f?.634:.648,f?.166:-.082,f?-.55:.139,0,s*.148,()=>{
   loft([[0,0,0,.102,.108],[0,.018,0,.11,.112],[0,.063,.005,.108,.111],[0,.155,.002,.119,.115],
    [0,.244,0,.106,.109],[0,.266,0,.081,.084]],shorts,18,true,.035);
   loft([[0,.008,0,.11,.113],[0,.018,0,.115,.117]],glint,18,true,.035);
   loft([[s*.106,.015,.026,.005],[s*.109,.097,.026,.007],[s*.11,.175,.03,.006],[s*.096,.231,.037,.003]],glint,7)
  })
 }
 loft([[0,.776,0,.127,.091],[0,.827,-.018,.189,.134],[0,.893,-.021,.197,.144],
  [0,.946,-.015,.177,.122],[0,.986,0,.157,.114]],shorts,20,true,.04);
 // The shirt pulls up on the torch side. Asymmetric creases converge towards
 // the opposite hip, leaving an uninterrupted silhouette from both approaches.
 loft([[0,.948,-.014,.176,.132],[.001,.97,-.014,.19,.132],[.002,1.014,-.011,.18,.124],
  [.007,1.086,-.002,.156,.105],[.009,1.169,.014,.164,.107],[.005,1.274,.034,.19,.124],
  [-.008,1.349,.048,.215,.13],[-.022,1.408,.054,.219,.108],[-.04,1.453,.061,.169,.084],
  [-.05,1.479,.069,.065,.06]],shirt,24,true,.036);
 for(let k=0;k<3;k++){
  const y=.97+.034*k;
  loft([[.141,y,.042,.001],[.089,y+.016,.092,.008],[.018,y+.044,.112,.01],
   [-.046,y+.059+.021*k,.098,.005],[-.113,y+.104+.033*k,.078,.001]],k===1?0xad733b:0xbc8143,8)
 }
 loft([[-.023,1.397,.062,.078,.077],[-.014,1.476,.085,.065,.065],[-.009,1.555,.093,.061,.065],
  [-.004,1.6,.097,.067,.069]],skin,16);
 for(const s of [-1,1]){
  loft([[-.012,1.313,.176,.008],[s*.046-.014,1.376,.172,.01],[s*.077-.017,1.424,.141,.012],
   [s*.084-.016,1.446,.112,.014],[s*.077-.013,1.465,.047,.013],[-.029,1.466,.016,.012]],trim,8)
 }
 // The left arm trails behind with relaxed separated fingers.
 loft([[.158,1.365,.033,.075,.084],[.228,1.334,-.004,.075,.076],[.301,1.264,-.064,.064,.068],
  [.362,1.206,-.107,.053,.06],[.411,1.151,-.137,.047,.043],[.458,1.126,-.161,.051,.053],
  [.523,1.078,-.205,.043,.045],[.612,1.012,-.267,.029,.03]],skin,15);
 loft([[.104,1.386,.043,.04],[.17,1.367,.027,.095],[.225,1.339,.001,.092],
  [.284,1.275,-.052,.087],[.302,1.262,-.064,.088]],shirt,18,false,.043);
 loft([[.286,1.274,-.054,.092],[.297,1.263,-.063,.093]],trim,18);
 local(.61,1.013,-.264,.39,.28,.97,()=>{
  loft([[0,-.108,0,.032,.016],[0,-.084,0,.044,.022],[0,-.047,0,.041,.025],[0,-.007,0,.028,.027],[0,.015,0,.027,.029]],skin,13,true);
  for(let j=0;j<4;j++){
   const u=(j-1.5)*.02,m=[.07,.081,.077,.059][j];
   loft([[u,-.087,0,.009],[u*1.08,-.109,0,.01],[u*1.28,-.098-.55*m,.006,.0087],
    [u*1.39,-.096-m,.017,.0073],[u*1.39,-.102-m,.02,.003]],skin,8)
  }
  loft([[-.019,-.014,0,.01],[-.041,-.052,.008,.016],[-.064,-.079,.014,.012],[-.068,-.102,.02,.007]],skin,9)
 });
 // Extended right arm, sleeve and hand wrapped around the tilted handle.
 loft([[-.159,1.411,.074,.069,.07],[-.221,1.48,.102,.079,.08],[-.277,1.571,.13,.064,.069],
  [-.329,1.661,.16,.055,.057],[-.35,1.712,.182,.047,.046],[-.368,1.773,.21,.054,.055],
  [-.405,1.871,.235,.042,.045],[-.441,1.982,.254,.032,.031],[-.446,2.014,.265,.032,.033]],skin,16);
 loft([[-.113,1.411,.056,.049],[-.193,1.43,.084,.09],[-.235,1.489,.109,.101],[-.276,1.569,.136,.084]],shirt,18,false,.047);
 loft([[-.266,1.548,.128,.094],[-.275,1.563,.134,.091]],trim,18);
 // Facial planes, with the chin tilted up towards the horizon.
 local(-.009,1.624,.124,-.167,-.134,.025,()=>{
  loft([[0,-.112,.047,.023,.033],[0,-.103,.035,.041,.054],[0,-.082,.016,.061,.074],
   [0,-.057,.003,.072,.085],[0,-.025,-.002,.08,.093],[0,.009,-.003,.082,.09],
   [0,.038,-.007,.086,.097],[0,.079,-.014,.079,.082],[0,.104,-.021,.051,.062],[0,.117,-.018,.016,.017]],skin,22,true);
  for(const s of [-1,1]){
   bead(s*.079,-.015,-.007,.013,.025,.014,shade);
   bead(s*.082,-.013,-.002,.01,.021,.011,skin);
   bead(s*.031,.001,.082,.018,.007,.006,0xd39248);
   bead(s*.029,.002,.087,.0062,.0061,.0029,deep);
   loft([[s*.01,.001,.087,.002],[s*.028,.007,.089,.0027],[s*.043,.005,.083,.002],[s*.054,.001,.073,.001]],shade,7);
   loft([[s*.009,.013,.09,.003],[s*.029,.022,.089,.006],[s*.046,.023,.081,.005],[s*.064,.014,.063,.002]],deep,8);
   loft([[s*.015,-.011,.086,.002],[s*.043,-.015,.076,.006],[s*.061,-.027,.054,.003]],skin,8)
  }
  loft([[0,-.044,.091,.012,.007],[0,-.035,.095,.017,.018],[0,-.029,.102,.011,.014],
   [0,.003,.088,.008,.01],[0,.022,.083,.012,.008]],glint,10,true);
  loft([[-.028,-.058,.082,.001],[0,-.061,.093,.003],[.026,-.057,.082,.001]],shade,7);
  loft([[-.021,-.062,.086,.001],[0,-.066,.093,.004],[.022,-.061,.086,.001]],skin,7);
  loft([[0,-.069,-.06,.053,.032],[0,-.01,-.052,.085,.063],[0,.052,-.035,.092,.094],
   [-.004,.098,-.024,.091,.104],[-.016,.122,-.039,.068,.072],[-.026,.139,-.047,.032,.042]],deep,18,true);
  for(let j=-4;j<=4;j++){
   const x=.018*j,h=.087-.003*j*j;
   loft([[x,h-.026,.065-.0025*j*j,.003],[x+.01,h+.003,.078-.002*j*j,.022,.017],
    [x+.003,h+.033,.044,.024,.026],[x-.012,h+.051,-.021,.024,.032],
    [x-.024,h+.039,-.091,.018,.019],[x-.025,h+.052,-.145,.001]],j%3===0?patina:0x6d4224,9)
  }
 });
 local(-.465,2.033,.283,.109,0,.159,()=>{
  loft([[0,-.238,0,.018],[0,-.226,0,.03],[0,-.202,0,.021],[0,.163,0,.028],
   [0,.201,0,.043],[0,.269,0,.093],[0,.287,0,.107],[0,.306,0,.106]],shade,20,true);
  for(const [y,r,h] of [[-.225,.031,.012],[.097,.032,.013],[.167,.038,.018],[.27,.102,.009],[.297,.116,.022]])
   loft([[0,y,0,r],[0,y+h,0,r]],trim,22,true);
  for(let i=0;i<10;i++){
   const a=i*TAU/10;
   loft([[.033*sin(a),.181,.033*cos(a),.004],[.059*sin(a),.228,.059*cos(a),.007],[.103*sin(a+.14),.283,.103*cos(a+.14),.011]],glint,7)
  }
  bead(.012,-.005,-.028,.046,.058,.033,skin);
  for(let i=0;i<4;i++){
   const y=.038-.023*i;
   loft([[.006,y,-.04,.013],[-.034,y,-.018,.015],[-.039,y,.013,.014],[-.016,y+.001,.034,.013],
    [.013,y+.002,.035,.011],[.026,y,.023,.007]],skin,9)
  }
  loft([[.032,-.045,-.021,.022],[.049,-.013,.007,.022],[.034,.019,.036,.016],[.004,.027,.046,.011]],glint,10)
 });
 bake(metal);
 // Copper-red outer tongues and a golden core form one frozen windblown flame.
 local(-.465,2.033,.283,.109,0,.159,()=>{
  loft([[0,.301,0,.066,.067],[.029,.373,-.003,.105,.077],[.054,.455,-.013,.091,.064,0xff6116],
   [.042,.531,-.028,.063,.038],[0,.592,-.036,.039,.023],[-.007,.655,-.042,.016,.011],[.036,.732,-.053,.001,.001]],0xe5380e,14,true,.134);
  loft([[-.029,.314,.027,.051,.051],[-.048,.405,.023,.07,.061],[-.094,.471,.013,.041,.031],
   [-.115,.515,-.01,.024,.022],[-.104,.581,-.029,.001]],0xff7014,11,true);
  loft([[0,.314,.044,.044,.028],[.008,.38,.077,.064,.034],[.048,.454,.072,.045,.027],
   [.069,.529,.047,.031,.021],[.051,.571,.008,.002]],0xffc62e,11,true);
  loft([[.08,.349,-.008,.026],[.134,.407,-.018,.048],[.165,.487,-.026,.017],[.145,.564,-.035,.001]],0xf44413,10,true);
  loft([[-.008,.32,.061,.021],[-.024,.366,.105,.027],[-.021,.414,.103,.018],[-.045,.465,.076,.001]],0xffef89,10,true)
 });
 bake(light);

 // Circular plaza, bush-hammered stone pedestal and concentric brass inlays.
 const granite=texture(384,192,(ctx,w,h)=>{
  ctx.fillStyle='#e2dfd9';ctx.fillRect(0,0,w,h);
  for(let i=0;i<18600;i++){
   ctx.fillStyle=['#fff9','#0024403b','#52605945','#fff7'][i%4];
   ctx.fillRect(w*rng(),h*rng(),.65+1.75*rng(),.6+1.28*rng())
  }
 });
 granite.repeat.set(4,1);
 const rock=new T.MeshPhongMaterial({map:granite,specular:0x494a49,shininess:18});
 const brass=new T.MeshPhongMaterial({specular:0xffe892,shininess:37});
 function drum(radius,y,h,tint,bevel=.016,mat=rock){
  const b=min(bevel,h*.45);
  const shape=[[0,y],[radius-b,y],[radius,y+b],[radius,y+h-b],[radius-b,y+h],[0,y+h]];
  const g=new T.LatheGeometry(shape.map(a=>new T.Vector2(...a)),48);
  const {position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
   if(i%shape.length>=4)uv.setXY(i,p.getX(i)*.33,p.getZ(i)*1.32);
   else uv.setY(i,p.getY(i)*1.32)
  }
  unit(g,X,0,Z,1,1,1,tint,0,0,0,mat)
 }
 drum(2.95,.025,.035,0xcbd6dc);
 drum(2.814,.053,.016,0x607179);
 drum(2.766,.066,.011,0xeff0e6);
 for(let j=0;j<24;j++){
  const a=j*TAU/24;
  box(X+sin(a)*2.076,.078,Z+cos(a)*2.076,.017,.004,1.34,0x959994,a)
 }
 drum(1.51,.074,.112,0x80868b);
 drum(1.41,.18,.093,0xd5d5cf);
 drum(1.287,.265,.091,0x4c575e);
 drum(1.21,.349,.057,0xbda266,.01,brass);
 drum(1.204,.398,.577,0x53565c,.036);
 drum(1.219,.966,.042,0xcba958,.009,brass);
 drum(1.277,1.005,.113,0xe0dad1);
 drum(1.215,1.114,.066,0x78634b);
 for(let i=-5;i<=5;i++){
  const z=i*.26;block(X,Z+z,2*Math.sqrt(1.47**2-z*z),.265)
 }
 // A small raised motif of two pages and a flame faces the approach.
 function crest(poly){
  const path=new T.Shape(poly.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(path,{depth:.065,bevelSize:.004,bevelThickness:.006,bevelSegments:1});
  unit(g,X+1.156*sin(turn),.643,Z+1.156*cos(turn),1,1,1,0xf2bf5c,turn,0,0,brass)
 }
 for(const s of [-1,1]){
  crest([[.009,-.144],[.006,-.098],[.176,-.023],[.266,-.021],[.224,-.081],[.164,-.081]].map(([x,y])=>[x*s,y]));
  crest([[.024,-.074],[.112,.008],[.193,.034],[.155,-.001]].map(([x,y])=>[x*s,y]))
 }
 crest([[-.012,-.068],[-.077,.033],[-.061,.107],[-.016,.148],[.03,.225],[.054,.166],[.021,.085],[.08,.125],[.064,.028]]);
 // Paired clipped flowerbeds leave the path towards the entrance open.
 for(const side of [-1,1]){
  const start=turn+side*PI/2-.765;
  for(const [ri,ro,y,h,tint] of [[1.49,1.952,.075,.127,0x767d7b],[1.47,1.972,.19,.052,0xe1dad0],[1.521,1.921,.234,.016,0x4c6543]]){
   const ring=[[ri,y],[ro,y],[ro,y+h],[ri,y+h],[ri,y]];
   unit(new T.LatheGeometry(ring.map(p=>new T.Vector2(...p)),24,start,1.53),X,0,Z,1,1,1,tint);
   if(y===.19)for(const a of [start,start+1.53]){
    box(X+sin(a)*1.721,.156,Z+cos(a)*1.721,.05,.167,.49,tint,a)
   }
  }
  for(let k=0;k<19;k++){
   const a=start+.05+k*.079;
   const x=X+1.72*sin(a),z=Z+1.72*cos(a);
   if(k%2===0)block(x,z,.395,.395);
   ball(x,.276,z,.181,.14,.231,k%2?0x4b7838:0x41733f,a,true);
   for(let j=-1;j<=1;j++){
    const q=a+.05*rng(),r=1.69+j*.117+.038*rng(),u=X+r*sin(q),v=Z+r*cos(q);
    unit(geoBall,u,.364,v,.051,.126,.058,k%3?0x6c993e:0x85b55a,q,1.04);
    const c=k%6<2?0xffc43d:j%2?0xe84535:0xff7751;
    ball(u,.415+.038*rng(),v,.067,.051,.063,c,q)
   }
  }
 }
 flush()
})();
