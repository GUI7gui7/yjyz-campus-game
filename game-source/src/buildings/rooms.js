// Most pupils share a small library of reading poses. A batch belongs to a
// single classroom, so the rooms behind a solid wall can be skipped entirely.
const classmates=(()=>{
  const poses=new Map();
  function reader(seed,name){
    const key=name||seed+(name===undefined?0:12);
    if(!poses.has(key)){
      const m=name?makeFriend(name,true):makeStudent(seed,true);
      m.userData.pose(0,0,.77*seed);
      const body=m.children[0].children[0];
      body.rotation.x=.1+.037*(seed%3);
      body.children[0].rotation.x=seed%3?.36:.035;
      for(const arm of body.children.slice(1)){
        arm.rotation.x=-.57;
        arm.children[0].rotation.x=-1.46+(m.scale.y-1)*2.6
      }
      // A friend can turn to the player. Bake their seated body in a
      // single draw and keep only the independently moving head separate.
      if(name!==undefined){
        const head=body.children[0];
        body.remove(head);
        const pose=compilePupil(m);
        pose.mount=body.matrixWorld.clone();pose.head=head.geometry;
        pose.origin=head.position.clone();poses.set(key,pose)
      }else poses.set(key,compilePupil(m))
    }
    return poses.get(key)
  }
  function deskMate(seed,name,ix){
    const pose=reader(seed,name||''),m=new T.Mesh(pose.g,pose.material);
    const mount=new T.Group(),head=new T.Mesh(pose.head,pose.material);
    m.name=name||'';m.add(mount);mount.add(head);
    mount.matrixAutoUpdate=false;mount.matrix.copy(pose.mount);
    head.position.copy(pose.origin);head.receiveShadow=m.receiveShadow=true;
    m.userData.desk=ix;m.userData.head=head;
    m.userData.pose=t=>{
      const beat=t+ix*4.1;
      head.rotation.y=.15*sin(beat*.61)*cos(beat*.37);
      head.rotation.x=.161+.153*sin(beat*.53)+.019*sin(beat*1.8)
    };
    return m
  }
  function friends(home,senior,seat){
    const names=new Map();
    if(home){
      const mate=typeof character!=='undefined'&&character.sex?'小v':'阿杰';
      names.set(seat^1,mate);
      // Keep the same friends around the aisle when the player changes seats.
      const places=[12,14,20,21,10,18,22,11].filter(i=>i!==seat&&i!==(seat^1));
      for(const name of Object.keys(friendLooks))if(name!==mate)names.set(places.shift(),name)
    }
    if(senior)names.set([13,15,19].find(i=>i!==seat&&!names.has(i)),'大哥');
    return names
  }
  function prepare(home,senior,n,key){
    const seat=yearProfile().seat,names=friends(home,senior,seat);
    const room={n,x:ox,z:oz,static:[],actors:[]},rows=new Map();
    (target.userData.classes??=[]).push(room);
    function assign(ix,x,z){
      if(home&&ix===seat)return;
      const name=names.get(ix),seed=(key+ix*7+Math.floor(ix/8)*3)%12;
      // A visitor can listen from their usual seat in another classroom.
      // Reserve an articulated seat there so it can be vacated for the camera.
      if(name||ix===seat||ix===(seat^1)){
        const m=deskMate(seed,name,ix);
        m.position.set(ox+x,oy,oz+z);m.rotation.y=-PI/2;
        target.add(m);indoorPeople.push(m);room.actors.push(m);
        if(name){
          const accent=friendLooks[name]?.accent??0x364259;
          box(x+.205,.705,z,.04,.127,.301,accent);
          sign(name,x+.227,.705,z,.253,.109,'#fcfaec','#243748',PI/2);
          box(x-.564,.753,z+.216,.185,.055,.076,accent)
        }
        return
      }
      if(!rows.has(seed))rows.set(seed,[]);
      rows.get(seed).push([ox+x,oy,oz+z,ix])
    }
    function finish(){
      for(const [seed,seats] of rows){
        const {g,material}=reader(seed),mesh=new T.InstancedMesh(g,material,seats.length);
        mesh.receiveShadow=true;mesh.castShadow=false;
        seats.forEach(([x,y,z,i],j)=>{
          const matrix=new T.Matrix4().makeRotationY(-PI/2+.028*((i*5)%7-3));
          mesh.setMatrixAt(j,matrix.setPosition(x,y,z))
        });
        mesh.computeBoundingSphere();
        mesh.userData.seats=seats.map(v=>v[3]);mesh.userData.stays=seed%2===0;
        room.static.push(mesh);target.add(mesh)
      }
    }
    return {assign,finish}
  }
  function tick(period,partner,shown){
    if(!roomLayer?.userData.classes)return;
    const b=activeB,n=roomAt(b),sat=typeof listening!=='undefined'&&listening.active();
    const x=localX(b,P.x),z=localZ(b,P.z),seat=sat?yearProfile().seat:-1;
    const slot=now(),lesson=period===1||time>=slot.a&&byId[slot.place]?.kind==='school'&&!isRecess(slot);
    for(const room of roomLayer.userData.classes){
      const here=room.n===n,sitting=here&&sat,full=sitting||lesson;
      const visible=(here||!n&&dist(room.x-b.x,room.z-b.z,x,z)<12)&&(full||period!==6);
      for(const m of room.static){
        m.count=full?m.userData.seats.length:Number(m.userData.stays);
        m.visible=visible&&m.count>0
      }
      for(const m of room.actors){
        m.visible=visible&&(sitting||m.name!==partner)&&!(sitting&&m.userData.desk===seat)
          &&(full||m.name!=='大哥'&&period!==3&&period!==4);
        if(!m.visible)continue;
        if(m.name)shown.add(m.name);
        m.userData.pose(gameSec)
      }
    }
  }
  return {prepare,tick}
})();

