// The torch monument on the forecourt of the administration building.
// Two school pupils carved from white marble stand shoulder to shoulder and
// raise one torch between them: the girl keeps a book, the boy a rolled plan.
// Both wear a red scarf and the pair rests on a granite block, not a bare drum.
;(()=>{
 const {x:X,z:Z}=torchBase,turn=yawOf(byId.annex),plinth=1.18,scale=2;
 const V=T.Vector3,vec=(x,y,z)=>new V(x,y,z);
 let state=40217;
 const rng=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
 const marble=new T.MeshPhongMaterial({vertexColors:true,specular:0xc7cbcd,shininess:24});
 const flameMat=new T.MeshPhongMaterial({vertexColors:true,emissive:0xb4560f,specular:0xffdcab,shininess:40});
 const scarfMat=new T.MeshPhongMaterial({vertexColors:true,specular:0xa8412f,shininess:14});
 const stone=0xeae7de,skin=0xe2ddd1,hair=0xc7c2b6,cloth=0xdcd8cd,trouser=0xcbc6ba,
 shoe=0xb2aea4,paper=0xf0ebdd,scarf=0xbe2230,ink=0x8c887f;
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
 // A limb is a chain of cross sections; a sleeve is the first third of it.
 function arm(path,tint){
  const last=path.length-1;
  loft(path.map((p,i)=>[p[0],p[1],p[2],i<2?.062:i===last?.034:.05]),tint,13,false);
  const a=path[0],b=path[1];
  loft([[a[0],a[1],a[2],.072],[a[0]+(b[0]-a[0])*.45,a[1]+(b[1]-a[1])*.45,a[2]+(b[2]-a[2])*.45,.062]],cloth,13,false)
 }
 function hand(x,y,z,tint){
  bead(x,y,z,.042,.05,.032,tint,12);
  for(let j=0;j<3;j++){
   const u=(j-1)*.022;
   loft([[x+u,y-.028,z+.019,.011],[x+u*1.1,y-.06,z+.024,.0105],[x+u*1.2,y-.082,z+.019,.0085]],skin,7)
  }
 }
 // One pupil. The raised arm reaches for the torch, the free arm carries the
 // book or the rolled plan. The head keeps its eyes on the horizon.
 function student(o){
  const hx=o.x,outer=o.outer;
  local(hx,0,0,0,0,0,()=>{
   // legs and shoes, toes towards the front of the monument
   for(const s of [-1,1]){
    const lx=s*.058;
    loft([[lx,.004,.02,.046,.082],[lx,.024,.018,.05,.086]],shoe,14,true);
    loft([[lx,.026,.014,.049,.084],[lx,.052,.002,.044,.062]],shoe,12,true);
    if(o.skirt)loft([[lx,.03,0,.041,.043],[lx,.22,-.002,.038,.04],[lx,.4,-.004,.034,.036]],skin,12,true);
    else loft([[lx,.03,0,.054,.056],[lx,.26,-.002,.05,.052],[lx,.46,-.004,.047,.049],[lx,.62,-.006,.045,.047]],trouser,13,true);
   }
   const w=o.skirt?.66:.64;
   if(o.skirt){
    // pleated skirt over the bare legs
    loft([[0,.36,0,.142,.126],[0,.44,0,.135,.12],[0,.54,0,.112,.1],[0,.62,0,.088,.079],[0,.68,0,.079,.073]],cloth,26,true,.05);
   }else{
    loft([[0,.58,0,.09,.079],[0,.5,0,.096,.083],[0,.44,0,.094,.081]],trouser,18,true);
   }
   // shirt
   loft([[0,w,0,.084,.075],[0,w+.09,0,.095,.08],[0,w+.19,0,.101,.082],[0,w+.28,0,.102,.082],
    [0,w+.36,0,.097,.078],[0,w+.42,0,.087,.072]],cloth,20,true);
   // free arm, opened slightly away from the body
   const fx=outer*.085;
   arm([[fx,w+.36,0],[outer*.175,w+.14,.015],[outer*.215,w-.02,.035]],skin);
   hand(outer*.225,w-.06,.045,skin);
   if(o.book){
    local(outer*.225,w-.1,.062,.16,.2,.1,()=>{
     bead(0,0,0,.072,.086,.014,paper,16)
    });
   }else{
    const a=[outer*.225,w-.07,.04],b=[outer*.3,w+.02,.06];
    loft([[a[0],a[1],a[2],.021],[b[0],b[1],b[2],.021]],paper,12,false);
   }
   // raised arm, the inner one that grips the torch
   const rx=-outer*.085;
   if(o.high){
    arm([[rx,w+.36,0],[-.02,w+.62,.03],[.008,w+.9,.042]],skin);
    hand(.012,w+.96,.045,skin);
   }else{
    arm([[rx,w+.36,-.025],[.05,w+.6,-.05],[.022,w+.8,-.055]],skin);
    hand(.018,w+.86,-.055,skin);
   }
   // neck and head
   loft([[0,w+.38,0,.049,.053],[0,w+.48,0,.046,.05]],skin,14,true);
   local(0,w+.6,.004,.1,0,0,()=>{
    loft([[0,-.145,.004,.054,.062],[0,-.1,.008,.064,.075],[0,-.04,.006,.071,.084],[0,.03,.002,.069,.081],
     [0,.09,-.006,.055,.062],[0,.13,-.012,.029,.033]],skin,22,true);
    // hair cap, pushed back so the face stays open
    loft([[0,-.03,-.018,.075,.086],[0,.04,-.02,.075,.086],[0,.1,-.026,.055,.064],[0,.15,-.034,.024,.028]],hair,20,true);
    if(o.bun)loft([[0,.06,-.05,.055,.055],[0,-.04,-.1,.06,.055],[0,-.15,-.13,.04,.035]],hair,14,false);
    for(const s of [-1,1]){
     bead(s*.068,-.01,-.006,.018,.027,.016,skin,10);
     bead(s*.029,.02,.074,.012,.01,.009,ink,10);
     loft([[s*.013,.058,.074,.004],[s*.032,.065,.07,.007],[s*.054,.058,.058,.003]],hair,7);
     loft([[s*.009,.012,.08,.004],[s*.026,.02,.079,.006],[s*.043,.012,.071,.003]],ink,7);
     loft([[s*.011,-.047,.072,.003],[s*.028,-.052,.065,.005],[s*.045,-.048,.057,.003]],ink,7);
    }
    loft([[0,.015,.084,.009],[0,-.005,.093,.012],[0,-.028,.086,.008]],skin,10,true);
    loft([[0,-.064,.074,.007],[0,-.06,.083,.009],[0,-.052,.078,.007]],ink,9);
   })
  })
 }
 // The red scarf is carved separately so it can keep its own colour.
 function scarfOf(o){
  const w=o.skirt?.66:.64;
  local(o.x,0,0,0,0,0,()=>{
   bead(0,w+.4,.05,.036,.028,.022,scarf,12);
   loft([[0,w+.4,.048,.032,.015],[.014,w+.32,.06,.027,.013],[.02,w+.24,.068,.02,.011]],scarf,10,false);
   loft([[0,w+.4,.048,.032,.015],[-.015,w+.33,.06,.027,.013],[-.024,w+.26,.066,.02,.011]],scarf,10,false);
  })
 }
 student({x:-.14,skirt:true,bun:true,book:true,outer:-1,high:true});
 student({x:.14,skirt:false,bun:false,book:false,outer:1,high:false});
 scarfOf({x:-.14,skirt:true});
 scarfOf({x:.14,skirt:false});
 // The torch they share: a slim shaft, a flared cup and a frozen flame.
 local(.012,0,0,0,0,0,()=>{
  loft([[0,1.0,0,.03,.03],[0,1.1,0,.034,.034],[0,1.66,0,.031,.031],[0,1.74,0,.034,.034]],stone,13,true);
  loft([[0,1.72,0,.036,.036],[0,1.78,0,.066,.066],[0,1.86,0,.088,.088]],stone,17,true);
  loft([[0,1.0,0,.036,.036],[0,1.04,0,.041,.041]],stone,13,true);
 });
 bake(marble);
 // The flame keeps the pale stone of the sculpture with a warm glow.
 local(.012,0,0,0,0,0,()=>{
  loft([[0,1.83,0,.08,.08,0xf7d79a],[.014,1.96,0,.094,.09,0xfce3ae],[.008,2.12,-.006,.072,.068,0xffeccb],
   [0,2.26,-.014,.038,.036,0xfff3dd],[0,2.36,-.02,.008,.008,0xfff8ea]],0xffffff,16,true,.1);
  loft([[0,1.84,0,.062,.062,0xf6d292],[-.04,2.02,-.012,.052,.05,0xfce0a6],[-.062,2.2,-.024,.02,.02,0xffe9c2]],0xffffff,13,true);
  loft([[0,1.84,0,.062,.062,0xf6d292],[.042,2.04,.008,.05,.048,0xfce0a6],[.068,2.24,.014,.018,.018,0xffe9c2]],0xffffff,13,true);
 });
 bake(flameMat);

 // Speckled granite for the block and the paved apron in front of the doors.
 const granite=texture(384,192,(ctx,w,h)=>{
  ctx.fillStyle='#d3cbc0';ctx.fillRect(0,0,w,h);
  for(let i=0;i<18600;i++){
   ctx.fillStyle=['#fff8','#3a2e2438','#6b5c4c55','#fff6'][i%4];
   ctx.fillRect(w*rng(),h*rng(),.65+1.75*rng(),.6+1.28*rng())
  }
 });
 granite.repeat.set(4,1);
 const rock=new T.MeshPhongMaterial({map:granite,specular:0x494a49,shininess:18});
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
 // A square granite block, slightly tapered, carries the pair of pupils.
 function blocky(rb,rt,y,h,tint){
  const g=new T.CylinderGeometry(rt*.70711,rb*.70711,h,4);
  g.rotateY(PI/4);
  unit(g,X,y+h/2,Z,1,1,1,tint,turn,0,0,rock)
 }
 drum(2.95,.02,.04,0xdcd8ce);
 blocky(1.98,1.74,.04,1.09,0x8a7a68);
 blocky(1.84,1.8,1.13,.05,0xa89a88);
 block(X,Z,1.94,1.94);
 // Clipped beds on either side leave the path to the doors open.
 for(const side of [-1,1]){
  const start=turn+side*PI/2-.765;
  for(const [ri,ro,y,h,tint] of [[1.5,1.94,.06,.13,0x767d7b],[1.48,1.96,.19,.05,0xe1dad0],[1.53,1.91,.235,.016,0x4c6543]]){
   const ring=[[ri,y],[ro,y],[ro,y+h],[ri,y+h],[ri,y]];
   unit(new T.LatheGeometry(ring.map(p=>new T.Vector2(...p)),24,start,1.53),X,0,Z,1,1,1,tint);
   if(y===.19)for(const a of [start,start+1.53]){
    box(X+sin(a)*1.72,.15,Z+cos(a)*1.72,.05,.17,.49,tint,a)
   }
  }
  for(let k=0;k<19;k++){
   const a=start+.05+k*.079;
   const x=X+1.72*sin(a),z=Z+1.72*cos(a);
   if(k%2===0)block(x,z,.39,.39);
   ball(x,.27,z,.18,.14,.23,k%2?0x4b7838:0x41733f,a,true);
   for(let j=-1;j<=1;j++){
    const q=a+.05*rng(),r=1.69+j*.117+.038*rng(),u=X+r*sin(q),v=Z+r*cos(q);
    unit(geoBall,u,.358,v,.051,.126,.058,k%3?0x6c993e:0x85b55a,q,1.04);
    const c=k%6<2?0xffc43d:j%2?0xe84535:0xff7751;
    ball(u,.409+.038*rng(),v,.067,.051,.063,c,q)
   }
  }
 }
 flush()
})();
