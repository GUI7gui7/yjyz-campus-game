// Original low-poly students. Coordinates in metres, facing +Z.
var {makeStudent,makeBrother,makeFriend,friendLooks,postcardLooks,compilePupil,softShadow} = (() => {
  const material = new THREE.MeshLambertMaterial({vertexColors:true});
  const library=new Map();
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
  // Each body segment becomes one indexed mesh. Profiles are drawn bottom-up.
  function shape(draw) {
    const vertices=[],rgb=[],index=[], c=new THREE.Color();
    function point(t,x,y,z) {
      c.set(t);rgb.push(c.r,c.g,c.b);vertices.push(x,y,z);
    }
    function profile(t,rows,n=10) {
      const start=vertices.length/3;
      rows.forEach(([y,w,d,x=0,z=0,col=t],i)=>{
        for(let k=0;k<n;k++) {
          let a=tau*k/n;
          point(col,x+w*sin(a),y,z+d*cos(a));
          if (i) {
            const p=start+n*(i-1)+k, q=k===n-1?p-n+1:p+1;
            index.push(p,q,p+n,q,q+n,p+n);
          }
        }
      });
      const last=start+(rows.length-1)*n;
      for(let k=1;k<n-1;k++) index.push(start,start+k+1,start+k,last,last+k,last+k+1);
    }
    function oval(t,x,y,z,w,h,d,n=8) {
      profile(t,[[y-h,w*.24,d*.24,x,z],[y-h*.62,w*.81,d*.81,x,z],[y,w,d,x,z],[y+h*.62,w*.81,d*.81,x,z],[y+h,w*.24,d*.24,x,z]],n);
    }
    function box(t,x,y,z,w,h,d,tilt=0) {
      for (const side of [[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]]) {
        const ax=side.findIndex(v=>v!==0), a=(ax+1)%3,b=(ax+2)%3;
        const id=vertices.length/3;
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
          const p=side.slice();p[a]=u*side[ax];p[b]=v;
          const px=p[0]*w*.5,py=p[1]*h*.5;
          point(t,x+px*cos(tilt)-py*sin(tilt),y+px*sin(tilt)+py*cos(tilt),z+p[2]*d*.5);
        }
        index.push(id,id+1,id+2,id,id+2,id+3);
      }
    }
    // A horizontal profile runs from left to right. Each ring is [x,y,z,ry,rz,tint].
    function across(t,rows,n=10){
      const start=vertices.length;
      profile(t,rows.map(([x,y,z,h,d,c])=>[x,h,d,-y,z,c]),n);
      for(let i=start;i<vertices.length;i+=3){
        const x=vertices[i+1];vertices[i+1]=-vertices[i];vertices[i]=x
      }
    }
    draw(profile,oval,box,across);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(index);geo.computeVertexNormals();return geo;
  }
  // A friend keeps the same face, haircut and accent colour at their desk,
  // on the way to lunch and on the school paths. These are separate cache
  // entries so normal students using the same seed never borrow their kit.
  const friendLooks={
    '阿杰':{seed:12,hair:0x472d29,accent:0xff8538,kit:'basket'},
    '小v':{seed:7,hair:0x403552,accent:0xc69cff,kit:'music',glasses:true},
    '晓雨':{seed:19,hair:0x573624,accent:0xf87587,kit:'braid',glasses:true},
    '嘉琪':{seed:15,hair:0x192e3a,accent:0x39cbbb,kit:'bow',glasses:true},
    '阿源':{seed:0,hair:0x222338,accent:0x22c8e0,kit:'read',glasses:true},
    '阿乐':{seed:4,hair:0x573723,accent:0xdf4246,kit:'hood'},
    '文浩':{seed:8,hair:0x2a2234,accent:0xf9c348,kit:'vest',glasses:true}
  };
  // The postcard classmates are met on foot around the campus, never at a
  // desk. They keep their own faces so the same girl stands at the lake and
  // at the pavilion, but they do not join the classroom cast.
  const postcardLooks={
    '小满':{seed:17,hair:0x503438,accent:0xf7af54,kit:'braid',glasses:true},
    '林溪':{seed:21,hair:0x3a2630,accent:0x6fd3c7,kit:'braid'},
    '周遥':{seed:22,hair:0x232c3c,accent:0x8fb6f2,kit:'vest',glasses:true},
    '许棠':{seed:27,hair:0x4c2f27,accent:0xf0a0b4,kit:'bow',glasses:true},
    '陆扬':{seed:28,hair:0x2b2a36,accent:0xf3c14a,kit:'hood'}
  };
  const lookOf=name=>friendLooks[name]||postcardLooks[name];
  function design(seed,seated,staff,look) {
    let v=(seed+1009)*457;
    function random(){ v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296; }
    const pick=arr=>arr[Math.floor(random()*arr.length)];
    const girl=seed%2===1, hairStyle=Math.floor(seed/2)%3;
    const skin=pick([0xf6c4a0,0xeeb087,0xffcfa7,0xebb693,0xf7c19a]);
    const hair=look?.hair??pick([0x292637,0x261e24,0x342733,0x202332,0x332526]);
    const blue=staff?0x243952:pick([0x265ab6,0x2556ab,0x2167ba]),white=staff?staff.tint:0xf4f8fd,navy=staff?0x323645:0x233858;
    const accent=look?.accent??pick([0x67d1de,0xddeaf5,0x7ecaf8]),kit=look?.kit;
    const bag=staff||seated?0:look?0x34405c:seed%4===2||seed%7===3?0:pick([0x414b68,0x284875,0x41605c,0xa55451,0x385d88,0xc28c5c]);
    const glasses=look?look.glasses:staff?staff.glasses:seed%4===1||seed%9===0;
    const torso=shape((p,o,b)=>{
      p(navy,[[-.064,.135,.087],[0,.168,.103],[.09,.15,.1]]);
      p(skin,[[.48,.057,.06],[.63,.051,.05]]);
      p(white,[[.006,.177,.112],[.028,.182,.12],[.058,.174,.111],[.17,.166,.101],[.33,.185,.117],[.451,.197,.111],[.49,.177,.102],[.526,.077,.078]],14);
      p(blue,[[.502,.108,.09],[.516,.105,.091],[.551,.074,.073]]);
      b(blue,0,.431,.116,.017,.114,.009);
      for(let k=0;k<3;k++)o(white,0,.405+.028*k,.122,.004,.004,.003,5);
      for(const s of [-1,1]) {
        b(blue,.046*s,.479,.108,.067,.082,.01,-s*.56);
        p(blue,[[.014,.016,.032,s*.165],[.17,.015,.036,s*.156],[.35,.021,.05,s*.17],[.45,.022,.055,s*.18]],8);
        p(blue,[[.441,.05,.068,s*.162],[.489,.067,.088,s*.151],[.525,.049,.044,s*.108]],8);
      }
      // Circular school badge with a stylised kite.
      o(blue,.083,.375,.105,.028,.028,.009,10);
      o(white,.083,.375,.111,.022,.022,.005,10);
      b(blue,.083,.377,.118,.019,.019,.003,.78);
      if(look){
        if(kit==='vest'){
          p(0x354377,[[.04,.188,.125],[.15,.174,.112],[.32,.195,.129],[.454,.208,.121],[.51,.125,.099]],14);
          p(accent,[[.07,.187,.123],[.082,.186,.123]],14);
          for(const s of [-1,1])b(accent,s*.053,.45,.122,.023,.156,.014,-s*.71);
        }else if(kit==='hood'){
          o(accent,0,.395,-.123,.175,.14,.063);
          for(const s of [-1,1])o(accent,.092*s,.508,0,.068,.048,.091);
        }else if(kit==='read'||kit==='music'){
          for(const s of [-1,1]){
            o(navy,s*.106,.447,.085,.057,.068,.045);
            o(accent,s*.109,.447,.108,.048,.06,.033);
            o(white,s*.109,.447,.141,.019,.019,.005);
          }
          p(accent,[[.495,.125,.079,0,-.037],[.52,.118,.082,0,-.032]],12);
        }
        for(const s of [-1,1])b(accent,.046*s,.414,.128,.014,.209,.011,-s*.42);
        b(accent,0,.284,.119,.07,.089,.016);
        b(white,0,.278,.13,.058,.056,.009);
        b(accent,0,.279,.137,.028,.028,.005,.785);
        if(bag){
          for(const s of [-1,1])b(accent,s*.052,.29,-.264,.129,.052,.045,s*.35);
          b(accent,0,.169,-.292,.18,.021,.011);
        }
      }
      if (bag) {
        p(bag,[[.035,.104,.059,0,-.18],[.065,.158,.091,0,-.177],[.326,.155,.095,0,-.17],[.428,.142,.08,0,-.158],[.46,.087,.05,0,-.153]],12);
        p(navy,[[.06,.095,.028,0,-.245],[.085,.13,.044,0,-.245],[.227,.129,.038,0,-.245],[.24,.108,.032,0,-.245]],10);
        b(accent,0,.2,-.284,.188,.008,.006);
        b(white,0,.153,-.29,.052,.023,.005);
        for(const s of [-1,1]) {
          p(navy,[[.093,.02,.021,s*.164,-.081],[.204,.021,.022,s*.166,.039],[.32,.022,.014,s*.14,.084],[.457,.022,.02,s*.12,.087],[.518,.02,.022,s*.117,.02],[.523,.02,.025,s*.117,-.02]],7);
          p(navy,[[.345,.02,.018,s*.119,-.15],[.461,.021,.022,s*.118,-.092],[.52,.02,.023,s*.117,-.04]],7);
          b(0x8b9bae,s*.14,.322,.101,.036,.02,.008);
        }
      }
    });
    const head=shape((p,o,b)=>{
      p(skin,[[-.117,.039,.047,0,.044],[-.092,.078,.076,0,.028],[-.04,.101,.103,0,.014],[.033,.104,.106,0,.011],[.097,.087,.086,0,.003],[.122,.051,.05]],14);
      for(const s of [-1,1]) {
        o(skin,s*.102,-.02,0,.018,.032,.021);
        o(0x302432,s*.043,-.018,.106,.0095,.014,.006);
        o(white,s*.041,-.012,.112,.0035,.0035,.002,5);
        b(hair,s*.044,.009,.104,.031,.005,.007,s*.067);
        if(glasses) {
          for(const a of [-1,1]){
            b(0x26364c,s*.043,-.017+.024*a,.118,.068,.004,.004);
            b(0x26364c,s*.043+.032*a,-.017,.118,.004,.047,.004);
          }
          b(0x26364c,s*.09,-.001,.115,.03,.004,.004);
          b(0x26364c,s*.104,-.001,.058,.004,.004,.116);
        }
        b(0x9e5545,s*.009,-.074,.11,.021,.004,.004,s*.15);
      }
      if(glasses)b(0x26364c,0,-.009,.118,.021,.005,.004);
      o(0xe29b78,0,-.047,.118,.009,.009,.005,6);
      p(hair,[[-.085,.081,.069,0,-.05],[-.021,.116,.089,0,-.043],[.046,.121,.126,0,-.007],[.103,.106,.106,0,-.008],[.145,.069,.076,0,-.007],[.154,.026,.035]],12);
      const direction=seed%5<3?1:-1;
      for(let k=-2;k<=2;k++) {
        const x=k*.036, z=.126-.034*Math.abs(k)/2;
        const low=(hairStyle===1 ? 0.047:.028)+random()*.017;
        p(hair,[[low,.006,.008,x+direction*.015,z-.01],[.061,.027,.025,x,z-.01],[.105,.028,.033,x-direction*.01,z-.042],[.128,.017,.023,x-direction*.02,z-.071]],7);
      }
      if(kit==='basket'){
        p(accent,[[.021,.125,.135,0,-.009],[.057,.129,.138,0,-.009]],16);
        b(white,0,.039,.131,.039,.009,.006);
        for(let i=-2;i<=2;i++){
          const x=i*.041;
          p(hair,[[.085,.04,.044,x,.03],[.135,.035,.035,.92*x,.032],[.183-.014*Math.abs(i),.004,.005,x-.024,.013]],7)
        }
      }else if(kit==='braid'){
        for(const s of [-1,1]){
          for(let k=0;k<6;k++)o(hair,s*(.074+.006*(k%2)+k*.01),-.051-.041*k,-.082,.034,.044,.036);
          o(accent,s*.122,-.219,-.082,.041,.024,.038)
        }
        for(let k=0;k<5;k++)o(white,.091+.018*sin(k*tau/5),.058+.018*cos(k*tau/5),.09,.014,.014,.014);
        o(0xffbf48,.091,.058,.107,.012,.012,.008)
      }else if(girl&&hairStyle===1) {
        p(hair,[[-.124,.115,.072,0,-.057],[-.041,.126,.092,0,-.052],[.047,.119,.112,0,-.017]]);
        for(const s of [-1,1])o(hair,s*.098,-.034,.023,.026,.106,.048);
        if(kit==='bow'){
          for(const s of [-1,1]){
            b(accent,s*.048,.085,-.129,.086,.064,.037,s*.26);
            b(accent,s*.038,.03,-.151,.032,.102,.014,s*.37)
          }
          o(accent,0,.083,-.147,.029,.033,.021)
        }
      } else if(girl) {
        if(kit==='music')for(const s of [-1,1])b(accent,-.083,.058+s*.013,.104,.063,.011,.016,.33);
        o(accent,0,.055,-.133,.047,.044,.05);
        if(hairStyle===2)o(hair,0,.069,-.173,.064,.068,.06);
        else p(hair,[[-.218,.031,.03,-.018,-.171],[-.107,.051,.042,-.017,-.196],[.04,.051,.049,0,-.187],[.083,.042,.041,0,-.163]]);
      } else if(hairStyle===0)o(hair,-.038,.128,.03,.062,.039,.067);
    });
    const sleeve=shape((p)=>{
      p(skin,[[-.307,.041,.041],[-.263,.047,.045],[-.171,.049,.051]],8);
      p(white,[[-.208,.067,.071],[-.081,.072,.079],[-.016,.07,.073],[.032,.046,.054]],9);
      p(blue,[[-.218,.067,.071],[-.193,.068,.073]],9);
      p(blue,[[-.067,.073,.08],[-.009,.072,.076],[.043,.05,.061],[.055,.026,.033]],9);
    });
    const arm=shape((p,o,b)=>{
      p(skin,[[-.244,.03,.031],[-.093,.042,.043],[-.028,.048,.046],[.025,.037,.042]],8);
      o(skin,0,-.288,0,.034,.07,.046);
      o(skin,0,-.272,.036,.019,.035,.021);
      if(look){
        p(accent,[[-.23,.04,.041],[-.19,.04,.041]],9);
        if(kit==='basket')b(white,0,-.212,.041,.031,.009,.006);
      }
    });
    const thigh=shape((p)=>{
      p(navy,[[-.445,.074,.079],[-.383,.078,.087],[-.094,.088,.105],[0,.084,.096],[.04,.069,.082]],10);
      for(const s of [-1,1])p(white,[[-.412,.005,.013,s*.075],[-.095,.006,.014,s*.087],[.003,.005,.012,s*.083]],6);
    });
    const shin=shape((p,o,b)=>{
      p(navy,[[-.401,.067,.071],[-.374,.07,.077],[-.341,.064,.068],[-.127,.075,.081],[-.035,.077,.085],[.036,.071,.077]],10);
      for(const s of [-1,1]){
        p(white,[[-.391,.005,.012,s*.067],[-.343,.005,.012,s*.063],[-.129,.005,.013,s*.075],[0,.005,.013,s*.076]],6);
      }
      p(0xd7deea,[[-.47,.063,.121,0,.045],[-.448,.066,.126,0,.045]],10);
      p(white,[[-.448,.066,.126,0,.045],[-.421,.064,.123,0,.044],[-.391,.058,.083,0,.008],[-.369,.054,.063,0,-.006]],10);
      b(blue,0,-.419,-.073,.063,.023,.009);
      for(let k=0;k<3;k++)b(0xa7b7d3,0,-.389-k*.008,.073+.015*k,.073,.007,.009);
    });
    return {torso,head,sleeve,arm,thigh,shin,girl};
  }
  // The senior has one fixed stance. Merge the folded arms and backpack into
  // the shirt mesh. The legs articulate separately when he joins an outing.
  function senior(){
    const skin=0xe7ab81,light=0xefbb94,shade=0xc1815d,hair=0x25252a,
      frame=0x24242b,shirt=0xf8f7f2,fold=0xd9d8d4,pack=0x25272b,edge=0x42464c,denim=0x30384a;
    const body=shape((p,o,b,across)=>{
      p(denim,[[-.06,.159,.097],[.026,.161,.099],[.048,.157,.096]],16);
      p(skin,[[.459,.082,.075],[.525,.073,.071,0,0,shade],[.618,.069,.066]],16);
      p(shirt,[[.006,.192,.123,0,0,fold],[.019,.193,.124],[.025,.19,.121],
        [.082,.176,.113,-.004],[.104,.185,.114],[.118,.18,.113,-.005,0,0xe8e6e2],
        [.19,.179,.119],[.32,.203,.131],[.401,.226,.137],[.463,.234,.123],
        [.49,.21,.115],[.51,.131,.092],[.516,.094,.083]],20);
      p(fold,[[.502,.111,.099],[.508,.108,.097,0,0,shirt],[.521,.084,.082],[.52,.077,.076,0,0,fold]],18);
      // Structured pack with two zip compartments, side pockets and padded straps.
      p(pack,[[.017,.121,.064,0,-.176],[.044,.17,.093,0,-.18],[.328,.167,.1,0,-.18],
        [.425,.156,.083,0,-.173],[.476,.11,.055,0,-.161]],16);
      p(0x32353c,[[.051,.09,.027,0,-.26],[.07,.137,.045,0,-.259],[.224,.134,.047,0,-.259],
        [.242,.123,.041,0,-.259,edge],[.253,.106,.029,0,-.259]],14);
      b(edge,0,.205,-.306,.168,.007,.008);
      b(0xb6b9b5,-.075,.193,-.31,.009,.023,.005,-.2);
      b(edge,0,.482,-.17,.107,.019,.021);
      for(const s of [-1,1]){
        p(edge,[[.059,.029,.05,s*.158,-.181],[.176,.034,.058,s*.158,-.181],
          [.184,.036,.06,s*.158,-.181,pack]],10);
        p(pack,[[.093,.014,.014,s*.176,-.133],[.187,.02,.021,s*.182,.011],
          [.345,.023,.016,s*.159,.098],[.46,.026,.016,s*.151,.105],[.502,.027,.022,s*.143,.062],
          [.517,.025,.031,s*.133,.008]],10);
        p(pack,[[.324,.026,.031,s*.14,-.158],[.462,.026,.034,s*.139,-.103],
          [.505,.027,.035,s*.133,-.053],[.517,.025,.031,s*.133,-.007]],10);
        b(edge,s*.154,.394,.113,.047,.021,.009,-s*.08);
        b(0x717478,s*.154,.399,.118,.038,.004,.003,-s*.08);
        // Sleeves sit over the upper arms. Elbows move forward and meet the forearms.
        p(skin,[[.151,.032,.034,s*.216,.125,shade],[.169,.062,.066,s*.231,.124],
          [.202,.076,.074,s*.238,.108],[.253,.082,.083,s*.242,.076,light],
          [.301,.082,.083,s*.242,.046],[.341,.074,.08,s*.239,.032,shade],[.401,.07,.067,s*.222,.005]],14);
        p(shirt,[[.316,.088,.098,s*.24,.035,fold],[.326,.092,.098,s*.239,.033],
          [.335,.091,.097,s*.237,.029],[.34,.088,.093,s*.236,.027,fold],
          [.365,.093,.097,s*.23,.022],[.432,.09,.094,s*.217,.011],
          [.471,.076,.078,s*.202,.008],[.503,.048,.049,s*.17,0]],14);
      }
      // The lower arm tucks under the opposite biceps. The other crosses in front.
      across(skin,[[-.217,.288,.071,.023,.021,shade],[-.191,.273,.105,.031,.03,shade],[-.164,.263,.149,.034,.031],
        [-.107,.248,.173,.04,.039],[.011,.216,.18,.047,.048],[.122,.2,.181,.058,.056],
        [.201,.199,.155,.055,.063],[.254,.201,.12,.044,.047],[.279,.21,.11,.023,.029]],14);
      across(skin,[[-.277,.21,.116,.03,.028,shade],[-.242,.208,.144,.052,.056],
        [-.176,.218,.214,.059,.062],[-.104,.234,.243,.059,.059,light],
        [.018,.272,.247,.05,.05],[.091,.296,.217,.04,.043],[.125,.306,.199,.038,.037],
        [.153,.31,.156,.04,.04,light],[.182,.307,.105,.032,.03],[.209,.303,.065,.023,.021,shade]],16);
      for(let i=0;i<4;i++)o(skin,.165,.282+i*.016,.146,.024,.011,.022,8);
      o(light,.125,.333,.178,.032,.014,.021,10);
    });
    const head=shape((p,o,b,across)=>{
      p(skin,[[-.122,.038,.045,0,.045,shade],[-.112,.061,.066,0,.034],
        [-.081,.087,.09,0,.023],[-.037,.104,.106,0,.012,light],[.027,.105,.109,0,.008],
        [.078,.099,.096,0,.005],[.116,.071,.068]],20);
      p(hair,[[-.075,.077,.067,0,-.049],[-.03,.104,.084,0,-.041],
        [.05,.112,.119,0,-.009],[.097,.101,.113,0,-.008],[.128,.071,.081],[.139,.038,.043]],18);
      for(let i=-4;i<=4;i++){
        const x=i*.021,k=i*i/16;
        p(i%2?0x323035:hair,[[.078-.041*k,.009,.01,x,.099-.04*k],
          [.097-.023*k,.018,.02,x,.09-.035*k],[.126-.019*k,.017,.019,x-.006,.055-.024*k],
          [.138-.025*k,.009,.01,x-.012,.021]],8);
      }
      for(const s of [-1,1]){
        o(skin,s*.103,-.021,0,.017,.033,.019,10);
        o(shade,s*.11,-.02,.014,.008,.017,.005,8);
        p(hair,[[-.017,.006,.009,s*.103,.028],[.041,.012,.029,s*.099,.036],[.075,.011,.025,s*.09,.044]],8);
        o(0xfff1de,s*.042,-.012,.108,.019,.009,.005,12);
        o(0x372b29,s*.041,-.011,.112,.009,.01,.004,10);
        o(0xfffdfa,s*.038,-.007,.116,.003,.003,.001,6);
        const brow=[[.019,.019,.114,.003,.002],[.048,.021,.104,.004,.005],[.061,.02,.096,.004,.005],[.076,.015,.08,.001,.002]];
        across(hair,s>0?brow:brow.reverse().map(([x,...r])=>[-x,...r]),8);
        // Slender black rims with angled lower corners and arms wrapping to the ears.
        const x=s*.044;
        b(frame,x,.009,.124,.072,.005,.006);
        b(frame,x,-.034,.124,.056,.0035,.005);
        for(const side of [-1,1]){
          b(frame,x+side*.034,-.009,.124,.004,.037,.005);
          b(frame,x+side*.031,-.03,.124,.004,.013,.005,-side*.73);
        }
        b(frame,s*.092,.003,.123,.025,.005,.006);
        b(frame,s*.104,.003,.058,.005,.006,.133);
      }
      b(frame,0,.002,.124,.021,.004,.005);
      p(skin,[[-.056,.011,.007,0,.117,shade],[-.049,.014,.012,0,.118],
        [-.041,.011,.012,0,.119,light],[-.009,.007,.005,0,.113]],10);
      across(0x934d41,[[-.025,-.074,.109,.001,.002],[0,-.075,.115,.003,.002],[.025,-.074,.109,.001,.002]],8);
      o(0xda896c,0,-.08,.113,.015,.003,.002,8);
    });
    const thigh=shape(p=>p(denim,[[-.455,.078,.085],[-.403,.086,.092,0,.008],
      [-.36,.082,.087],[-.113,.096,.108],[-.012,.088,.097],[.015,.079,.082]],12));
    const shin=shape((p,o,b)=>{
      p(denim,[[-.409,.076,.08],[-.389,.077,.08],[-.354,.069,.072],
        [-.333,.076,.073],[-.114,.08,.083],[.016,.081,.09]],12);
      p(fold,[[-.47,.07,.131,0,.047],[-.446,.073,.137,0,.047]],12);
      p(shirt,[[-.446,.073,.136,0,.047],[-.421,.071,.133,0,.047],
        [-.392,.066,.092,0,.019],[-.371,.063,.072,0,0]],12);
      for(let i=0;i<3;i++)b(0x999fa5,0,-.396-.008*i,.106+i*.019,.063,.006,.008);
    });
    return {body,head,thigh,shin}
  }
  function makeBrother(seated=false){
    if(!library.has('senior'))library.set('senior',senior());
    const model=library.get('senior'),root=new THREE.Group();
    const hips=new THREE.Group(),top=new THREE.Mesh(model.body,material),head=new THREE.Mesh(model.head,material);
    root.add(hips);hips.add(top);top.add(head);head.position.set(0,.676,.009);
    const limbs=[-1,1].map(s=>{
      const leg=new THREE.Mesh(model.thigh,material),shin=new THREE.Mesh(model.shin,material);
      hips.add(leg);leg.add(shin);leg.position.x=s*.098;shin.position.y=-.416;
      return {leg,shin,s}
    });
    root.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
    const h=1.061*(seated&&typeof HEIGHT_UNIT!=='undefined'?HEIGHT_UNIT:1);
    if(typeof METRE!=='undefined')root.scale.set(h/METRE,h/HEIGHT_UNIT,h/METRE);
    else root.scale.setScalar(h);
    root.userData.pose=function(phase=0,amount=0,time=0){
      const breath=sin(time*1.65),swing=sin(phase)*amount;
      hips.position.y=0;
      for(const {leg,shin,s} of limbs){
        leg.rotation.x=seated?-1.57:-s*.423*swing-.054*amount;
        shin.rotation.x=seated?1.691:amount*(.09+.58*Math.max(0,s*cos(phase))**2);
        const pitch=leg.rotation.x+shin.rotation.x;
        hips.position.y=Math.max(hips.position.y,.416*cos(leg.rotation.x)+.47*cos(pitch)+(pitch>0?.178:-.084)*sin(pitch))
      }
      top.scale.y=1+.005*breath;top.rotation.x=.008+.006*breath+.036*amount;
      top.rotation.y=.014*sin(time*.71)+.113*swing;
      head.rotation.y=.084*sin(time*.81)*cos(time*.41);
      head.rotation.x=(seated?.156:.012)+.024*sin(time*.93)
    };
    root.userData.pose();return root
  }
  function makeStudent(seed=0,seated=false,staff=null,friend=''){
    seed=Math.abs(Math.floor(seed));
    const key=friend?friend+'/'+seated:staff?[seed,staff.tint,staff.glasses].join('/'):seed%32+(seated?32:0);
    if(!library.has(key))library.set(key,design(staff||friend?seed:key,seated,staff,lookOf(friend)));
    const model=library.get(key),root=new THREE.Group(),hips=new THREE.Group();
    root.add(hips);
    function place(parent,geo,x=0,y=0,z=0){
      const mesh=new THREE.Mesh(geo,material);
      mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;
      parent.add(mesh);return mesh;
    }
    const top=place(hips,model.torso), head=place(top,model.head,0,.642,.012);
    const limbs=[-1,1].map(s=>{
      const leg=place(hips,model.thigh,s*.089);
      const shin=place(leg,model.shin,0,-.416);
      const shoulder=place(top,model.sleeve,.19*s,.458);
      const arm=place(shoulder,model.arm,0,-.287);
      shoulder.rotation.z=s*.107;arm.rotation.z=-s*.075;
      return {s,leg,shin,shoulder,arm};
    });
    const varH=Math.abs(sin(78.1513*seed+.399));
    const h=model.girl ? 0.969+varH*.047:.998+varH*.055;
    root.scale.set(h*(model.girl ? 0.939:.999),h,h);
    if(typeof METRE!=='undefined'){
      const m=seated?HEIGHT_UNIT:1;
      root.scale.x*=m/METRE;root.scale.z*=m/METRE;root.scale.y*=m/HEIGHT_UNIT
    }
    root.userData.pose=function(phase=0,amount=0,time=0,jumpWeight=0) {
      const t=seed*24.11+time, idle=sin(t*1.6);
      const a=Math.min(1,Math.max(amount,0)), swing=sin(phase),lift=cos(phase);
      let requiredHipHeight=0;
      hips.rotation.y=seated?0:-.091*swing*a;
      top.rotation.y=seated ? 0.025*sin(t):.197*swing*a+.028*sin(t*.96)*(1-a);
      top.rotation.x=seated ? 0.125+.023*idle:.013+.052*a+.008*idle;
      top.rotation.z=seated?0:.025*lift*a+.01*sin(t)*(1-a);
      head.rotation.y=.18*sin(.75*t)*cos(.39*t)-.076*a*swing;
      head.rotation.x=seated ? 0.095+.12*sin(t*.47):-.018+.039*sin(.87*t);
      for(const {s,leg,shin,shoulder,arm} of limbs){
        leg.rotation.x=seated?-1.57:-s*.428*swing*a-.059*a;
        shin.rotation.x=seated?1.691:a*(.09+.57*Math.max(0,s*lift)**2);
        // Anchor the lowest heel or toe to the pavement through a stride.
        const pitch=leg.rotation.x+shin.rotation.x;
        requiredHipHeight=Math.max(requiredHipHeight,
          .416*cos(leg.rotation.x)+.47*cos(pitch)+(pitch>0 ? 0.166:-.076)*sin(pitch));
        shoulder.rotation.x=seated?-.42:.085+s*.39*swing*a+.028*idle;
        arm.rotation.x=seated?-1.07:-.191-.17*a*(1-s*swing);
      }
      hips.position.y=requiredHipHeight;
      if(jumpWeight>0&&!seated){
        top.rotation.x+=.09*jumpWeight;
        for(const {s,leg,shin,shoulder,arm} of limbs){
          leg.rotation.x-=(.50+s*.21)*jumpWeight;
          shin.rotation.x+=(.84+s*.09)*jumpWeight;
          shoulder.rotation.x-=(.65-s*.34)*jumpWeight;
          arm.rotation.x-=.54*jumpWeight
        }
      }
    };
    root.userData.lecturePose=function(t,age){
      const lift=.5+.5*cos(age*1.5-.64), hand=limbs[0];
      hand.shoulder.rotation.x-=.18+.61*lift;
      hand.arm.rotation.x-=.45+.64*lift+.085*sin(t*5);
      head.rotation.y+=.14*sin(.97*t);
      head.rotation.x+=.059*cos(t*2.53);
    };
    root.userData.pose();return root;
  }
  function makeFriend(name,seated=false){
    const look=lookOf(name);
    const m=name==='大哥'?makeBrother(seated):makeStudent(look.seed,seated,null,name);
    m.name=name;
    return m
  }
  // The sun shadow map is redrawn only when the player walks far enough, so a
  // character that moves every frame would leave a frozen shadow behind and
  // jump whenever the map refreshes. Give those characters a soft contact
  // patch that travels with them instead, and keep them out of the map.
  function softShadow(root,width=1.24){
    if(root.userData.contact)return root.userData.contact;
    root.traverse(o=>{if(o.isMesh)o.castShadow=false});
    const blob=new THREE.Mesh(geoPlane,darken);
    blob.rotation.x=-Math.PI/2;
    blob.position.y=.05;
    // The rig is modelled in metres, so one local unit is already one metre.
    const metre=typeof METRE!=='undefined'?METRE:1;
    const unit=Math.abs(root.scale.x||1)*metre||1;
    blob.scale.set(width/unit,width*.68/unit,1);
    root.add(blob);
    root.userData.contact=blob;
    return blob
  }
  // Freeze a desk or dining pose into a shared indexed geometry. Only static
  // classmates use this path; the friend next to the player can still react.
  function compilePupil(m){
    m.updateMatrixWorld(true);
    const p=[],rgb=[],idx=[];
    m.traverse(o=>{
      if(!o.isMesh)return;
      const start=p.length/3,g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);
      p.push(...g.attributes.position.array);rgb.push(...g.attributes.color.array);
      for(const i of g.index.array)idx.push(start+i)
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();return {g,material}
  }
  return {makeStudent,makeBrother,makeFriend,friendLooks,postcardLooks,compilePupil,softShadow};
})();