// All coordinates are local to the room. Furniture faces +Z before rotation.
function furnish(kind,n,floor,id) {
  const P=Math.PI,R=P/2,sides=[-1,1],oak=0xd4a16b,lightWood=0xeac394,
    iron=0x6a8192,steel=0xb3c3cc,ink=0x253f51,white=0xf2f4ec,blue=0x357faf,
    teal=0x327d79,chalk=0x204e48,black=0x1b3342;
  const paints=[0x4487ac,0xe6bb56,0x549886,0xce6d51,0x8793be,0xe1ae8a,0x85bfc2];
  const key=Array.from(String(id)).reduce((a,c)=>(a*31+c.charCodeAt(0))%977,floor*5+n*17);
  let state=key+1024;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const color=()=>paints[Math.floor(random()*paints.length)];
  let pupil=key%32;
  const read=(x,z,a)=>sit((pupil+=7)%32,x,z,a);
  function reserve(x,z,w,d) {
    block(x,z,w,d);
    if(typeof contact==='function')contact(x,z,w*1.36+.32,d*1.36+.32,.008);
  }
  function cooling() {
    box(0,3.203,-4.172,1.658,.413,.325,0xeef4f5);
    box(0,3.104,-3.997,1.487,.092,.032,0x657d88);
    box(0,3.091,-3.978,1.481,.022,.031,0xc1d6dc);
    box(.577,3.267,-4.002,.094,.029,.023,0x48c28c);
    box(1.055,3.188,-4.288,.489,.049,.058,0xc3d1ce);
  }
  function local(x,z,a) {
    const c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
    return (i,y,j,w,h,d,col,rot=0)=>box(x+c*i+s*j,y,z-s*i+c*j,w,h,d,col,a+rot);
  }
  function table(x,z,w,d,h=.74,top=lightWood) {
    box(x,h-.03,z,w,.06,d,top);
    for(const i of sides) for(const j of sides)
      box(x+i*(w/2-.08),h/2-.03,z+j*(d/2-.08),.055,h-.06,.055,iron);
    reserve(x,z,w,d);
  }
  function chair(x,z,a,col=blue) {
    const b=local(x,z,a);
    for(const i of sides) {
      b(i*.168,.21,.158,.032,.42,.032,iron);
      b(i*.168,.383,-.158,.032,.766,.032,iron);
    }
    b(0,.412,0,.42,.056,.418,col);
    b(0,.727,-.186,.424,.19,.047,col);
  }
  function pages(x,y,z,a=0) {
    box(x,y+.009,z,.343,.017,.238,color(),a);
    const c=.081*Math.cos(a),s=.081*Math.sin(a);
    for(const i of sides)box(x+i*c,y+.022,z-i*s,.155,.012,.221,0xfff9e5,a);
  }
  function pile(x,y,z,num=3) {
    for(let i=0;i<num;i++) {
      const a=.23*random()-.11;
      box(x,y+.046*i+.017,z,.251,.034,.325,white,a);
      box(x,y+.046*i+.04,z,.265,.012,.337,color(),a);
    }
  }
  function plant(x,z,y=0,k=1) {
    box(x,y+.164*k,z,.342*k,.328*k,.342*k,0xd9ccb0);
    box(x,y+.312*k,z,.392*k,.078*k,.392*k,0xf5ede0);
    box(x,y+.35*k,z,.337*k,.027*k,.337*k,0x654733);
    for(let i=0;i<8;i++) {
      const a=i*2.4,r=.024*i*k,h=(.61-i*.048)*k;
      box(x+r*Math.sin(a),y+.346*k+h*.5,z+r*Math.cos(a),.145*k,h,.118*k,
        [0x417e55,0x78a45b,0x3d9474][i%3],a);
    }
    if(!y)reserve(x,z,.41*k,.41*k);
  }
  function notice(title) {
    const b=local(4.31,.01,-R);
    b(0,1.81,.007,3.82,1.54,.098,oak);
    b(0,1.81,.059,3.72,1.44,.016,0xd4e4df);
    sign(title,4.232,2.328,.01,2.07,.29,'#277d78','#fffceb',-R);
    for(let i=0;i<6;i++) {
      const u=(i-2.5)*.57;
      b(u,1.634,.071,.427,.72,.02,white);
      b(u,1.867,.09,.351,.116,.02,color());
      for(let j=0;j<4;j++)b(u,1.718-j*.083,.09,.266+random()*.079,.019,.009,0x91a7ac);
    }
  }
  function board(title,formula) {
    const b=local(-4.31,0,R);
    b(0,1.79,.007,5.38,1.51,.098,steel);
    b(0,1.79,.061,5.27,1.401,.02,chalk);
    b(0,1.05,.09,5.42,.05,.163,iron);
    b(1.71,1.113,.13,.197,.072,.094,oak);
    for(let k=0;k<4;k++) b(-1.93+k*.23,1.093,.114,.109,.03,.032,k%2?white:0xf5d795);
    b(1.48,1.8,.079,.016,1.35,.009,0x99c3ae);
    sign(title,-4.246,2.946,0,3.89,.39,'#f7f2e2','#ab4234',R);
    sign(formula,-4.222,1.932,.59,3.18,.333,null,'#f3f2d6',R);
    sign('值日生',-4.221,2.207,-2.054,.706,.236,null,'#f6dd9e',R);
    for(let k=0;k<3;k++) b(2.061,1.894-k*.21,.079,.58-k*.046,.015,.012,0x8ab3a0);
    b(-.56,1.658,.079,2.49,.02,.008,0xc1cfa7);
    b(0,.483,.927,1.31,.927,.54,0xb38155);
    b(0,.503,1.202,1.128,.686,.032,oak);
    b(0,.975,.927,1.49,.081,.681,lightWood);
    b(0,.06,.927,1.39,.12,.59,0x936843);
    pages(-3.385,1.016,.235,R);
    pile(-3.38,1.016,-.419,2);
    reserve(-3.383,0,.697,1.5);
  }
  function lockers(side,z,units=4) {
    const b=local(3.957*side,z,-side*R);
    b(0,1.01,0,units*.483,2.02,.62,0x849ba5);
    for(let j=0;j<2;j++)for(let i=0;i<units;i++){
      const x=(i-(units-1)/2)*.483,y=.535+j*.975;
      b(x,y,.32,.466,.952,.047,j?0xd9e5e4:0xc0d5db);
      b(x-.154,y,.355,.046,.131,.031,iron);
      b(x,y+.309,.351,.204,.061,.017,white);
      for(let k=0;k<2;k++)b(x,y-.329+k*.05,.351,.26,.016,.014,0x8198a4);
    }
    reserve(3.941*side,z,.686,units*.483);
  }
  if(kind==='school') {
    const own=typeof formName==='function'&&isHomeRoom(byId[id],floor,n),hom=own?yearProfile():null;
    board(own?formName(hom):isBrotherClass(byId[id],floor,n)?'高三（10）班':'志　爱　勤　礼　洁',['学而不思则罔　思而不学则殆','sin²α ＋ cos²α ＝ 1','Knowledge is power.','实践是认识的基础'][key%4]);
    notice('学　习　园　地');
    // Forty seats in paired desks. Keep the cross aisle at x=0 open.
    const attendance=classmates.prepare(own,isBrotherClass(byId[id],floor,n),n,key);
    let i=0;
    for(const x of [-2.41,-1.32,.99,2.08,3.17])for(const z of [-2.97,-.99,.99,2.97]) {
      reserve(x+.222,z,.97,1.3);
      for(const s of sides) {
        const t=z+s*.333;
        box(x,.701,t,.481,.048,.647,lightWood);
        box(x-.072,.622,t,.315,.104,.582,0x718c9f);
        for(const d of sides) {
          box(x,.338,t+d*.268,.059,.676,.043,iron);
          box(x,.035,t+d*.268,.413,.059,.054,iron);
        }
        chair(x+.486,t,-R);
        const ix=i++,me=own&&ix===hom.seat;
        if(me){pages(x,.725,t,-R);box(x,.756,t+.16,.15,.015,.024,0x198380);box(x+.231,.74,t,.02,.034,.62,0x119088)}
        else if(random()<.78) pages(x,.725,t,-R+random()*.163);
        else {
          box(x,.75,t,.31,.05,.212,color(),.09);
          box(x,.795,t,.29,.039,.20,white,-.04);
        }
        attendance.assign(ix,x+.486,t);
      }
    }
    attendance.finish();
  } else if(kind==='dorm') {
    
    // Straight central aisle between the two bunk rows. Side walls follow all the way to the balcony.
    for (const dir of sides) {
      const x=dir*2.114;
      box(x,1.834,.012,.128,3.674,8.96,0xf2f0df);
      box(dir*2.042,.087,1.58,.028,.174,5.72,0x899796);
      block(x,.012,.128,8.96);
      box(dir*2.041,1.021,-2.917,.021,1.986,2.948,0xe1e9e4);
    }
    const fabric=[0x6197b8,0x68a89e,0x738fba,0x91b9c4,0xcb9589,0x6587a0];
    for(const s of sides) {
      for(const z of [-.11,3.10]) {
        const b=local(s*1.46,z,-s*R);
        reserve(s*1.403,z,1.27,2.142);
        for(const i of sides)for(const j of sides)b(i*1.021,1.433,j*.524,.059,2.866,.059,iron);
        for(const i of sides) {
          b(0,2.84,i*.525,2.063,.043,.04,steel);
          b(i*1.02,2.84,0,.043,.043,1.055,steel);
        }
        for(const y of [.414,1.703]) {
          const c=fabric[Math.floor(random()*fabric.length)];
          b(0,y-.046,0,2.05,.092,1.065,iron);
          b(0,y+.051,0,2,.102,.998,0xf0f1e9);
          b(-.738,y+.169,-.021,.374,.137,.697,white);
          b(.294,y+.132,0,1.378,.064,.964,c);
          b(-.313,y+.162,0,.167,.038,.97,0xdbe9e2);
          b(.735,y+.249,0,.431,.181,.825,c);
          b(-1.017,y+.28,0,.05,.05,1.039,iron);
          b(1.019,y+.28,0,.05,.05,1.039,iron);
          if(y>1) {
            b(-.27,y+.388,.519,1.503,.057,.055,steel);
            b(-.27,y+.258,.519,1.503,.037,.041,steel);
            for(const i of [-.465,.473]) b(i,y+.186,.52,.038,.395,.045,steel);
          }
        }
        for(const i of [.542,.962])b(i,.91,.603,.051,1.816,.054,steel);
        for(let i=0;i<5;i++)b(.753,.267+.311*i,.601,.435,.04,.086,iron);
      }
    }
    // Roommates sit on the back bunks, leaving the narrow aisle clear.
    for(const s of sides){
      sit((id==='d2'?1:0)+2*((n+floor+(s>0?5:0))%14),s*1.04,-.15,-s*R,.196);
      const pack=s*1.75;
      box(pack,2.295,1.51,.302,.351,.402,paints[(n+floor+s)%paints.length]);
      box(pack,2.32,1.51,.33,.026,.42,ivory);
      box(s*1.438,2.304,1.22,.102,.36,.102,teal);
      box(s*1.438,2.499,1.22,.089,.031,.089,white)
    }
    // Two beds and one four-door cabinet against each wall.
    for(const s of sides){
      const front=s*1.194,cz=1.496;
      reserve(s*1.623,cz,.861,.998);
      box(1.623*s,1.051,cz,.82,2.09,.995,0x576d79);
      box(1.623*s,2.11,cz,.868,.06,1.038,0xe4ebeb);
      for(let level=0;level<2;level++)for(const dz of sides){
        const y=.562+1.005*level,z=cz+.245*dz;
        box(front,y,z,.041,.979,.473,0xdbe3df);
        box(front-s*.026,y+.18,z-dz*.133,.036,.175,.035,ink);
        for(let k=0;k<3;k++)box(front-s*.024,y-.27+.046*k,z,.015,.019,.237,0x728386);
        box(front-s*.027,y+.309,z,.012,.078,.186,level?0x429282:0x5078a2)
      }
    }
    // Inset balcony, left and right utilities alternate across the corridor.
    const hand=n%2?-1:1;
    const panel=(x,y,z,w,h,d,c)=>box(hand*x,y,z,w,h,d,c);
    const occupied=(x,z,w,d)=>block(hand*x,z,w,d);
    const ceramic=0xe6ebe6,lining=0xb8ccc9,door=0x599a9a,chrome=0x71838b;
    panel(0,.023,-2.927,4.1,.044,3.013,0x9baead);
    for(let j=-3;j<=3;j++)for(let k=0;k<6;k++)
      panel(j*.585,.047,-1.674-k*.498,.577,.012,.489,(j+k)%3?0xc9d8d5:0xccdcd9);
    for(const s of sides){
      panel(s*1.492,1.79,-1.362,1.155,3.62,.097,ceramic);
      occupied(s*1.492,-1.362,1.155,.105);
      panel(s*.924,1.354,-1.36,.096,2.71,.163,0x41636b);
      panel(s*1.49,.582,-1.307,1.12,.061,.049,0x90b8b3);
      panel(s*1.49,.657,-1.307,1.12,.035,.044,0x90b8b3);
      if(s===1){
       panel(1.49,1.828,-1.304,.91,1.67,.052,0x95c8ce);
       for(let k=0;k<3;k++)panel(1.035+k*.455,1.828,-1.267,.057,1.74,.049,0x507279);
       for(let k=0;k<3;k++)panel(1.49,1+k*.84,-1.257,.95,.061,.069,0x507279)
      }
    }
    panel(0,3.168,-1.36,2,1.02,.105,ceramic);panel(0,2.687,-1.36,1.92,.094,.146,0x43626a);
    panel(0,.046,-1.36,1.92,.092,.18,0x8d9e9b);
    // Single continuous wash counter with inset basins. The long shelf has two open levels.
    occupied(1.695,-2.896,.71,2.646);
    panel(1.997,1.64,-2.918,.087,3.27,2.89,lining);
    for(let z of [-4.16,-2.89,-1.65])panel(1.71,.417,z,.63,.813,.098,ceramic);
    panel(1.705,.785,-2.902,.682,.108,2.671,ceramic);
    panel(1.392,.901,-2.902,.09,.153,2.69,white);
    panel(1.962,.891,-2.902,.154,.168,2.69,white);
    for(let z of [-4.164,-2.902,-1.642])panel(1.691,.894,z,.568,.158,.141,white);
    for(let z of [-3.536,-2.246]){
      panel(1.666,.852,z,.459,.023,1.105,0x9fc6c6);
      post(hand*1.719,.875,z,.056,.026,chrome);
      panel(1.876,1.112,z,.069,.336,.066,chrome);
      panel(1.751,1.286,z,.329,.068,.067,chrome);
      panel(1.614,1.235,z,.062,.077,.061,chrome);
      panel(1.835,1.157,z,.04,.048,.247,steel);
      post(hand*1.715,.414,z,.051,.741,steel)
    }
    panel(1.931,2.154,-2.935,.049,1.153,2.677,0x456572);
    for(let z of [-4.27,-1.60])panel(1.756,2.165,z,.379,1.224,.048,0xd9e4dc);
    for(let y of [1.59,2.16,2.73]){
     panel(1.751,y,-2.935,.391,.059,2.72,0xf0f0e3);
     panel(1.568,y+.038,-2.935,.028,.055,2.73,teal)
    }
    // Two outward-facing stalls. The back one has a squat pan and a shower.
    for(let z of [-4.363,-2.91]){
      panel(-1.424,1.334,z,1.255,2.626,.107,ceramic);occupied(-1.424,z,1.255,.107)
    }
    for(const z of [-2.16,-3.64]){
      panel(-1.992,1.325,z,.09,2.63,1.39,ceramic);
      for(let side of sides){
        panel(-.86,1.288,z+.573*side,.124,2.55,.271,door);
        occupied(-.86,z+.573*side,.135,.271)
      }
      panel(-.86,2.462,z,.122,.306,1.446,door);
      panel(-1.407,1.188,z+.56,.992,2.224,.061,0x86b7b6);
      occupied(-1.407,z+.56,.992,.074);
      panel(-1.786,1.06,z+.51,.193,.06,.06,chrome);
      panel(-1.934,1.587,z,.044,1.584,.047,chrome);
      panel(-1.758,2.363,z,.406,.047,.047,chrome);
      post(-1.581*hand,2.302,z,.116,.078,chrome);
      post(-1.581*hand,2.255,z,.096,.019,steel);
      panel(-1.838,1.069,z,.167,.085,.38,chrome);
      panel(-1.577,.071,z+.39,.138,.023,.138,chrome);
      for(let i=0;i<3;i++)panel(-1.622+.046*i,.087,z+.39,.02,.006,.116,ink);
      for(let k=0;k<6;k++)panel(-1.94,.36+.346*k,z,.011,.012,1.37,0xb1cac5)
    }
    const panZ=-3.64;
    panel(-1.394,.087,panZ,.757,.085,.584,white);
    panel(-1.393,.135,panZ,.552,.015,.253,0x83a5ac);
    panel(-1.74,.207,panZ,.099,.221,.46,ceramic);
    for(const side of sides)for(let k=0;k<12;k++)panel(-1.679+k*.052,.141,panZ+side*.207,.017,.023,.114,0xd2dcd7);
    panel(-1.851,.553,panZ,.183,.357,.422,white);
    panel(-1.784,.352,panZ,.208,.08,.076,chrome);
    panel(.63,3.365,-2.935,.25,.074,2.04,ivory);
    lightbar(.63*hand,3.315,-2.935,.216,.04,1.921);

  } else if(kind==='flat') {
    cooling();
    const x=-2.629,z=-2.922;
    reserve(x,z,2.036,2.388);
    box(x,.218,z,2,.434,2.298,oak);
    box(x,.602,-4.088,2.041,1.204,.137,0xa37355);
    box(x,.523,z,1.985,.181,2.257,white);
    for(const s of sides)box(x+s*.438,.694,-3.645,.72,.162,.407,0xfff8e8);
    box(x,.674,-2.559,2.021,.148,1.585,0x81afad);
    box(x,.738,-3.13,2.037,.094,.244,0xd2e6dd);
    lockers(-1,-.262,4);
    table(2.31,-3.688,2.24,.822);
    pages(2.351,.74,-3.609);
    chair(2.31,-2.97,P,teal); reserve(2.31,-2.97,.491,.49);
    plant(3.059,-3.697,.74,.483);
    pile(1.624,.74,-3.717,4);
    box(3.483,.234,1.193,1.118,.423,2.973,0x668f98);
    box(3.962,.633,1.193,.237,.797,2.974,0x719da4);
    for(const s of sides){
      box(3.39,.493,1.193+s*.629,.951,.146,1.214,0x8bb9b7);
      box(3.62,.756,1.193+s*.938,.221,.462,.488,s<0?0xe7b675:0xf1e6ce);
      box(3.424,.593,1.193+s*1.371,1.03,.342,.206,0x769fa3);
    }
    reserve(3.487,1.193,1.121,2.973);
    table(1.737,1.195,.926,1.622,.447,oak);
    pile(1.625,.447,.858,2);
    plant(1.724,1.681,.447,.487);
    plant(-3.642,3.612,0,1.274);
    table(-3.717,2.169,.649,1.839,.671);
    box(-3.76,1.266,2.17,.083,1.016,1.718,ink);
    box(-3.707,1.266,2.17,.027,.963,1.65,black);
    box(-3.76,.737,2.17,.39,.137,.374,iron);
  } else if(kind==='lab') {
    board('观　察　·　实　验　·　探　究',['F ＝ m a','2 H₂ ＋ O₂ → 2 H₂O','观察植物细胞','数据的采集与分析'][(n-1)%4]);
    for(const x of [-1.725,1.823])for(const z of [-1.818,1.818]) {
      box(x,.357,z,1.223,.714,2.386,0xcbdde0);
      box(x,.747,z,1.326,.085,2.496,ink);
      reserve(x,z,1.326,2.496);
      for(const i of sides) {
        for(let j=-1;j<=1;j++){
          box(x+i*.623,.391,z+j*.767,.033,.59,.745,0xe7efeb);
          box(x+i*.648,.591,z+j*.767,.026,.046,.228,iron);
        }
        chair(x+.953,z+i*.52,-R,teal);
        reserve(x+.953,z+i*.52,.45,.45);
        if(i<0)read(x+.953,z+i*.52,-R);
      }
      box(x-.188,.793,z-.809,.579,.022,.544,steel);
      box(x-.188,.808,z-.809,.492,.016,.456,black);
      box(x-.552,.981,z-.786,.043,.391,.045,steel);
      box(x-.457,1.161,z-.786,.22,.04,.045,steel);
      box(x-.358,1.124,z-.786,.043,.086,.045,steel);
      if(n===1) {
        // Optics bench, lens mounts and a small power supply.
        box(x-.194,.828,z+.239,.227,.078,1.437,steel);
        for(const t of [-.37,.053,.435,.841]){
          box(x-.193,.889,z+t,.273,.048,.138,iron);
          box(x-.193,1.015,z+t,.036,.226,.029,black);
          box(x-.193,1.191,z+t,.248,.221,.044,black);
          box(x-.193,1.191,z+t,.195,.167,.049,t<0?0xffe190:0x84bfd1);
        }
        box(x+.259,.942,z-.567,.376,.306,.472,0xc2d4d4);
        box(x+.452,1.006,z-.567,.021,.111,.316,ink);
        for(const i of sides)box(x+.46,.878,z-.567+i*.109,.046,.054,.056,i===1?0xcf4b3b:ink);
      } else if(n===2) {
        box(x-.325,.826,z+.427,.379,.079,.557,iron);
        box(x-.412,1.163,z+.428,.038,.693,.035,steel);
        box(x-.283,1.293,z+.428,.299,.036,.032,steel);
        box(x-.159,1.233,z+.428,.063,.26,.068,0xcee8ef);
        box(x-.159,1.032,z+.428,.179,.159,.188,0x48a5be);
        for(const i of sides)box(x+.108,.894+i*.078,z-.128,.217,.036,.49,oak);
        for(let j=0;j<4;j++){
          box(x+.106,.904,z-.294+j*.113,.077,.174,.081,color());
          box(x+.106,1.039,z-.294+j*.113,.077,.106,.081,white);
        }
      } else if(n===3) {
        // A microscope, specimen tray and potted sample.
        box(x,.839,z+.167,.368,.102,.337,white);
        box(x-.125,1.043,z+.167,.094,.363,.1,0xa8bbc1);
        box(x+.018,.993,z+.167,.262,.038,.263,ink);
        box(x-.07,1.224,z+.167,.179,.087,.109,white);
        box(x,1.268,z+.167,.076,.333,.104,ink);
        box(x,1.443,z+.167,.083,.055,.113,black);
        box(x,1.176,z+.09,.059,.065,.062,iron);
        plant(x-.192,z+.835,.793,.558);
        box(x+.386,.81,z-.51,.3,.051,.366,white);
        for(let i=0;i<3;i++)box(x+.386,.841,z-.608+i*.085,.199,.018,.067,0x63a2a6);
      } else for(const i of sides) {
        const t=z+i*.501;
        box(x,.81,t,.283,.051,.427,steel);
        box(x-.048,.99,t,.097,.348,.076,iron);
        box(x-.069,1.248,t,.071,.481,.648,black);
        box(x-.027,1.248,t,.022,.42,.58,0x3c80a1);
        box(x+.241,.804,t,.167,.034,.432,iron);
      }
      if(n<=3)pages(x+.397,.791,z+.654,R);
    }
    notice('实　验　记　录');
  } else if(kind==='lib'&&floor===2&&n===1) {
    sign('学 生 美 术 作 品 展',0,3.088,-4.202,4.653,.559,'#284e55','#f6efcb');
    for(const s of sides){
      const x=s*4.152;
      for(let q=0;q<3;q++){
        const z=(q-1)*2.74,dir=s<0?0:3;
        box(x,1.804,z,.153,1.877,2.352,oak);
        box(x-s*.086,1.804,z,.029,1.724,2.2,white);
        box(x-s*.11,1.804,z,.025,1.42,1.916,paints[dir+q]);
        ball(x-s*.138,2.1,z-.428,.025,.204,.204,0xffdf9e,0,true);
        for(let j=-3;j<=3;j++){
          const h=.482+.314*sin(j*.98+q*1.78+s);
          box(x-s*.163,1.1+h*.5,z+j*.258,.019,h,.259,0x28565b)
        }
      }
      table(s*1.965,.2,.66,2.54,.46,oak);
      plant(3.62*s,-3.63);
    }
  } else if(kind==='lib' && floor===3) {
    // Warm timber, dark seats with red fabric borders, a recessed screen
    // and a panel desk in front of the stage wall.
    const warm=0xeaceab,dark=0x30272b,rose=0x91383a;
    box(-4.292,1.736,0,.107,3.463,8.51,0x876656);
    for(let j=-3;j<=3;j++)for(let t=0;t<3;t++)
      box(-4.22,.593+t*1.145,j*.758,.061,1.125,.741,warm);
    box(-4.156,2.167,0,.099,1.816,3.58,dark);
    box(-4.097,2.167,0,.032,1.726,3.47,0xfffbf9);
    sign('一 中 大 讲 坛',-4.073,2.175,0,1.887,.315,null,'#6e4541',R);
    sign('阳江市第一中学学术报告厅',-4.073,3.218,0,5.253,.237,'#211a20','#fc7561',R);
    box(-3.119,3.403,0,1.922,.163,8.178,0xe8d2be);
    box(-3.041,3.309,0,1.271,.04,6.428,0xffebbf);
    box(-2.33,3.309,0,.072,.045,6.551,0xfff7cf);
    box(-3.583,.093,0,1.461,.186,8.317,0x714d44);
    box(-3.583,.204,0,1.493,.036,8.353,0x946e5b);
    reserve(-3.584,0,1.475,8.31);
    box(-3.391,.613,0,.461,.782,4.373,0xc89a70);
    box(-3.379,1.004,0,.516,.060,4.415,0xe2bb95);
    box(-3.154,.714,0,.023,.382,4.30,0xd9ac87);
    for(let j=0;j<6;j++){
      const z=(j-2.5)*.706;
      box(-3.884,.919,z,.107,.651,.448,dark);
      box(-3.768,.662,z,.326,.105,.435,dark);
      box(-3.361,1.063,z,.111,.042,.085,dark);
      box(-3.391,1.135,z,.016,.155,.02,dark,0,0,.486);
      box(-3.432,1.208,z,.07,.039,.041,dark);
    }
    for(let x of [-1.438,1.438]){
      box(x,3.376,0,.115,.074,8.14,0xfff0cd);
      for(const z of [-2.874,-1.23,1.23,2.874])box(x,3.33,z,.162,.042,.15,0xfffaf1)
    }
    box(.194,3.145,0,.049,.503,.05,dark);
    box(.183,2.891,0,.365,.166,.401,dark);
    box(-.008,2.884,.083,.065,.093,.094,0x97b0ba);
    for(const z of [-2.277,0,2.277]){
      box(-3.003,.291,z,.223,.156,1.127,0x4e5840);
      for(let j=0;j<11;j++){
        const h=.417+.026*(j%3);
        box(-3.011,h,z+(j-5)*.1,.132,.14,.161,j%3?0x727a4e:0x425634,j*.686);
        box(-2.965,h+.061,z+(j-5)*.1,.093,.107,.109,[0xffe4ce,0xfffcf3,0xf5bba7][j%3],j*.57)
      }
    }
    for(const s of sides) {
      // Acoustic panelling leaves the corridor's centre doorway clear.
      for(let j=0;j<8;j++){
        if(s>0&&(j===3||j===4))continue;
        const x=(j-3.5)*1.08,z=s*4.052;
        box(x,1.762,z,1.08,3.516,.062,0x866654);
        for(let m=0;m<3;m++)box(x,.628+m*1.119,z-s*.048,1.06,1.099,.038,m===1?0xd9b89b:0xe1c4a8);
        box(x,.082,z-s*.062,1.078,.161,.057,0x815a47)
      }
      box(-4.155,1.746,s*3.406,.184,3.33,1.497,0x835537);
      for(let j=0;j<10;j++)box(-4.065,1.781,s*(2.695+j*.089),.044,3.121,.056,0xbd906e);
      for(let j=0;j<3;j++){
        box(-3.782,2.51+j*.201,s*3.818,.311,.189,.461,dark);
        box(-2.734,3.245,s*(1.117+.536*j),.138,.12,.121,dark,0,0,.342)
      }
      box(-3.93,1.744,s*3.822,.252,3.336,.691,0xc8a887);
    }
    box(-3.518,.694,3.21,.417,.944,.538,0xd8ac7d);
    box(-3.518,1.18,3.21,.486,.076,.67,0xeac497);
    let i=0;
    for(const x of [-2.214,-1.105,.994,2.103,3.212]) for(const s of sides) {
      reserve(x,s*2.052,.711,3.019);
      for(let j=0;j<4;j++){
        const z=s*(.948+j*.728);
        box(x,.196,z,.298,.389,.188,dark);
        box(x,.383,z,.513,.112,.593,rose);
        box(x+.228,.709,z,.122,.736,.599,rose);
        box(x+.298,.766,z,.046,.576,.554,0x292633);
        for(const t of sides){
          box(x,.374,z+t*.312,.472,.292,.053,rose);
          box(x,.536,z+t*.315,.482,.049,.061,dark)
        }
        if([3,14,26,35].includes(i++))read(x-.017,z,-R);
      }
    }
  } else if(kind==='lib') {
    readingRoom(n,floor,read);
  } else if(kind==='food') {
    // The four serving bays share a tiled floor, a continuous ceiling and a
    // view across the whole hall. Keep the door-to-counter aisle unobstructed.
    const first=id==='food2',jade=0x138995,red=0xc33235,silver=0xb8bec0,
      frame=0x404c54,light=0xf8f4e8,fanBlack=0x343536;
    const cache=furnish.dining??={people:new Map(),menus:new Map()};
    if(!cache.tiles){
      cache.tiles=new T.MeshLambertMaterial({map:texture(768,768,(c,w)=>{
        c.fillStyle='#aca79b';c.fillRect(0,0,w,w);
        for(let i=0;i<12;i++)for(let j=0;j<12;j++){
          const x=i*64,y=j*64;
          c.fillStyle=['#f3eee3','#efeada','#f6f2e7','#efece2'][(i*7+j*13+i*j)%4];
          c.fillRect(x+1.1,y+1.1,62.9,62.9);
          c.fillStyle='#fffff87f';c.fillRect(x+1.6,y+1.6,61,1.3)
        }
      })});
      cache.led=new T.MeshBasicMaterial({color:0xf3fbff});
      cache.glass=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.28,map:texture(128,128,(c,w,h)=>{
        c.fillStyle='#9aaeb9';c.fillRect(0,0,w,h);
        c.fillStyle='#f4f6ed';c.fillRect(12,19,41,5);c.fillRect(73,21,32,4);
        c.beginPath();c.moveTo(72,0);c.lineTo(98,0);c.lineTo(54,h);c.lineTo(35,h);c.closePath();c.fill()
      })});
      const blades=[0,1,2].map(i=>{
        const a=i*2*P/3,c=Math.cos(a),s=Math.sin(a);
        return new T.Shape([[-.044,.078],[.059,.078],[.085,.581],[.056,.633],
          [-.062,.635],[-.082,.561]].map(([x,y])=>new T.Vector2(x*c-y*s,x*s+y*c)))
      });
      cache.blade=new T.ExtrudeGeometry(blades,{depth:.017,bevelEnabled:false});
      cache.blade.rotateX(-R);
      cache.motor=new T.MeshLambertMaterial({color:fanBlack});
    }
    flat(0,.017,.021,9,8.784,0xffffff,cache.tiles);
    box(0,3.354,0,9,.075,8.91,0xf6f1e7);
    for(let k=-7;k<=7;k++)box(0,3.314,k*.59,8.99,.005,.011,0xd5d4cc);
    for(const x of [-3.34,0,3.34])for(const z of [-2.14,.41,2.976]){
      box(x,3.301,z,.788,.037,.702,0xc7c9c8);
      unit(geoBox,x,3.277,z,.732,.018,.663,white,0,0,0,cache.led,false)
    }
    for(const side of sides){
      const x=side*2.06;
      for(const z of [-1.53,2.068]){
        post(x,3.277,z,.067,.073,silver);post(x,3.094,z,.016,.359,silver);
        post(x,2.933,z,.119,.117,fanBlack);post(x,2.971,z,.123,.012,steel);
        post(x,2.857,z,.087,.046,0x54524e);
        const hub=new T.Mesh(cache.blade,cache.motor);hub.position.set(ox+x,oy+2.904,oz+z);target.add(hub);
        const phase=random()*6.28;
        hub.rotation.y=phase;
        hub.onBeforeRender=()=>{hub.rotation.y=phase+(typeof gameSec==='number'?gameSec:0)*3.52}
      }
      box(x,3.274,.41,.889,.083,.841,0xd1d4d2);
      box(x,3.226,.41,.698,.024,.667,0x909995);
      box(x,3.205,.41,.58,.036,.546,light);
      // Sleeves on the existing structural columns.
      const u=4.27*side;
      box(u,1.659,-.014,.263,3.315,.487,0xf6f2e9);
      box(u,.185,-.014,.279,.335,.51,0xc9c1b4);
      for(let i=1;i<=4;i++)box(u,.339+i*.462,-.014,.271,.009,.497,0xddd7cc);
      block(u,-.014,.282,.512)
    }

    // Four numbered service windows under red dot-matrix menu boards.
    const menuKey=(first?'a':'b')+n;
    if(!cache.menus.has(menuKey)){
      const menus=[['今日靓汤','茶树菇炖鸡汤'],['自选快餐','豉油鸡　蒸排骨'],['今日靓汤','玉米胡萝卜骨汤'],['特色小炒','番茄炒蛋　时蔬']];
      const which=menus[(n+(first?3:1))%4];
      const map=texture(1536,256,(c,w,h)=>{
        const caption=(str,x,y,size,col,limit=670)=>{
          c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px "Microsoft YaHei",sans-serif';
          c.fillStyle=col;c.fillText(str,x,y,limit)
        };
        for(let j=0;j<2;j++){
          const u=j*768+384;
          c.fillStyle='#2c3133';c.fillRect(u-343,0,686,157);
          c.fillStyle='#090c0e';c.fillRect(u-334,8,668,141);
          c.save();c.shadowColor='#ff210c';c.shadowBlur=7;
          if(j===0){
            caption(which[0],u,43,56,'#ff392c');
            c.strokeStyle='#c62e20';c.lineWidth=3;c.strokeRect(u-318,76,636,66);
            caption(which[1],u,108,47,'#ff432b')
          }else caption(n%2?'欢迎光临第'+(first?'一':'二')+'食堂':'按需取餐　珍惜粮食',u,79,53,'#ff372b');
          c.restore();
          c.fillStyle='#1705013a';for(let k=13;k<146;k+=4)c.fillRect(u-333,k,665,1);
        }
        for(let i=0;i<4;i++){
          const x=(i+.5)*384;
          c.beginPath();c.arc(x,215,30,0,2*P);c.fillStyle='#c4432e';c.fill();
          c.strokeStyle='#f9d57b';c.lineWidth=3;c.stroke();
          caption(String(4*(n-1)+i+1),x,216,36,'#ffe388')
        }
      });
      cache.menus.set(menuKey,new T.MeshBasicMaterial({map,alphaTest:.38}))
    }
    box(0,2.844,-3.445,8.813,.947,.149,0xfff7e4);
    unit(geoPlane,0,2.591,-3.293,8.216,1.369,1,0xffffff,0,0,0,cache.menus.get(menuKey),false);
    box(0,1.462,-4.279,8.74,2.81,.089,0x829292);
    for(let j=0;j<5;j++)box(0,1.218+j*.247,-4.224,8.74,.011,.018,0xa6b4b2);
    box(0,.484,-3.686,8.694,.948,1.029,0xe9e6dd);
    box(0,.158,-3.176,8.694,.249,.025,0xb6bab6);
    box(0,.913,-3.663,8.733,.086,1.168,silver);
    box(0,1.918,-3.404,8.747,.037,.075,frame);
    box(0,2.386,-3.404,8.747,.073,.092,ink);
    for(let j=-2;j<=2;j++)box(j*2.054,1.671,-3.4,.065,1.452,.104,frame);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.054;
      unit(geoPlane,x,1.866,-3.404,2.019,1.012,1,white,0,0,0,cache.glass,false);
      box(x,1.357,-3.404,2.048,.038,.066,frame);
      box(x,1.868,-4.074,1.795,.053,.393,steel);
      for(let k=-1;k<=1;k++){
        const u=x+k*.565;
        post(u,2.007,-4.078,.17,.223,k===1?0xbcb3a2:steel);
        box(u,1.011,-3.645,.521,.103,.584,0xe0e6e5);
        box(u,1.071,-3.645,.471,.037,.531,[0xfff3d6,0x668a39,0xd4974e][k+1]);
      }
      box(x+.705,1.063,-3.188,.169,.202,.179,ink);
      box(x+.705,1.116,-3.09,.132,.076,.012,0x83dec3)
    }
    reserve(0,-3.65,8.71,1.153);
    // Compile the poses of students waiting in line once. Repeated bodies
    // then share one instanced draw per variant, including shoes and bags.
    function pupilAt(seed,x,z,yaw,seated=false){
      const k=seed+(seated?32:0);
      if(!cache.people.has(k)){
        const m=makeStudent(seed,seated);
        m.userData.pose(0,0,seed*.17);
        if(seated){
          const torso=m.children[0].children[0];
          torso.rotation.x=.171;torso.children[0].rotation.x=.319;
          for(const arm of torso.children.slice(1)){
            arm.rotation.x=-.596;arm.children[0].rotation.x=-1.41
          }
        }
        cache.people.set(k,compilePupil(m))
      }
      const person=cache.people.get(k);
      unit(person.g,x,.019,z,1,1,1,0xffffff,yaw,0,0,person.material,false);
      if(!seated){block(x,z,.439,.45);contact(x,z,.932,.794,.029)}
    }
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.054;
      pupilAt((n*3+j*5+floor)%9,x,-2.574,P+(random()-.5)*.37);
      if((j+n)%2===1)pupilAt((n*3+j*5+floor+3)%9,x+.105,-1.868,P-.182)
    }
    // Long moulded seats and tabletops on a common stainless-steel frame.
    for(const side of sides)for(let row=0;row<2;row++){
      const x=2.409*side,z=.016+row*2.627,tint=row?jade:red;
      block(x,z,2.91,1.842);contact(x,z,4.24,2.587,.03);
      box(x,.713,z,2.819,.044,.724,silver);
      box(x,.75,z,2.906,.064,.775,tint);
      for(const s of sides){
        const v=z+s*.697;
        box(x,.407,v,2.87,.077,.369,tint);
        box(x,.365,v,2.756,.062,.19,silver);
        for(const dir of sides){
          const u=x+dir*1.102;
          box(u,.366,z+s*.251,.066,.718,.069,silver);
          box(u,.203,v,.058,.402,.063,silver);
          box(u,.093,z+s*.477,.062,.064,.521,silver);
          box(u,.042,v,.074,.056,.089,frame)
        }
        post(x+s*1.29,.784,z+s*.247,.081,.006,0xedd178)
      }
      const seats=row===0?[[-.81,1],[.052,-1]]:[[-.014,-1],[.84,1]];
      if(side>0&&n%2===0)seats.pop();
      for(const [dx,s] of seats){
        const u=x+dx;
        pupilAt((n*5+floor+(side>0?2:0)+row*3+(s>0?5:0))%8,u,z+s*.697,s>0?P:0,true);
        const t=z+s*.167;
        box(u,.799,t,.448,.032,.316,0xbdc9ce);
        box(u,.818,t,.402,.009,.272,0x929fa7);
        box(u-.093,.833,t,.185,.024,.252,0xfff6e2);
        box(u+.096,.833,t-.065,.165,.028,.103,0x689543);
        box(u+.096,.833,t+.061,.165,.028,.109,0xc27a39);
        for(const j of [-1,1])box(u+.156+j*.012,.868,t,.009,.01,.218,light,.21,.239*s)
      }
      if(row===1&&side===-1){
        const u=x+.72,v=z-.699;
        box(u,.664,v,.34,.426,.251,0xd7b98b);
        box(u,.637,v-.135,.278,.25,.063,0xbc966e);
        box(u,.89,v,.138,.072,.036,ink)
      }
    }
  } else if(kind==='gym') {
    for(const s of sides) {
      const x=s*1.955;
      table(x,0,1.525,2.74,.76,n%2?0x206391:0x236d6d);
      for(const i of sides) {
        box(x+i*.75,.765,0,.02,.01,2.74,white);
        box(x,.765,i*1.36,1.49,.01,.02,white);
        box(x+i*.821,.832,0,.043,.221,.059,black);
        box(x,.311,i*1.29,1.405,.066,.072,blue);
      }
      box(x,.765,0,.007,.01,2.69,white);
      box(x,.841,0,1.682,.158,.018,ink);
      box(x,.924,0,1.699,.014,.022,white);
      for(let i=0;i<14;i++)box(x+i*.12-.781,.837,0,.011,.148,.024,iron);
      box(x+.234,.777,.995,.139,.019,.148,0xd24b38,.21);
      box(x+.263,.778,1.117,.046,.028,.147,oak,.21);
      box(x+.043,.781,.932,.041,.042,.04,0xffc657);
      table(s*3.9,.038,.557,3.183,.44,oak);
      box(s*3.664,.964,-2.859,.539,1.928,1.238,0x78a2b8);
      for(const i of sides)box(s*3.375,.938,-2.859+i*.31,.055,1.74,.585,0xc4d7d7);
      reserve(s*3.66,-2.859,.619,1.239);
      for(let i=0;i<2;i++){
        box(s*3.664,1.944,-2.859+i*.374-.193,.324,.046,.268,white);
        box(s*3.664,2.011,-2.859+i*.374-.193,.32,.086,.262,blue);
      }
    }
    sign('乒 乓 球　·　友 谊 赛',-4.265,2.324,.266,3.99,.488,'#236583','#ffffff',R);
    sign('08　  :　  06',-4.265,1.655,.266,1.891,.683,'#203548','#ffdc70',R);
    notice('体　育　园　地');
  } else if(kind==='office'&&floor===2){
    const topics=['学堂旧影','百年校史','城南新校','校友风采'];
    const art=[0x436976,0x965746,0x428a86,0x786452];
    sign(topics[n-1],0,3.198,-4.218,3.35,.545,'#73392b','#ffeabb',0,'KaiTi');
    for(const side of sides){
      const inset=n===2&&side===1||n===3&&side===-1;
      const x=side*(inset?2.53:4.186);
      for(let j=0;j<3;j++){
        const z=(j-1)*2.701;
        box(x,1.766,z,.181,2.35,2.277,oak);
        box(x-side*.103,1.766,z,.031,2.2,2.128,white);
        for(let r=0;r<6;r++)box(x-side*.141,1.36-.091*r,z,.022,.025,1.635-(r===5?.57:0),iron);
        const title=['1909　阳江学堂','志 · 爱 · 勤 · 礼 · 洁','2010　城南新校'][j];
        sign(title,x-side*.143,2.213,z,1.879,.825,'#245366','#ffeec6',-side*R);
      }
      for(let j of [-1,1]){
        if(inset)continue;
        const x=side*2.29,z=1.88*j;
        table(x,z,1.527,1.185,.85,oak);pages(x+.28,.86,z);
        pile(x-.33,.855,z,4)
      }
    }
    for(let j=n===3?-3:-4;j<=(n===2?3:4);j++){
      const h=j===0?1.451:.94;
      box(j*.559,.274+h*.5,-4.118,.55,h,.422,art[n-1]);
      box(j*.559,.289+h,-4.118,.558,.057,.439,oak);
      for(let v=0;v<3;v++)box(j*.559,.47+v*.28,-3.895,.38,.132,.033,0xe3d4b9)
    }
    box(0,.16,-4.08,5.22,.32,.621,oak);reserve(0,-4.08,5.22,.621)
  } else if(kind==='office'||kind==='admin') {
    lockers(-1,-1.501,6);
    lockers(1,1.501,6);
    if(n===4) {
      sign('教　学　研　讨',0,3.234,-4.288,2.404,.363,'#136377','#fbf6e9');
      table(0,-3.051,4.317,1.071,.746,oak);
      for(const s of sides) {
        const x=s*1.672;
        table(x,.112,.974,5.243,.746,oak);
        for(let j=-2;j<=2;j++) {
          chair(s*2.491,j*.966,-s*R,ink);
          reserve(s*2.491,j*.966,.451,.441);
          box(x,.757,j*.966,.325,.021,.264,white);
          box(x-s*.173,.879,j*.966+.306,.075,.265,.075,teal);
          box(x-s*.173,1.011,j*.966+.306,.08,.028,.08,iron);
        }
        plant(s*2.984,-3.657,0,1.287);
        plant(s*3.642,3.702,0,1.292);
      }
      pages(0,.746,-2.916);
    } else for(const s of sides) {
      const x=s*1.853;
      for(const z of [-1.89,1.89]) {
        table(x,z,2.124,.974,.742,lightWood);
        const sgn=z>0?1:-1,t=z+sgn*.798;
        chair(x,t,sgn>0?P:0,ink);
        reserve(x,t,.477,.485);
        box(x-.693,.316,z,.533,.627,.719,0xd3dfdc);
        for(let i=0;i<3;i++){
          box(x-.693,.133+i*.191,z+sgn*.376,.476,.17,.054,white);
          box(x-.693,.155+i*.191,z+sgn*.413,.198,.03,.03,iron);
        }
        box(x,.763,z-sgn*.233,.367,.036,.213,iron);
        box(x,.889,z-sgn*.233,.073,.263,.058,iron);
        box(x,1.104,z-sgn*.233,.722,.447,.061,ink);
        box(x,1.111,z-sgn*.194,.663,.372,.025,0x39879e);
        box(x,.761,z+sgn*.21,.487,.046,.158,iron);
        box(x+.363,.765,z+sgn*.21,.075,.042,.122,ink);
        pile(x+.755,.742,z,5);
        pages(x-.585,.744,z+sgn*.163);
        plant(x-.788,z-sgn*.212,.743,.442);
      }
      plant(s*3.762,3.689*s,0,1.18);
    }
    sign('尊 师 力 学　 爱 生 勤 教',-4.258,2.167,2.123,3.282,.368,'#f9f3e7','#92542c',R);
  }
}
