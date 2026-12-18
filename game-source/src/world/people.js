// Original low-poly students. Coordinates in metres, facing +Z.
var makeStudent = (() => {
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
    draw(profile,oval,box);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(index);geo.computeVertexNormals();return geo;
  }
  function design(seed,seated,staff) {
    let v=(seed+1009)*457;
    function random(){ v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296; }
    const pick=arr=>arr[Math.floor(random()*arr.length)];
    const girl=seed%2===1, hairStyle=Math.floor(seed/2)%3;
    const skin=pick([0xf6c4a0,0xeeb087,0xffcfa7,0xebb693,0xf7c19a]);
    const hair=pick([0x292637,0x261e24,0x342733,0x202332,0x332526]);
    const blue=staff?0x243952:pick([0x265ab6,0x2556ab,0x2167ba]),white=staff?staff.tint:0xf4f8fd,navy=staff?0x323645:0x233858;
    const accent=pick([0x67d1de,0xddeaf5,0x7ecaf8]);
    const bag=staff||seated||seed%4===2||seed%7===3?0:pick([0x414b68,0x284875,0x41605c,0xa55451,0x385d88,0xc28c5c]);
    const glasses=staff?staff.glasses:seed%4===1||seed%9===0;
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
      if(girl&&hairStyle===1) {
        p(hair,[[-.124,.115,.072,0,-.057],[-.041,.126,.092,0,-.052],[.047,.119,.112,0,-.017]]);
        for(const s of [-1,1])o(hair,s*.098,-.034,.023,.026,.106,.048);
      } else if(girl) {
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
    const arm=shape((p,o)=>{
      p(skin,[[-.244,.03,.031],[-.093,.042,.043],[-.028,.048,.046],[.025,.037,.042]],8);
      o(skin,0,-.288,0,.034,.07,.046);
      o(skin,0,-.272,.036,.019,.035,.021);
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
  return function makeStudent(seed=0,seated=false,staff=null){
    seed=Math.abs(Math.floor(seed));
    const key=staff?[seed,staff.tint,staff.glasses].join('/'):seed%32+(seated?32:0);
    if(!library.has(key))library.set(key,design(staff?seed:key,seated,staff));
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
  };
})();

