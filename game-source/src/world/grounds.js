const greenSet=[0x49834a,0x5a9b4e,0x338057,0x65a745,0x388860,0x618f44],flowerSet=[0xff6f86,0xfe6a4a,0xffc447,0xfc659e,0xffebdb],bark=0x826049;
function tree(x,z,q=1,blossom=false){
 const y=4.46*q,rot=rand()*TAU;treePoints.push([x,z,q]);
 post(x,y*.445,z,q*.21,y*.89,bark);block(x,z,q*.47,q*.47);contact(x,z,3*q,2.9*q,.044);
 post(x,.4*q,z,q*.23,q*.8,0xeadfc6);
 let tint=choose(greenSet);
 for(let i=0;i<6;i++){
  const a=rot+i*2.398,r=(1.17+rand()*.9)*q,h=y+(rand()-.3)*1.48*q;
  const xx=x+sin(a)*r,zz=z+cos(a)*r;
  post(x+.48*sin(a)*r,h-1.1*q,z+.48*cos(a)*r,.094*q,2.6*q,bark,a,.75);
  const rad=q*(1.38+rand()*.79);
  unit(geoLeaf,xx,h,zz,rad,rad*(.76+rand()*.22),rad*.94,tint,a,0,0,leafMat);
  for(let j=0;j<4;j++){
   let f=rand()*TAU,rr=(rand()*.68+.43)*q;
   unit(geoBall,xx+1.15*sin(f)*q,h+q*(rand()*1.8-.6),zz+1.2*cos(f)*q,rr,rr*.84,rr,blossom?(j%2?0xffcb45:0xfadb68):choose([tint,0x79ad4a,0x589844,0x85b547]),a)
  }
 }
 unit(geoLeaf,x,y+1.52*q,z,2.53*q,1.82*q,2.36*q,blossom?0xe8ba36:choose([0x85b647,0x6da63e,0x8bb949]),rot,0,0,leafMat)
}
function palm(x,z,q){
 const h=6.1*q;post(x,h/2,z,q*.19,h,0x988266);post(x,.52,z,q*.205,1,0xe9e9dc);block(x,z,.46,.46);treePoints.push([x,z,q]);contact(x,z,2.5,2.5);
 for(let j=0;j<12;j++){
  let a=j*2.4,u=x,v=z,y=h,c=choose([0x458c43,0x669d3d,0x33714a,0x499451]);
  for(let i=0;i<5;i++){
   let s=.7*q,p=.9-.36*i-(j%3)*.31,b=s*cos(p),dy=s*sin(p);
   unit(geoBall,u+sin(a)*b/2,y+dy/2,v+cos(a)*b/2,(.2+.23*sin(i*.8))*q,.088*q,.61*q,c,a,-p);
   u+=sin(a)*b;v+=cos(a)*b;y+=dy
  }
 }
}
function bed(x,z,w,d,flowers=true){
 box(x,.17,z,w,.34,d,0xc3b6a3);box(x,.35,z,w+.09,.1,d+.09,0xe6ded2);
 box(x,.48,z,w-.14,.24,d-.14,0x46743f);block(x,z,w,d);
 for(let j=0;j<w*d*1.26;j++){
  const u=x+(rand()-.5)*(w-.45),v=z+(rand()-.5)*(d-.45),y=.56+rand()*.22;
  ball(u,y,v,.44,.32,.41,choose(greenSet),rand()*TAU);
  if(flowers){let c=choose(flowerSet);for(let k=0;k<3;k++)ball(u+.19*cos(k*2.09),y+.27+rand()*.085,v+.19*sin(k*2.09),.125,.1,.145,c)}
 }
}
function lamp(x,z){streets.lamp(x,z)}
function bench(x,z,rot=0){
 for(let s of [-1,1])box(x+cos(rot)*s*.87,.23,z-sin(rot)*s*.87,.12,.46,.64,0x3c5661,rot);
 for(let j=-2;j<=2;j++)box(x+sin(rot)*j*.138,.469,z+cos(rot)*j*.138,2.49,.088,.113,0xbe7750,rot);
 for(let j=0;j<3;j++)box(x-.316*sin(rot),.605+j*.16,z-.316*cos(rot),2.49,.134,.078,0xb97649,rot);
 block(x,z,abs(cos(rot))*1.8+.7,abs(sin(rot))*1.8+.7);contact(x,z,2.7,1.65)
}
function pavilion(x,z,text){
 const step=PI/4,corner=step/2,c=cos(corner),s=sin(corner);
 const wood=0x813b2b,red=0xa54833,ink=0x472d29,brass=0xd8a65b;
 const stone=0xe6e4d9,white=0xf7f5e9,shade=0xbebdb4;
 // Each ring is a regular octagon. The four approaches face the flat sides.
 const oct=pavilion.oct??=new T.CylinderGeometry(1,1,1,8,1,false,corner);
 const disk=(y,r,h,color)=>unit(oct,x,y,z,r,h,r,color);
 function span(a,r,y,w,h,d,color,u=0){
  box(x+r*sin(a)+u*cos(a),y,z+r*cos(a)-u*sin(a),w,h,d,color,a)
 }
 function pole(a,r,y,radius,h,color){
  post(x+r*sin(a),y,z+r*cos(a),radius,h,color,a)
 }
 function beam(a,r0,h0,r1,h1,w,h,color){
  const dr=r1-r0,dy=h1-h0,r=(r0+r1)/2;
  box(x+r*sin(a),(h0+h1)/2,z+r*cos(a),w,h,Math.hypot(dr,dy)+.018,color,a,-Math.atan2(dy,dr))
 }
 disk(.034,3.59,.113,shade);disk(.093,3.54,.062,stone);disk(.124,3.32,.018,0xcac8bd);
 disk(.136,1.21,.011,0x9e9e98);disk(.143,1.14,.008,0xdedbd0);
 for(let j=0;j<8;j++){
  const a=j*step,b=a+corner;
  // White stone piers and carved panels on the four diagonal parapets.
  const px=x+3.32*sin(b),pz=z+3.32*cos(b);
  for(const [y,w,h,col] of [[.21,.35,.17,shade],[.62,.253,.72,stone],[.99,.32,.088,white],[1.07,.24,.085,stone]]){
   box(px,y,pz,w,h,w,col,b)
  }
  ball(px,1.18,pz,.124,.145,.124,white,b);
  if(j%2){
   const r=3.32*c,w=6.64*s;
   span(a,r,.24,w,.21,.25,shade);span(a,r,.36,w,.066,.275,white);
   span(a,r,.87,w,.09,.155,shade);span(a,r,.951,w,.105,.244,white);
   span(a,r,.61,.169,.54,.19,white);
   for(const k of [-1,1]){
    const u=k*w/4;
    span(a,r,.552,1.095,.355,.108,stone,u);
    span(a,r,.704,1.11,.07,.166,white,u);
    for(const side of [-1,1]){
     span(a,r+side*.056,.543,.83,.168,.016,shade,u);
     span(a,r+side*.067,.544,.77,.12,.018,stone,u);
     const rr=r+side*.079;
     box(x+rr*sin(a)+u*cos(a),.547,z+rr*cos(a)-u*sin(a),.152,.152,.027,white,a,0,corner*2)
    }
   }
   for(let i=-3;i<=3;i++){
    const u=i*w/6;
    block(x+r*sin(a)+u*cos(a),z+r*cos(a)-u*sin(a),.38,.38)
   }
  }
  // Stone drum foundations, vermilion timber columns and stepped brackets.
  block(x+2.62*sin(b),z+2.62*cos(b),.41,.41);
  for(const [y,r,h,col] of [[.217,.24,.171,shade],[.335,.211,.09,white],[.414,.177,.12,stone],
    [.485,.204,.051,white],[1.805,.147,2.61,wood],[.555,.163,.073,ink],[2.85,.159,.084,brass],[3.04,.186,.21,ink]]){
   pole(b,2.62,y,r,h,col)
  }
  span(a,2.62*c,3.105,2.15,.272,.205,wood);
  span(a,2.62*c+.106,3.095,1.74,.114,.028,ink);
  span(a,2.62*c,3.258,2.17,.057,.246,red);
  for(let k=0;k<3;k++)span(b,2.62+k*.09,3.14+k*.126,.44+.19*k,.128,.43+.215*k,k===1?red:ink);
  for(const k of [-1,1]){
   span(a,2.62*c,2.906,.43,.145,.152,wood,k*.742);
   span(a,2.62*c,2.79,.273,.097,.128,ink,k*.814)
  }
  beam(b,2.56,3.23,3.74,3.792,.168,.158,wood);
  // Upper open lantern, visible between the two roofs.
  pole(b,1.286,5.066,.094,1.337,red);
  span(a,1.286*c,5.521,1.05,.18,.16,wood);
  span(a,1.286*c,5.416,.982,.037,.146,brass);
  span(a,1.286*c,4.63,.996,.079,.113,wood);
  for(const k of [-1,1])span(a,1.286*c,5.036,.046,.826,.063,ink,k*.297);
  beam(b,1.15,5.38,2.737,5.944,.131,.139,wood);
  span(b,1.36,5.52,.49,.168,.665,ink)
 }
 disk(3.485,2.683,.174,ink);disk(3.388,1.956,.045,wood);
 disk(3.355,1.085,.036,ink);disk(3.318,.282,.069,brass);
 disk(4.497,1.477,.142,ink);disk(4.574,1.417,.063,red);
 disk(5.685,1.743,.171,ink);
 // One indexed roof sector, repeated eight times. Curvature, rolled tiles and
 // the eave soffit are ordinary vertex-coloured triangles in both renderers.
 function roof(tier,base,inner,radius,rise,lift){
  const count=tier?10:13,rows=9;
  function point(t,u,dy=0){
   const tip=u**4*t**4,r=inner+(radius-inner)*u+.185*tip;
   return [s*r*t,rise*(1-u)**1.82+lift*tip+dy,c*r]
  }
  const roofs=x<0?(pavilion.russet??=[]):(pavilion.roofs??=[]);
  if(!roofs[tier]){
   const pos=[],rgb=[],idx=[];
   function surface(cols,rows,vertex,flip=false){
    const start=pos.length/3;
    for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
     const [p,shade]=vertex(col,row),color=new T.Color(shade);
     pos.push(...p);rgb.push(color.r,color.g,color.b);
     if(col&&row){
      const k=start+row*(cols+1)+col,A=k-cols-2,B=k-1,C=k,D=k-cols-1;
      if(flip)idx.push(A,D,C,A,C,B);else idx.push(A,B,C,A,C,D)
     }
    }
   }
   const profile=[0,.022,.051,.022],tones=x<0?[0x903723,0xba5029,0xe98c42,0xbe5225]:[0x333e4d,0x566172,0x82909b,0x485463];
   surface(count*4,rows,(i,j)=>{
    const u=j/rows;
    return [point(i/(2*count)-1,u,profile[i%4]*(.19+.81*u)),tones[i%4]]
   });
   surface(count*4,1,(i,j)=>[point(i/(2*count)-1,1,j?-.133:profile[i%4]),j?0x292836:0x65717d]);
   surface(count*4,4,(i,j)=>[point(i/(2*count)-1,j/4,-.133),i%4===2?0x85412d:ink],true);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(idx);g.computeVertexNormals();roofs[tier]=g
  }
  for(let j=0;j<8;j++){
   const a=j*step,b=a+corner;
   unit(roofs[tier],x,base,z,1,1,1,0xffffff,a,0,0,leafMat);
   // Raised hip tiles curl up above the timber corner of the eave.
   for(let k=0;k<rows;k++){
    const p=point(1,k/rows),q=point(1,(k+1)/rows);
    beam(b,p[2]/c,base+p[1]+.052,q[2]/c,base+q[1]+.052,.119,.137,0x71808b)
   }
   const r=radius+.185,h=base+lift;
   beam(b,r-.028,h+.016,r+.1,h+.229,.108,.119,0x687580);
   beam(b,r+.09,h+.196,r+.13,h+.386,.07,.072,0x8a9399);
   for(let k=0;k<count;k++){
    const [u,y,d]=point((k+.5)*2/count-1,1);
    post(x+d*sin(a)+u*cos(a),base+y-.033,z+d*cos(a)-u*sin(a),.056,.077,0x56616e,a,PI/2)
   }
  }
 }
 roof(0,3.521,1.104,3.722,1.066,.422);
 roof(1,5.673,.053,2.895,1.435,.416);
 for(const [y,r,h,col] of [[7.09,.215,.143,0x38424d],[7.201,.161,.096,0x78828a],
   [7.311,.106,.145,0x39404a],[7.473,.066,.235,0x596875],[7.701,.039,.23,0x697581]]){
  post(x,y,z,r,h,col)
 }
 ball(x,7.512,z,.119,.147,.119,0x82898c,0,true);
 ball(x,7.786,z,.062,.083,.062,brass);
 for(const a of [0,PI]){
  span(a,2.574,2.994,1.572,.532,.09,ink);
  span(a,2.624,2.994,1.487,.451,.035,brass);
  sign(text,x,2.994,z+2.645*cos(a),1.427,.396,'#32231e','#ffe09b',a,'KaiTi')
 }
}

function sports(){
 // Main track and the uninterrupted paved sports area beside the gym.
 {
  const [cx,cz]=FIELD;
  let grain=52871;
  function sample(){grain=(Math.imul(grain,1664525)+1013904223)>>>0;return grain/4294967296}
  function paintWest(x,z,w,d,scale,draw){
   const map=texture(Math.round(w*scale),Math.round(d*scale),(c,W,D)=>{
    c.scale(W/w,D/d);c.translate(w/2,d/2);
    function line(a,b,u,v){c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()}
    draw(c,line);
    for(let i=0;i<w*d*10;i++){
     c.fillStyle=sample()>.5?'#fff1':'#28252613';
     c.fillRect((sample()-.5)*w,(sample()-.5)*d,.045+sample()*.07,.04+sample()*.06)
    }
   });
   flat(x,.046,z,w,d,0xffffff,new T.MeshLambertMaterial({map}))
  }
  paintWest(cx,cz,65,106,19,(c,line)=>{
   c.fillStyle='#49494d';c.fillRect(-32.5,-53,65,106);
   function lap(r){c.beginPath();c.roundRect(-r,-20.5-r,2*r,41+2*r,r)}
   c.fillStyle='#c95b60';lap(31.9);c.fill();
   c.fillStyle='#b55055';lap(24.3);c.fill();
   for(let i=0;i<16;i++){
    c.fillStyle=i%2?'#91b754':'#619347';c.fillRect(-21.2,-30+i*3.75,42.4,3.75)
   }
   c.strokeStyle='#ffe8dcbd';c.lineWidth=.068;
   for(let i=0;i<=8;i++){lap(24.3+i*.95);c.stroke()}
   c.strokeStyle='#ffeddb';c.lineWidth=.114;
   line(-31.9,20.5,-24.3,20.5);line(24.3,-20.5,31.9,-20.5);
   c.textAlign='center';c.font='bold .74px sans-serif';c.fillStyle='#fff6e9';
   for(let i=0;i<8;i++){
    const r=24.3+i*.95;
    c.fillText(String(i+1),-r-.475,22.1);
    line(-r,20.5-i*2.94,-r-.95,20.5-i*2.94);
    line(r,-20.5+i*2.94,r+.95,-20.5+i*2.94);
    for(let j of [-1,1])for(let h of [-12,0,12])line(r*j,h,(r+.27)*j,h)
   }
   c.strokeStyle='#f4f3de';c.lineWidth=.125;
   c.strokeRect(-19,-28.8,38,57.6);line(-19,0,19,0);
   c.beginPath();c.arc(0,0,5.55,0,TAU);c.stroke();
   c.fillStyle='#fffde5';c.beginPath();c.arc(0,0,.19,0,TAU);c.fill();
   for(let side=0;side<2;side++){
    c.strokeRect(-11.36,-28.8,22.72,9.32);c.strokeRect(-5.8,-28.8,11.6,3.5);
    c.beginPath();c.arc(0,-22.35,5.55,.545,PI-.545);c.stroke();
    c.beginPath();c.arc(0,-22.35,.17,0,TAU);c.fill();
    for(let k of [-1,1]){
     c.beginPath();c.arc(k*19,-28.8,.67,k<0?0:PI/2,k<0?PI/2:PI);c.stroke()
    }
    c.fillStyle='#dcbdae';c.fillRect(10,-38.4,5.25,2.35);c.fillRect(11.79,-36.05,1.67,5.98);
    c.fillStyle='#94aca0';c.beginPath();c.moveTo(-15,-32);c.lineTo(3,-32);c.lineTo(-10,-40.4);c.closePath();c.fill();
    c.fillStyle='#fffde5';c.rotate(PI)
   }
  });

  // White goal frames with a sloping mesh. Leave the track landing clear.
  for(let s of [-1,1]){
   const z=cz+s*28.8;
   for(let k of [-1,1]){
    const x=cx+k*3.66;
    box(x,1.27,z,.12,2.46,.12,ivory);box(x,.11,z+s*.72,.072,.07,1.44,ivory);
    box(x,1.28,z+s*.72,.055,2.78,.055,ivory,0,-s*.548);
    block(x,z,.12,.12)
   }
   box(cx,2.5,z,7.45,.12,.12,ivory);
   for(let i=0;i<=10;i++)box(cx,2.45-i*.235,z+s*i*.144,7.32,.016,.016,0xe7e7d9);
   for(let i=-14;i<=14;i++)box(cx+i*.25,1.275,z+s*.72,.016,2.752,.016,0xe7e7d9,0,-s*.55)
  }

  // Two blue banks of seats and a small central viewing platform.
  for(let mid of [cz-13.2,cz+13.2]){
   for(let i=0;i<7;i++){
    const x=-205.4-i*.685,h=.36+i*.345;
    box(x,h/2,mid,.692,h,17.95,0xbbada3);
    for(let side of [-1,1]){
     const z=mid+side*4.42;
     box(x,h+.095,z,.47,.19,7.62,i%3===0?0x3675b4:0x4289c3);
     box(x-.226,h+.257,z,.065,.235,7.62,0x2864a2);
     for(let j=-6;j<=6;j++)box(x,h+.192,z+j*.563,.46,.01,.022,0x235589)
    }
   }
   box(-209.99,1.58,mid,.17,3.16,18.05,0xba8a7b);
   box(-209.99,3.21,mid,.24,.12,18.06,ivory);
   block(-207.57,mid,4.99,18.04)
  }
  box(-207.55,.69,cz,4.96,1.38,7.6,0xb88a77);box(-207.55,1.45,cz,5.08,.14,7.68,ivory);
  for(let s of [-1,1]){
   for(let x of [-209.62,-205.56])post(x,2.88,cz+s*3.41,.096,2.82,ivory);
   box(-207.6,1.99,cz+s*3.43,4.17,.09,.09,0x647b86)
  }
  box(-207.45,4.32,cz,5.55,.22,8.22,0xeee1c8);block(-207.55,cz,4.98,7.64);

  westCourts(paintWest)
 }

 // Paint the east facilities in metres, with north at the top of the canvas.
 // The local generator keeps trees and pedestrians independent of texture detail.
 let state=19273;
 function noise(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 function surface(x,z,w,d,y,draw){
  const map=texture(Math.ceil(w*23),Math.ceil(d*23),(c,W,D)=>{
   c.scale(W/w,D/d);
   function line(x0,y0,x1,y1){c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
   draw(c,line);
   for(let j=0;j<w*d*16;j++){
    c.fillStyle=noise()>.5?'#fff1':'#34241a11';
    c.fillRect(noise()*w,noise()*d,.024+noise()*.08,.026+noise()*.068)
   }
  });
  flat(x,y,z,w,d,0xffffff,new T.MeshLambertMaterial({map}))
 }

 // A rose oval, an unmarked rectangular infield and the longer sprint straight.
 surface(94,20,34,76,.047,(c,line)=>{
  c.fillStyle='#526759';c.fillRect(0,0,34,76);
  c.fillStyle='#964253';c.fillRect(.4,50,17.5,25.5);
  c.fillStyle='#c7596b';c.fillRect(.4,0,5.1,76);
  function oval(r){c.beginPath();c.roundRect(17-r,18.6-r,2*r,32+2*r,r)}
  c.fillStyle='#cb5e70';oval(16.6);c.fill();
  c.fillStyle='#8da958';c.fillRect(5.56,17.6,22.88,34);
  for(let i=0;i<17;i++){c.fillStyle=i%2?'#aac26838':'#7d975225';c.fillRect(5.56,17.6+i*2,22.88,2)}
  c.fillStyle='#8caaa1';c.beginPath();c.moveTo(9,53);c.lineTo(23.5,53);c.lineTo(20.5,60.3);c.closePath();c.fill();
  c.lineWidth=.056;c.strokeStyle='#fae2d6c0';
  for(let i=0;i<=5;i++){
   const r=16.55-i;oval(r);c.stroke();
   line(17-r,.2,17-r,18.6);line(17-r,50.6,17-r,75.5)
  }
  c.strokeStyle='#fff1e9';c.lineWidth=.108;
  for(let v of [3,18.6,50.6,70,73.1])line(.45,v,5.45,v);
  c.font='bold .72px sans-serif';c.fillStyle='#fff6ef';c.textAlign='center';
  for(let k=0;k<5;k++){
   c.fillText(String(5-k),.95+k,72);
   line(28.55+k,48.85-1.2*k,29.55+k,48.85-1.2*k)
  }
 });

 // Six concrete courts with faded white keys, circles and arcs.
 surface(131,18,38,66,.051,(c,line)=>{
  c.fillStyle='#a59c94';c.fillRect(0,0,38,66);
  for(let z=0;z<22;z++)for(let x=0;x<12;x++){
   c.fillStyle='rgba(237,235,226,'+(.025+.14*noise())+')';c.fillRect(x*38/12,z*3,38/12-.025,2.978)
  }
  c.strokeStyle='#756f6a';c.lineWidth=.055;
  for(let i=1;i<3;i++)line(i*38/3,0,i*38/3,66);
  line(0,33,38,33);
  for(let i=0;i<3;i++)for(let mid of [15,51.6]){
   c.save();c.translate((i+.5)*38/3,mid);
   c.strokeStyle='#f8f3e4';c.lineWidth=.075;
   c.strokeRect(-5.58,-11.6,11.16,23.2);line(-5.58,0,5.58,0);
   c.beginPath();c.arc(0,0,1.56,0,TAU);c.stroke();
   for(let side=0;side<2;side++){
    c.fillStyle='#d9c6b184';c.fillRect(-1.96,-11.6,3.92,4.85);
    c.strokeRect(-1.96,-11.6,3.92,4.85);
    c.beginPath();c.arc(0,-6.75,1.54,0,TAU);c.stroke();
    c.beginPath();c.moveTo(5.09,-11.6);c.lineTo(5.09,-10.65);
    c.arc(0,-10.65,5.09,0,PI);c.lineTo(-5.09,-11.6);c.stroke();
    for(let s of [-1,1])for(let j=0;j<4;j++)line(1.96*s,-10.3+j*.87,2.22*s,-10.3+j*.87);
    c.rotate(PI)
   }
   c.restore()
  }
 });
 const hoop=new T.TorusGeometry(.23,.026,7,24),net=new T.TorusGeometry(.145,.008,4,12);
 for(let i=0;i<3;i++)for(let mid of [0,36.6])for(let s of [-1,1]){
  const x=112+(i+.5)*38/3,z=mid+12.23*s,b=z-1.13*s,r=b-.36*s;
  box(x,.22,z,.69,.42,.78,0x31566a);block(x,z,.72,.8);
  post(x,1.78,z,.106,3.45,0x286271);box(x,3.31,z-.57*s,.155,.145,1.15,0x275669);
  box(x,2.98,z-.49*s,.1,.095,1.19,0x467d82,0,.59*s);
  box(x,3.45,b,1.8,1.06,.076,0xfaf8e9);
  for(let k of [-1,1]){
   box(x+.881*k,3.45,b,.04,1.07,.096,0x274658);box(x,3.45+.51*k,b,1.8,.04,.096,0x274658);
   box(x+.3*k,3.278,b-.045*s,.038,.455,.015,0xb54d32);box(x,3.278+.213*k,b-.045*s,.63,.036,.015,0xb54d32)
  }
  box(x,3.05,b-.09*s,.15,.045,.2,0xcf3c20);unit(hoop,x,3.05,r,1,1,1,0xda4224,0,PI/2);
  unit(net,x,2.71,r,1,1,1,0xf9f7e9,0,PI/2);
  for(let j=0;j<9;j++)post(x+.185*sin(j*TAU/9),2.88,r+.185*cos(j*TAU/9),.007,.344,ivory,j*TAU/9,.24)
 }

 // Swimming lanes, starting blocks, drainage channels, and a shaded bench.
 const pool=162.4;
 flat(162,.059,36.5,18,47,0xe4e3d9);
 surface(pool,36.5,14.4,42,.073,(c,line)=>{
  const grad=c.createLinearGradient(0,0,14.4,42);
  grad.addColorStop(0,'#7cc8dc');grad.addColorStop(.5,'#65bada');grad.addColorStop(1,'#7dd4e7');
  c.fillStyle=grad;c.fillRect(0,0,14.4,42);
  for(let i=0;i<6;i++){
   const x=1.2+i*2.4;c.strokeStyle='#367597';c.lineWidth=.16;
   line(x,1.4,x,40.6);for(let v of [1.4,40.6])line(x-.59,v,x+.59,v)
  }
  c.strokeStyle='#ffffff64';c.lineWidth=.04;
  for(let j=0;j<2000;j++){let x=noise()*14.4,y=noise()*42;line(x,y,x+.09+noise()*.37,y+noise()*.16-.08)}
 });
 block(pool,36.5,14.68,42.46);
 for(let k=1;k<6;k++){
  const x=155.2+k*2.4;
  box(x,.094,36.5,.078,.073,41.9,0xf4efe1);
  for(let j=0;j<13;j++)box(x,.097,18.5+j*3,.082,.082,1.46,j<2||j>10?0xf18b56:0x3875ac)
 }
 for(let s of [-1,1]){
  box(pool+s*7.26,.093,36.5,.12,.102,42.32,ivory);
  box(pool+s*7.46,.068,36.5,.13,.022,42.32,0xa4acaf);
  box(pool,.092,36.5+s*21.07,14.55,.092,.15,ivory);
  for(let j=0;j<6;j++){
   let x=156.4+j*2.4,z=36.5+s*21.45;
   box(x,.28,z,.39,.47,.43,0xf3f0e7);box(x,.565,z,.67,.1,.65,0x407eb3);
   block(x,z,.65,.65)
  }
 }
 for(let z of [20,52]){
  for(let s of [-1,1])post(154.5,.53,z+.28*s,.035,1,0xd6dfe0);
  box(154.5,1.03,z,.075,.067,.63,0xd6dfe0);block(154.5,z,.13,.65)
 }
 for(let z of [33,38,43,48])post(151.45,1.5,z,.08,3,0x456274);
 box(152,3.02,40.5,2.48,.17,15.6,0xe4e2d9,0,0,.095);
 box(151.87,.36,40.5,.68,.66,14.85,0xabaca5);box(151.87,.7,40.5,.72,.09,14.9,0xd7c5af);
 block(151.76,40.5,.92,15.3)
}

const sx=29,sz=42;post(sx,.24,sz,3.34,.48,0xc8bca6);post(sx,.78,sz,1.54,.68,0x947e71);block(sx,sz,3.16,3.16);
ball(sx,1.51,sz,1.32,.76,.62,ivory,0,true);
for(let i=0;i<7;i++)ball(sx+1.1+.42*sin(i*.85),1.55+i*.3,sz,.23,.36,.226,ivory,0,true);
ball(sx+.98,3.43,sz,.4,.28,.25,ivory,0,true);ball(sx+1.46,3.38,sz,.3,.12,.16,0xec9d40);
for(let s of [-1,1])for(let i=0;i<6;i++)unit(geoRound,sx-.15-i*.26,2.76-i*.07,sz+s*(.84+.075*i),.29,1.84,.182,ivory,.25,-s*.44,.21+i*.086);
const flagMotion=flagCourt();
flat(-19,-.035,-40,448,440,0xf2f4dd,tileMat(448,440,true));
flat(0,-.56,0,1500,1500,0x6e9c65);
const paths=[];
function road(x,z,w,d,y=.022){paved(x,z,w,d,y);paths.push([x,z,w,d])}
// The previous landscape consumed a fixed part of the shared random stream
// between each of the lake, skyline and pedestrian passes. Reserve it so a
// different tree count cannot change the water or anyone's walk to class.
function landscapePass(draws,draw){
 const saved=seed;
 draw();
 seed=saved;
 for(let n=0;n<draws;n++)rand()
}
function walkNS(x,z0,z1,width=5,y=.021){road(x,(z0+z1)/2,width,abs(z1-z0),y)}
function walkEW(z,x0,x1,width=5,y=.019){road((x0+x1)/2,z,abs(x1-x0),width,y)}
for(let z of [-66,-34,-2,26])road(0,z,170,5,.018);
walkNS(-73,-92,69.5,5.5);walkNS(73,-101,69.5,5.5);
road(0,16,37,122,.027);

walkNS(-46,-94.9,-60.5,4.8,.022);
walkNS(48,-142,-101,5,.023);
walkNS(48,-101,-86.3,3,.024);
walkNS(48,-79.7,-66,3,.024);
walkEW(-101,48,60,4.8,.025);
road(111,-24,75,5,.021);
road(103,-67,56,5,.022);
for(const b of sites){
 if(b.kind==='dorm'||b.kind==='flat'||b.kind==='food')continue;
 if(b.kind==='lib'||b.kind==='admin')continue;
 const l=b.kind==='lab'?12:9;
 walkNS(b.x,worldZ(b,0),worldZ(b,l),5,.024);
 if(openSchool(b))walkNS(b.x,b.z-12.5,b.z>0?-2:-34,5,.026);
 if(b.kind!=='school'&&b.kind!=='lab'&&b.kind!=='gym')continue;
 for(const s of [-1,1])lamp(b.x+s*5.86,worldZ(b,b.kind==='gym'?1.65:3.41))
}
sports();
for(let z=-28;z<68;z+=14){
 for(let u of [-1,1])flat(10.15*u,.041,z,15.71,2.97,0x9a8375);
 flat(0,.044,z,4.96,2.97,0x816254)
}
for(let s of [-1,1]){
 flat(s*14.64,.04,17,.69,104,0x8e7665);
 flat(s*15.47,.04,17,.16,104,0x9b8676);
 for(let i=0;i<6;i++){
  flat(s*(24.9+i*7.4),.013,40.5,.66,49,0xe2ddc9);flat(s*43.4,.014,16+i*9.8,37.4,.69,0xe2ddc9)
 }
 for(const z of [-23,-2,24,44,64])lamp(s*17.52,z);
 for(const z of [29,49])bench(s*17.08,z,-s*PI/2)
}
ball(-29,1.19,42,3.51,1.88,1.48,0x9f9282,.12,true);sign('百 年 树 人',-29,1.42,43.35,4.16,.93,null,'#a12621',0,'KaiTi');block(-29,42,6.32,2.91);
landscapePass(13500,()=>{
 for(const s of [-1,1])for(const z of [-16,0]){
  bed(s*15.3,z,1.62,6.8);
  palm(s*17.56,z,.93)
 }
 for(const b of sites){
  if(!['school','lab'].includes(b.kind)||b.id==='t1'||b.id==='t2')continue;
  for(const s of [-1,1])bed(b.x+s*10,b.z+3.27,4.8,1.03,false)
 }
});
flush();
const shore=new T.CatmullRomCurve3([[-36,-77],[-37,-91],[-31,-102.85],[-27,-94],[-14,-91.72],[0,-92.55],[17,-99],[26,-109],[40,-121],[41,-109],[34,-94],[36,-80],[28,-72],[11,-71],[-7,-72],[-19,-69],[-29,-70]].map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.44).getSpacedPoints(180);
const coast=shore.slice(0,-1);
const shore2=coast.map(v=>new T.Vector2(v.x,v.z)),idxFace=T.ShapeUtils.triangulateShape(shore2,[]);
const pondMesh=new T.BufferGeometry().setFromPoints(coast);pondMesh.setIndex(idxFace.flat());pondMesh.computeVertexNormals();
const water=new T.Mesh(pondMesh,new T.MeshPhongMaterial({color:0x549996,side:T.DoubleSide,shininess:35,specular:0x8bc5bb}));water.position.y=.078;water.receiveShadow=true;scene.add(water);
function wet(x,z){
 if(x< -38||x>43||z< -122||z> -68)return false;
 let v=false;
 for(let j=0;j<180;j++){const a=shore[j],b=shore[j+1];if((a.z>z)!=(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)v=!v}
 return v
}
const shorePath=[];
for(let i=0;i<180;i++){
 const a=shore[i],b=shore[i+1],x=(a.x+b.x)/2,z=(a.z+b.z)/2,d=dist(a.x,a.z,b.x,b.z);
 const rot=Math.atan2(a.z-b.z,b.x-a.x),dx=sin(rot),dz=cos(rot);
 box(x,.115,z,d+.18,.145,.195,0xd9c4a4,rot);
 let side=wet(x+.51*dx,z+.51*dz)?-1:1;
 let u=x+side*dx*1.68,v=z+side*dz*1.68;
 shorePath.push([u,v]);flat(u,.056,v,d+.82,3.17,0x339abb,whiteMat,rot);
 flat(u+side*dx*1.21,.061,v+side*dz*1.21,d+.92,.21,0xf8c84e,whiteMat,rot);
 flat(u-side*dx*.98,.059,v-side*dz*.98,d+.84,1.1,0xcb6256,whiteMat,rot);
 if(i%3===0)post(x,.57,z,.059,.97,0x9e795b);
 box(x,.979,z,d+.1,.086,.087,0x885f49,rot);
 if(i%7===0&&v< -85){
  const lx=x+side*dx*2.93,lz=z+side*dz*2.93;
  if((abs(lx+33)>3.12||lz> -102.81)&&dist(lx,lz,-5.85,-119)>23.47)lamp(lx,lz)
 }
}
for(let i=0;i<800;i++){let x=rand()*78-37,z=-69-rand()*51;if(wet(x,z))flat(x,.115,z,.32+rand()*1.8,.064,choose([0x82bcaf,0x6db2a0,0x589887]))}
pavilion(-42,-80,'芬 芳 亭');pavilion(48,-83,'春 晖 亭');
for(let j=0;j<6;j++)rand(); // Ducks are animated in feed-ducks.js.
// Shore plantings are placed with the final road and doorway checks below.
flush();
for(let s of [-1,1]){
 // South gate, seen from the square and from the aerial camera.
 const x=s*11.1;
 box(x,1.55,77,11,3.2,1.26,0xcac4b7);
 box(x,.45,77,11.2,.9,1.52,0x716e65);
 box(x,3.23,77,11.2,.18,1.45,0xc0272d);
 block(x,77,11.32,1.59);
 for(const side of [-1,1]){
  sign('阳江市第一中学',x,1.98,77+side*.66,9.3,1.67,null,'#ab2326',side<0?PI:0,'KaiTi');
  for(let j=0;j<5;j++)box(s*(7.1+j*2.05),1.53,77+side*.633,.028,3,.014,0xb4ada0)
 }
 box(s*5.8,2.32,77,1.24,4.64,1.6,0xf2e6ce);
 box(s*5.8,2.26,76.17,.46,4.36,.09,0x9e4534);
 box(s*5.8,.41,77,1.5,.82,1.88,0x665e56);
 box(s*5.8,4.18,77,1.69,.22,2.03,0xa87851);
 box(x,.21,75.4,9.4,.42,1.47,0xe4d8c5);
 block(x,75.4,9.4,1.47);
 box(x,.45,75.4,9.09,.11,1.28,0x476748);
 for(let j=-6;j<=6;j++){
  ball(x+j*.67,.58,75.51,.93,.56,.87,j%2?0x488059:0x699247,0,true);
  for(let k of [-1,1])ball(x+j*.67+k*.15,.69,75.12,.21,.19,.21,k===1?0xffb662:0xed6659,0,true)
 }
}
box(0,4.48,77,14.02,.32,2.74,0xe6e0d5);
box(0,4.82,77,15.38,.36,3.27,0x9c3831);
box(0,5.06,77,15.58,.12,3.39,0xead7b1);
for(let j=-3;j<=3;j++)lightbar(j*1.78,4.29,76.2,.77,.07,.31);
sign('南　门',0,4.663,75.34,2.11,.58,'#90332b','#ffedc1',PI,'KaiTi');
perimeter.build();
for(let z of [94,108])flat(0,.023,z,855,13.3,0x777d7a);
for(let j=-20;j<20;j++)for(let z of [94,108])flat(j*18,.027,z,9,.12,ivory);
// Even spacing at the perimeter leaves the skyline visible behind the roofs.
landscapePass(11812,()=>{
 for(let x=-206;x<=170;x+=10){
  post(x,2.77,-260,.29,5.47,bark);
  ball(x,5.52,-260,4.3,3.66,5.15,choose(greenSet),0,true)
 }
});
for(let j=0;j<55;j++){let x=rand()*640-320,h=rand()*18+7;box(x,h/2,-359-rand()*23,8+rand()*15,h,16,0xadc1c5)}
landscapePass(15915,()=>{
 // Canopies beyond the fence, outside the playable grounds.
 for(const s of [-1,1])for(let z=-239;z<=72;z+=14){
  const q=4.5+rand()*.85;
  unit(geoLeaf,(s<0?-230:194),4.55,z,q,3.9,q,choose(greenSet),rand()*5,0,0,leafMat)
 }
});
flush();
for(let i=0;i<89;i++){
 const x=i*13-571;
 const h=15+rand()*31;
 ball(x,-6,-433-rand()*66,55+rand()*100,h,55+rand()*40,choose([0x789b84,0x7d9e85,0x618573,0x719680]),rand()*2,true);
 if(i%2)ball(x,1,355+rand()*98,125,h*.9,86,0x65876d,rand(),true)
}
for(let i=0;i<110;i++){
 let x=(i%2?1:-1)*(471+rand()*124),z=rand()*850-460;
 ball(x,-3,z,93,rand()*33+9,116,0x688b70,0,true)
}
for(let i=0;i<168;i++){
 let s=i%3, xx=s===0?196+rand()*24:s===1?rand()*320-160:-233-rand()*31,zz=s===1?122+rand()*21:rand()*254-158;
 const q=3+rand()*6;
 ball(xx,3.84,zz,q,q*.69,q,choose(greenSet),0,false);
}
for(let i=0;i<40;i++){
 let x=rand()*502-251,z=rand()*63+162,h=5+rand()*18;
 box(x,h/2,z,14,h,17,choose([0xc9c6bb,0xc3bbae,0xa0aea3]));box(x,h,z,14.43,.27,17.6,0xbb7f65)
}
flush()

// The riverside bends beyond the east courts. A tree belt follows both banks.
const bends=new T.CatmullRomCurve3([[-611,-363],[-140,-347],[-40,-331],[77,-319],[173,-301],[287,-113],[293,2],[279,121],[338,264],[501,392]].map(([x,z])=>new T.Vector3(x,0,z)),false,'catmullrom',.47).getSpacedPoints(171);
for(let i=1;i<bends.length;i++){
 const a=bends[i-1],b=bends[i],x=(a.x+b.x)/2,z=(a.z+b.z)/2,rot=Math.atan2(a.z-b.z,b.x-a.x),width=79+6*sin(i*.25),len=a.distanceTo(b);
 flat(x,.088,z,len+3.7,width,0x739f98,whiteMat,rot);
 for(let side of [-1,1]){
  const dd=(width/2+1.08)*side;
  flat(x+sin(rot)*dd,.132,z+cos(rot)*dd,len+3.4,3.58,0xb2baa1,whiteMat,rot);
  for(let j=0;j<4;j++){
   const r=dd+side*(4+rand()*13),k=rand()*len-len*.5,xx=x+sin(rot)*r+cos(rot)*k,zz=z+cos(rot)*r-sin(rot)*k;
   const sz=rand()*3+3.2;
   if(xx>192||zz< -261||zz>88||xx< -193)ball(xx,sz*.79,zz,sz,sz*.91,sz*1.03,choose(greenSet),rot,true);
  }
 }
 if(i%2===1)for(let j=0;j<5;j++)flat(x+rand()*31-16,.101,z+rand()*23-12,2+rand()*7,.14,0x92b6a6,whiteMat,rot)
}
// The senior courtyard faces the small football pitch.
flat(102,.027,-67.84,43,15,0xc9c1b7);
for(let t=0;t<6;t++)flat(93+t*4.5,.059,-64,2.83,4.03,0xaba8a0);
// Road, low perimeter hedge and narrow watercourse behind the pool.
road(132,-37.3,5.6,107,.023);road(111,-94,48,5.4,.025);road(84,-101,6,17.6,.026);road(98,-34,73,4.61,.021);
road(151,-6,4.2,45,.021);road(134,55,35,5.3,.024);
for(let x of [155.7,166.36]){
 flat(x,.039,-17,8.7,50,0x466a5c);flat(x,.048,-17,7.78,48.5,0x4e7f76);block(x,-17,8.05,49.3);
 for(let k=0;k<21;k++)flat(x+rand()*4-2,.064,rand()*47-41,1+rand()*2,.103,0x709e8e);
}
landscapePass(6714,()=>{
 for(let z=-88;z<=-52;z+=12)for(let x=141;x<=165;x+=12){
  post(x,2.3,z,.17,4.6,bark);block(x,z,.36,.36);
  const q=3.5+rand()*.37;treePoints.push([x,z,q/3.2]);
  unit(geoLeaf,x,q+1.4,z,q,q*.87,q,choose(greenSet),rand()*6,0,0,leafMat)
 }
});
flush();

// The upper gym floor is one hall, with independently walkable exterior stairs.
arena.build();
// 三饭: small, separate handcarts on the public side of the school railings.
{
 flat(-225.3,.02,16,4.45,31,0xbcb8ac);
 for(const [i,{x,z,name,color,price}] of streetCarts.entries()){
  const cream=0xffefc8,metal=0xd1dadb,dark=0x363a41,skin=0xe7ae85;
  // Spoked cart wheels, foot brake and push handle.
  for(const s of [-1,1]){
   const a=x+s*.48;
   for(const t of [-.73,.73]){
    post(a,.29,z+t,.28,.109,dark,0,0,PI/2);
    post(a+s*.062,.29,z+t,.202,.021,metal,0,0,PI/2);
    post(a+s*.084,.29,z+t,.071,.04,dark,0,0,PI/2)
   }
   box(x+s*.36,.91,z+1.22,.044,.047,.64,dark);
   post(x+s*.45,1.67,z-1,.032,1.53,metal);
   post(x+s*.45,1.67,z+1,.032,1.53,metal)
  }
  box(x,.91,z+1.52,.78,.059,.069,dark);
  box(x,.655,z,.94,.626,2.15,color);
  box(x,.981,z,1.08,.078,2.28,metal);
  // Fabric canopy above the fence line, scalloped valance and price board.
  const h=2.55+.06*(i%3);
  for(let k=-5;k<=5;k++){
   const cloth=k%2?cream:color;
   box(x-.16,h,z+k*.224,1.92,.061,.225,cloth,0,0,-.105);
   box(x+.79,h-.18,z+k*.224,.039,.196,.225,cloth);
   ball(x+.79,h-.28,z+k*.224,.026,.073,.114,cloth)
  }
  sign(name+'  '+price+'元',x+.834,h+.146,z,2.19,.45,'#fff0c7','#632e18',PI/2);
  lightbar(x+.33,h-.16,z,.064,.045,1.75);
  // Vendor in an apron and cap, facing east across the counter.
  const a=x-.89,t=z+.18;
  for(const s of [-1,1]){
   box(a,.446,t+s*.117,.213,.82,.171,dark);
   box(a+.046,.1,t+s*.117,.314,.149,.184,0x292f36);
   box(a+.065,1.26,t+s*.277,.197,.34,.158,cream,0,0,.22);
   box(a+.279,1.124,t+s*.274,.34,.126,.135,skin,0,0,-.16);
   ball(a+.475,1.095,t+s*.27,.104,.082,.084,skin,0,true)
  }
  box(a,1.106,t,.368,.68,.477,cream);
  box(a+.186,1.068,t,.048,.598,.415,color);
  post(a,1.47,t,.1,.175,skin);
  ball(a,1.686,t,.214,.25,.217,skin,0,true);
  for(const s of [-1,1])ball(a+.192,1.71,t+s*.081,.024,.034,.024,dark);
  ball(a+.202,1.594,t,.021,.087,.172,0xf4fcfc,0,true);
  post(a,1.904,t,.232,.145,color);
  box(a+.213,1.853,t,.25,.026,.39,color);
  if(i<2){
   for(const dz of [-.62,0]){
    post(x,1.155,z+dz,.29,.28,metal);
    post(x,1.315,z+dz,.304,.05,cream);
    post(x,1.372,z+dz,.069,.07,dark)
   }
   for(let j=0;j<5;j++)post(x,1.06+j*.062,z+.639,.182,.055,cream)
  }else{
   for(let k=-3;k<=3;k++){
    const b=z+k*.268;
    post(x+.17,1.17,b,.11,.29,i===2?0xffc845:cream);
    post(x+.17,1.33,b,.119,.036,0xffffff);
    post(x+.17,1.42,b,.016,.194,color)
   }
  }
 }
 flush()
}
walkEW(-92,-215.5,-46,5.85,.026);walkEW(-105.5,-96,-80,4.72,.023);
walkNS(-86.5,-143,-66,5,.025);
walkNS(-33,-143,-105.5,4.6,.024);
walkEW(-110,-108.7,-86.5,5,.024);walkEW(-117,-86.5,byId.food.x,5,.024);
walkNS(byId.gym.x,-92,-86,5,.025);
walkNS(-144,-92,69.5,5.35,.024);
walkNS(-196,-245.5,-92,4.8,.026);
walkEW(-155.4,-196,-165,4.68,.04);
walkEW(-47.7,-215.5,-139.5,4.5,.029);
walkEW(-16.2,-144,-73,5.5,.033);
mealHalls.build();
// Connect each stair apron to the main north/south circulation paths.
walkNS(-103.85,-133.3,-131,3.9,.035);
walkEW(-139.62,byId.food.x-4.5,byId.food.x+13,3.37,.038);
walkNS(byId.food.x-4.85,-96,-92,3.9,.039);

// The entry is at the foot of the south wall stair. Keep the pavement
// outside the closed kitchen wing all the way around the corner.
walkEW(-87.37,-121.65,-104.2,3.37,.038);

flush();
flat(-171,.034,-44,42,11,0xbeb6ad);
flush();

// Courtyard gates and teaching staff flats. Leave a clear walk at each door.
walkEW(-179,-215.5,-33,5.25,.035);
walkEW(-143,-110,122,5.25,.031);
walkEW(-132.95,-215.5,-110,3.25,.032);
walkNS(-99,-245.5,-94,5.1,.027);
walkNS(-33,-245.5,-143,5.1,.027);
walkNS(-165,-245.5,-92,5,.029);
// Turn between the dorm and the extended west wing of the staff flats.
walkNS(46,-245,-162.5,4.6,.029);
walkEW(-164.8,31.7,48.3,4.6,.031);
walkNS(34,-164.8,-143,4.6,.029);
walkNS(122,-167,-94,4.6,.029);
walkEW(-105,108,176.5,4.64,.031);
walkEW(-67,131,176.5,4.2,.033);
walkNS(123,55,69.5,3.35,.033);
walkNS(162,59.8,69.5,3.35,.033);
walkEW(-227,-99,46,4.2,.026);
walkEW(-192,-33,-26.5,5.31,.038);
walkNS(-132,-184.2,-179,5.22,.032);
walkNS(-66,-196,-143,5.45,.034);
// Staff B has two separate wings with a garden between them. No bridge above the court.
walkEW(-155.4,-165,-99,4.68,.041);
walkNS(-110,-179,-132.95,4.8,.036);
walkNS(-135.5,-162.9,-147.9,5.55,.037);
for(const mid of [-148,-123])for(const z of [-159.77,-151.03]){
 flat(mid,.041,z,15.39,3.8,0xbfbcaf);flat(mid,.048,z,14.65,3.36,0x85a457);
 for(let s of [-1,1]){
  const x=mid+3.71*s,y=z;
  // Small pruned trees expose the balconies and leave the central path unobstructed.
  post(x,1.65,y,.136,3.22,bark);post(x,.43,y,.143,.81,ivory);block(x,y,.30,.30);
  treePoints.push([x,y,.65]);contact(x,y,2.39,2.28,.053);
  for(let j=0;j<7;j++){
   const a=j*2.4+x*1.7+y*.41,xx=x+.96*cos(a),zz=y+.91*sin(a),h=3.65+.36*cos(a*2);
   post((x+xx)/2,2.81,(y+zz)/2,.06,1.43,bark,PI/2-a,.74);
   unit(geoLeaf,xx,h,zz,1.24,1.2,1.19,j%3===1?0x5e963f:0x528944,a,0,0,leafMat);
   unit(geoBall,x+1.78*cos(a),h+.16,y+1.57*sin(a),.63,.58,.69,j%2?0x6fa144:0x87ab55,a,0,0,whiteMat)
  }
  unit(geoLeaf,x,4.63,y,1.69,1.21,1.69,0x78a94f,.31,0,0,leafMat)
 }
}
for(let s of [-1,1])for(let j=-2;j<=2;j++)flat(-135.5+j*.85,.048,-155.4+s*3.7,.41,1.36,0xb87253);
walkNS(68,-148,-143,4.6,.039);
// Connect the west-facing forecourt to both the lake and the north road.
walkNS(60,-143,-95,4.7,.031);
walkEW(torchBase.z,48,byId.annex.x,5,.029);
road(byId.annex.x-8.5,torchBase.z,17,16,.036);
walkEW(-95,48,132,4.4,.028);
flush();
residences.build();

// Elevated galleries. Layout and collision prisms are shared by the web game and the engine export.
const galleryColliders=[];
function inGallery(x,z,f){
 if(x>75&&f>=1&&f<=5)return x>=77.96&&z>=-77.78&&z<=-56.82&&(x<=80.04||x<81.85&&(abs(z+57.92)<.94||abs(z+76.68)<.94));
 const u=abs(x);
 if(f<1||f>5||u<20.18||u>27.94||z< -48.78||z>17.39)return false;
 if(u>=21.96&&u<=24.04)return true;
 if(u<21.96)return f<=4&&abs(z+47.68)<.94&&(u>21.28||z<=byId.office.z-1.08);
 return [byId.a,byId.b,byId.c].some(b=>{
  const end=abs(b.x)-u,v=z-b.z;
  return end>=20.19&&abs(v+1.68)<.94&&(end>21.28||v<=-1.08)
 })
}
for(const s of [-1,1]){
 const wings=s<0?[byId.a,byId.b,byId.c]:[byId.lab1,byId.lab2,byId.lab];
 const edge=0xead9c3,red=0xcf9376,metal=0x536a69;
 const support=(x,z,w,d,t,h)=>galleryColliders.push([s*x,z,w,d,t,h]);
 function platform(x,z,w,d,y,cap=false){
  box(x*s,y-.145,z,w,.29,d,cap?0xbe967b:0xece2cd);
  if(!cap&&y>0)support(x,z,w,d,y,.29)
 }
 function guard(x,z,w,d,y){
  if(y===0)return;
  box(s*x,y+.322,z,w,.664,d,edge);
  box(s*x,y+.703,z,w,.096,d,red);
  box(s*x,y+1.145,z,w,.063,d,metal);
  const count=Math.ceil(max(w,d)/1.26);
  for(let j=0;j<count;j++)box(s*(x+(w>.2?w*((j+.5)/count-.5):0)),y+.91,z+(d>.2?d*((j+.5)/count-.5):0),.043,.45,.043,metal);
  support(x,z,w,d,y+1.18,1.18)
 }
 function edgeWall(x,holes,y){
  let cursor=-49.1;
  for(const center of [...holes.sort((a,b)=>a-b),18.99]){
   const stop=center-1.29;
   if(stop>cursor+.08)guard(x,(cursor+stop)/2,.134,stop-cursor,y);
   cursor=center+1.29
  }
 }
 function suspendedLabel(text,y,z,w,h,bg,fg,reverse=false){
  const rise=H-.29-y%H-h/2,back=z+(reverse?1:-1)*.04;
  box(s*23,y,back,w+.028,h+.022,.052,metal);
  for(const offset of [-.32,.32])box(s*23+offset*w,y+(h+rise)/2,back,.034,rise+.012,.034,metal);
  sign(text,s*23,y,z,w,h,bg,fg,reverse?PI:0)
 }
 for(let k=0;k<=5;k++){
  const h=k*H;
  platform(23,-15.7,2.95,66.92,h,k===5);
  for(const b of wings){
   // End each spur flush with the 2.95-wide spine and 42.2-wide gallery.
   const z=b.z-1.68,start=23+2.95/2,w=abs(b.x)-21.1-start,x=start+w/2;
   platform(x,z,w,2.72,h,k===5);
   if(k<5)for(const sign of [-1,1])guard(x,z+sign*1.305,w+.08,.14,h)
  }
  if(k<=4)platform(21.3125,-47.68,.425,2.72,h,k===4);
  if(k===5)continue;
  edgeWall(24.395,wings.map(b=>b.z-1.68),h);
  edgeWall(21.605,k<4?[-47.68]:[],h);
  if(k<4)for(let sign of [-1,1])guard(21.26,-47.68+1.305*sign,.697,.14,h);
  for(let z of [-49.1,17.7])guard(23,z,2.91,.13,h);
  for(const b of wings){
   const text=b.name+'  '+(k+1)+'F';
   if(b.z>-46||k===4)suspendedLabel(text,h+2.96,b.z-2.98,2.52,.523,'#146562','#fffaf0');
   suspendedLabel(text,h+2.96,b.z-.38,2.52,.523,'#146562','#fffaf0',true)
  }
  if(k<4)suspendedLabel(s<0?'实验楼西 ←  → 校史展':'校史展 ←  → 实验楼东',h+2.95,-45.36,2.62,.51,'#824929','#fff8de');
  if(k<4)suspendedLabel('↑  直达校史展',h+2.82,11.42,2.23,.47,'#754427','#fff8de');
  for(let z=-46;z<17;z+=7)lightbar(s*23,h+3.61,z,1.6,.064,.125)
 }
 for(let z of [-49.12,-44.8,-37,-31,-24.6,-18.22,-11.9,-3.28,3,10.6,17.7]){
  box(21.56*s,9.773,z,.272,19.56,.33,0xe6d2b2);block(21.56*s,z,.272,.33);
  support(21.56,z,.272,.33,19.54,19.54)
 }
 for(const b of wings){
  const h=b.levels*H,t=openSchool(b)?H:0;
  box(b.x+s*18.52,(h+t)/2,b.z-12.69,4.12,h-t+.77,2.28,0xd59a83);
  if(!t)block(b.x+s*18.52,b.z-12.83,4.02,2.53);
  for(let j=t?1:0;j<5;j++)box(b.x+s*18.52,j*H+1.9,b.z-13.87,3.18,1.6,.12,0x829ea4)
 }
}
flush()


// The two senior blocks share a short north-south gallery, independent of the central group.
{
 const slab=(x,z,w,d,y,c,thick=.29,collide=true)=>{
    box(x,y-thick/2,z,w,thick,d,c);
    if(y>0&&collide)galleryColliders.push([x,z,w,d,y,thick])
 };
 const guard=(x,z,w,d,y)=>{
  slab(x,z,w,d,y+.78,0xe6cfb8,.78);
  slab(x,z,w,d,y+1.143,0x516968,.077);
  const count=Math.ceil(Math.max(w,d)/1.36);
  for(let j=0;j<count;j++){
   let offset=(j+.5)/count-.5;
   box(x+w*offset,y+.937,z+d*offset,.054,.377,.054,0x566866)
  }
 };
 for(let f=0;f<=5;f++){
   const h=f*H;
   slab(79,-67.3,2.92,21.48,h,0xe8d8be,.29,f<5);
   for(let z of [-57.92,-76.68])slab(80.715,z,.712,2.72,h,0xe8d8be,.29,f<5);
   if(f>0&&f<5){
    guard(77.62,-67.3,.14,21.42,h);
    guard(80.38,-67.3,.14,16.08,h);
    for(let z of [-56.625,-77.975])guard(79.31,z,3.48,.14,h);
    for(let z of [-59.23,-75.37])guard(80.71,z,.76,.14,h)
   }
   if(f===5)break;
   sign('② 高三楼',79,h+2.887,-75.26,2.22,.521,'#146562','#fffaf0');
   sign('① 高三楼',79,h+2.887,-59.30,2.22,.521,'#146562','#fffaf0',PI);
   for(let z=-74;z<-58;z+=7)lightbar(79,h+3.61,z,1.6,.064,.125)
 }
 for(let z of [-77.9,-72,-65,-59,-56.68]){
   box(77.6,9.775,z,.26,19.55,.33,0xd0997a);block(77.6,z,.26,.33);
   galleryColliders.push([77.6,z,.26,.33,19.54,19.54])
 }
 // Outside of the west gallery. Keep its walking surface and guardrails clear.
 for(const z of [-70.9,-63.7]){
   box(77.61,5.41,z,.22,4.25,.15,0x314855);
   for(const y of [3.79,7.35])box(77.57,y,z,.59,.12,.15,0x465563)
 }
 box(77.35,5.47,-67.3,.36,4.23,10.8,0x342e31);
 box(77.155,5.47,-67.3,.075,4.01,10.59,0x281729);
 for(let dz of [-5.38,5.38])box(77.13,5.47,-67.3+dz,.11,4.22,.092,0xdb8a45);
 for(let dy of [-2.08,2.08])box(77.12,5.47+dy,-67.3,.12,.086,10.81,0xe0a76e);
 for(let n=-3;n<=3;n++)box(77.538,5.47,-67.3+n*1.38,.025,4.14,.053,0x514747);
 flush()
}
let fountainMotion=()=>{};
// White birds on the southeast lakeside plaza, between the two footpaths.
{
 const X=40.7,Z=-72.8,yaw=.92,cy=cos(yaw),sy=sin(yaw);
 const white=0xfafbf6,porcelain=0xe4ecec,basalt=0x343d42;
 const wx=(u,v)=>X+u*cy+v*sy,wz=(u,v)=>Z-u*sy+v*cy;
 let state=7453;
 function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 paved(X,Z,8.95,8.94,.033);
 // A stepped granite lip. Thin horizontal slices keep collision close to the circle.
 const drum=new T.CylinderGeometry(1,1,1,80);
 function disk(r,y,h,c){unit(drum,X,y,Z,r,h,r,c)}
 disk(4.06,.055,.086,0x9d9f9c);
 disk(3.99,.122,.121,basalt);
 disk(3.91,.178,.072,0x59757a);
 const lip=new T.LatheGeometry([[3.69,.182],[3.69,.244],[3.72,.277],[3.94,.277],[3.995,.237],[3.995,.159]]
   .map(p=>new T.Vector2(...p)).reverse(),80);
 unit(lip,X,0,Z,1,1,1,0x39474d);
 for(let i=-10;i<=10;i++){
  const z=i*.38;
  block(X,Z+z,2*Math.sqrt(3.99*3.99-z*z),.383)
 }
 const ripples=texture(512,512,(c,w,h)=>{
  const grad=c.createRadialGradient(256,256,4,256,256,256);
  grad.addColorStop(0,'#467a80');grad.addColorStop(.34,'#639ba3');
  grad.addColorStop(.85,'#508a95');grad.addColorStop(1,'#305665');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let j=0;j<8600;j++){
   const u=rnd()*w,v=rnd()*h;
   c.strokeStyle=j%4?'#2145544c':'#e3ffff95';c.lineWidth=.6+1.2*rnd();
   c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+3,v+rnd()*3-1.5,u+4+rnd()*8,v+rnd()*2-1);c.stroke()
  }
 });
 const poolMat=new T.MeshPhongMaterial({map:ripples,shininess:52,specular:0x678990});
 unit(new T.CircleGeometry(3.71,80),X,.222,Z,1,1,1,0xffffff,0,-PI/2,0,poolMat,false);
 disk(.99,.273,.126,0xb5c5c7);disk(.812,.376,.11,porcelain);
 box(X,.521,Z,1.29,.207,.796,white,yaw);

 // Bend a cylinder through oval cross-sections. Profile entries give local
 // position, radius in the silhouette and radius in depth. All surfaces are
 // ordinary indexed meshes with baked positions and normals for the UE export.
 function sweep(profile){
  const path=new T.CatmullRomCurve3(profile.map(p=>new T.Vector3(p[0],p[1],p[2])),false,'catmullrom',.49);
  const sides=12,steps=(profile.length-1)*4;
  const geo=new T.CylinderGeometry(1,1,1,sides,steps,true),pos=geo.attributes.position;
  const front=new T.Vector3(0,0,1);
  for(let j=0;j<=steps;j++){
   const t=j/steps,p=path.getPoint(t),dir=path.getTangent(t);
   const up=new T.Vector3().crossVectors(front,dir).normalize(),depth=new T.Vector3().crossVectors(dir,up);
   const n=min(floor(j/4),profile.length-2),mix=j/4-n;
   const r=profile[n][3]*(1-mix)+profile[n+1][3]*mix,d=profile[n][4]*(1-mix)+profile[n+1][4]*mix;
   for(let i=0;i<=sides;i++){
    const a=i*TAU/sides,v=p.clone().addScaledVector(up,r*sin(a)).addScaledVector(depth,d*cos(a));
    pos.setXYZ(j*(sides+1)+i,v.x,v.y,v.z)
   }
  }
  geo.computeVertexNormals();geo.computeBoundingSphere();return geo
 }
 const tall=sweep([[.19,.53,-.08,.28,.264],[-.195,.767,-.064,.201,.184],[-.51,1.14,-.033,.175,.14],
  [-.57,1.644,-.012,.127,.116],[-.406,2.122,0,.098,.087],[-.067,2.472,.016,.088,.106],[.22,2.626,.025,.06,.068]]);
 const low=sweep([[-.202,.58,.032,.211,.202],[-.392,.96,.087,.146,.14],[-.343,1.385,.137,.102,.122],
  [-.087,1.661,.165,.096,.106],[.244,1.733,.17,.062,.072],[.51,1.784,.19,.043,.05]]);
 unit(tall,X,0,Z,1,1,1,white,yaw);unit(low,X,0,Z,1,1,1,porcelain,yaw);
 // Three swans at different stages of take-off, seen in profile from both banks.
 const body=sweep([[-.68,.077,0,.001,.001],[-.448,.031,0,.088,.114],[-.213,.005,0,.138,.163],
  [.016,0,0,.131,.171],[.19,.003,0,.092,.103],[.394,.003,0,.048,.055],
  [.576,.038,0,.038,.046],[.745,.126,0,.035,.041],[.862,.23,0,.038,.047],
  [.939,.265,0,.052,.057],[1.008,.251,0,.032,.031],[1.119,.215,0,.001,.001]]);
 const wings=[-1,1].map(s=>sweep([[.014,.004,s*.058,.069,.061],[-.018,.127,s*.263,.226,.083],
  [-.097,.308,s*.49,.26,.072],[-.193,.49,s*.674,.226,.056],[-.343,.685,s*.839,.15,.043],
  [-.48,.802,s*.994,.078,.032],[-.566,.929,s*1.094,.002,.003]]));
 function bird(u,h,v,q,bank,pitch,heading,span){
  const x=wx(u,v),z=wz(u,v);
  unit(body,x,h,z,q,q,q,white,yaw+heading,bank*.24,pitch);
  for(let i=0;i<2;i++)unit(wings[i],x,h,z,q*span,q*span,q*span,i?white:porcelain,yaw+heading,bank,pitch)
 }
 bird(.274,2.647,.026,1,-.26,.40,.178,.98);
 bird(.55,1.809,.191,.945,1.42,-.057,.14,.55);
 bird(.941,.784,-.363,.765,-.28,.078,.43,.59);
 unit(geoRound,wx(.826,-.35),.574,wz(.826,-.35),.166,.225,.142,porcelain,yaw);

 // Fine inward jets, a second spray at the crest and small rings at touchdown.
 const jet=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,0,0),
   new T.Vector3(0,2,-.31),new T.Vector3(0,0,-.62)),20,.017,6,false);
 const ring=new T.TorusGeometry(1,.027,4,32);
 const drops=[],circles=[];
 const nozzles=[54,90,126,198,231,269,305,340];
 for(const [j,degrees] of nozzles.entries()){
  const a=yaw+degrees*PI/180,u=sin(a),v=cos(a),x=X+3.115*u,z=Z+3.115*v;
  const h=j%2?1.83+.26*rnd():2.33+.22*rnd();
  post(x,.274,z,.058,.118,0x556369);
  unit(jet,x,.235,z,1,h,1,0xc8ecf4,a,0,0,whiteMat,false);
  for(let k=0;k<17;k++){
   const t=.36+.64*rnd(),r=.031+rnd()*.11,y=.237+4*h*t*(1-t);
   drops.push({x,z,u,v,h,r,t,jitter:rnd()-.5});
   unit(geoBall,x-.62*t*u+(rnd()-.5)*r,y+.134*rnd(),z-.62*t*v+(rnd()-.5)*r,
     .009+rnd()*.011,.025+rnd()*.041,.011,j%3?0xdbfcff:0xf4ffff,0,0,0,whiteMat,false)
  }
  for(let k=0;k<3;k++){
   const r=.105+k*.114;
   circles.push({x:x-.62*u,z:z-.62*v,t:k/3+j*.19});
   unit(ring,x-.62*u,.232+k*.002,z-.62*v,r,r,.068,k===2?0x89babb:0xc6eeee,0,-PI/2,0,whiteMat,false)
  }
  unit(geoRound,x-.62*u,.237,z-.62*v,.111,.037,.097,0xd3f4f1,0,0,0,whiteMat,false)
 }
 const prev=scene.children.length;
 flush();
 const pieces=scene.children.slice(prev),spray=pieces.find(o=>o.geometry===geoBall&&o.count===drops.length),waves=pieces.find(o=>o.geometry===ring);
 if(spray&&waves){
   const temp3=new T.Object3D();
   spray.frustumCulled=false;waves.frustumCulled=false;
   fountainMotion=time=>{
     const range=dist(cam.position.x,cam.position.z,X,Z);
     spray.visible=waves.visible=range<65;
     if(!spray.visible)return;
     drops.forEach(({x,z,u,v,h,r,t,jitter},i)=>{
       const p=(time*Math.sqrt(9.81/(8*h))+t)%1,drift=p*p*r*jitter;
       temp3.position.set(x-.62*p*u+drift*v,.237+4*h*p*(1-p),z-.62*p*v-drift*u);
       temp3.scale.set(.012,.03+.024*abs(1-2*p),.013);temp3.rotation.set(0,0,0);temp3.updateMatrix();spray.setMatrixAt(i,temp3.matrix)
     });
     circles.forEach(({x,z,t},i)=>{
       const p=(time*.94+t)%1,r=.045+.428*p;
       temp3.position.set(x,.232+(i%3)*.002,z);temp3.rotation.set(-PI/2,0,0);temp3.scale.set(r,r,.074);temp3.updateMatrix();waves.setMatrixAt(i,temp3.matrix)
     });
     waves.instanceMatrix.needsUpdate=true;spray.instanceMatrix.needsUpdate=true
   }
 }

}

// South approach to the arch. The crossing remains flush with the road.
// P.y stays relative to storeys so the 1F doorway and stair solver stay stable.
function archLift(x,z,soft=false){
 const a=abs(x-73),d=min(z+63.46,-36.54-z,abs(z+47.68)-1.47);
 if(a>4.43||d<-.19||a<1.93)return 0;
 if(!soft)return a>4.24||d<0||a<2.12?0:min(a<2.48?1:2,d<.38?1:2)*.082;
 const ease=t=>{t=clamp(t/.32+.5,0,1);return t*t*(3-2*t)};
 return .082*min(ease(a-2.12)+ease(a-2.48),ease(d)+ease(d-.38))*ease(4.24-a)
}
function castArchPavement(){
 let seed=30914;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 // Separate repeatable albedos. Aggregate, mortar and chamfers are drawn once.
 function paving(red){
  const tex=texture(512,512,(ctx,W)=>{
   ctx.fillStyle=red?'#8c7366':'#aaa9a4';ctx.fillRect(0,0,W,W);
   if(red){
    const palette=['#bb6450','#b65b43','#b9684f','#b96448','#b05a43','#b45340','#c86d50','#aa5744','#c2735a','#b7624f'];
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
     let x=i*64+(j%2)*32,y=j*32;
     ctx.fillStyle='#774c40';ctx.fillRect(x,y,62.6,30.8);
     ctx.fillStyle=palette[Math.floor(rng()*palette.length)];ctx.fillRect(x+.85,y+.8,60.75,28.86);
     ctx.fillStyle='#ffd3a680';ctx.fillRect(x+1.1,y+1,59.83,1.32);ctx.fillRect(x+1.05,y+2,1,26.5);
     ctx.fillStyle='#531b1838';ctx.fillRect(x+60,y+2,1.4,27);ctx.fillRect(x+1.4,y+28,58.83,1.3)
    }
   }else{
    for(let j=0;j<1300;j++){
     const xx=rng()*512,yy=rng()*512,r=8+rng()*51,g=ctx.createRadialGradient(xx,yy,1,xx,yy,r);
     g.addColorStop(0,j%2?'#ebe9dc25':'#62646622');g.addColorStop(1,'#89888400');
     ctx.fillStyle=g;ctx.fillRect(xx-r,yy-r,r*2,r*2)
    }
    for(let j=0;j<420;j++){
     const yy=1+rng()*509;
     ctx.fillStyle=j%3?'#e4e1dd24':'#5b57551a';ctx.fillRect(rng()*145,yy,178+rng()*208,.5)
    }
    ctx.fillStyle='#555457a0';ctx.fillRect(0,0,512,1.48);ctx.fillStyle='#fffaf559';ctx.fillRect(0,1.48,512,.8);
    for(let j=0;j<4;j++){
     let u=rng()*512,v=j%2?0:512;
     ctx.beginPath();ctx.moveTo(u,v);
     for(let k=0;k<14;k++){u+=rng()*11-4;v+=(j%2?1:-1)*rng()*7;ctx.lineTo(u,v)}
     ctx.lineWidth=.51;ctx.strokeStyle='#45464055';ctx.stroke()
    }
   }
   for(let n=0;n<46500;n++){
    ctx.fillStyle=n%3?'#21190d24':'#fffdee38';let r=.31+rng()*1.37;ctx.fillRect(rng()*512,rng()*512,r,r)
   }
  });
  return new T.MeshLambertMaterial({map:tex})
 }
 const brick=paving(true),cement=paving(false),decks=[[],[]];
 // Pack coplanar faces into two meshes with continuous world-space UVs.
 function tread(which,x0,x1,z0,z1,y){
  const target=decks[which];
  target.push([x0,y,z0],[x0,y,z1],[x1,y,z1],[x0,y,z0],[x1,y,z1],[x1,y,z0])
 }
 tread(0,70.88,75.12,-68.52,-31.48,.047);
 tread(0,66.92,70.88,-49.15,-46.21,.046);
 tread(0,75.12,81.06,-49.15,-46.21,.046);
 galleryColliders.push([73,-50,4.24,37.04,.047,.085]);
 for(const s of [-1,1]){
  const X=d=>73+s*d;
  // Two low steps from the centre and shallow returns down to each intersection.
  for(const [near,far] of [[-63.46,-49.15],[-46.21,-36.54]]){
   function span(a,b,z0,z1,n){
    const lo=min(X(a),X(b)),hi=max(X(a),X(b)),w=hi-lo,d=z1-z0,
      x=(lo+hi)/2,z=(z0+z1)/2,h=.046+.082*n;
    box(x,(h-.044)*.5,z,w,h+.036,d,n===2?0x9d513f:0x92503f);
    tread(1,lo,hi,z0,z1,h);
    galleryColliders.push([x,z,w,d,h,h+.036]);
    box(X(a+.02),h-.003,z,.042,.01,d,0xce8166);
    box(X(a-.001),h-.02,z,.009,.029,d,0x9b4f3a);
    box(X(a-.004),h-.072,z,.01,.013,d,0x76483c);
    for(let k=.237;k<d;k+=.237)box(X(a-.006),h-.043,z0+k,.008,.076,.007,0x82695e)
   }
   span(2.12,2.48,near,far,1);
   span(2.48,4.24,near,near+.38,1);
   span(2.48,4.24,near+.38,far-.38,2);
   span(2.48,4.24,far-.38,far,1);
   for(const [a,b] of [[near,1],[far,-1]]){
    box(X(3.36),.208,a+.397*b,1.776,.009,.038,0xcf8065);
    box(X(3.18),.126,a+.016*b,2.115,.009,.033,0xd69574)
   }
   // Short drainage slots at the base of the curb.
   for(let row=1.55;row<far-near;row+=5.4){
    box(X(2.01),.048,near+row,.171,.011,.489,0x676d70);
    for(let j=-4;j<=4;j++)box(X(2.01),.054,near+row+j*.051,.129,.006,.022,0x383c3b)
   }
  }
 }
 for(let i of [0,1]){
  const v=decks[i],g=new T.BufferGeometry(),sc=i?1.89:4.24;
  g.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap(([x,y,z])=>[(x-70.88)/sc,-(z+45.2)/sc]),2));
  g.computeVertexNormals();unit(g,0,0,0,1,1,1,0xffffff,0,0,0,i?brick:cement,false)
 }
}

// The white canopy at the east end of No.7. Twin pierced ribs straddle the
// east-west walkway. An open north-south crossing runs between their feet.
{
 const {x,z}=byId.zhuangyuan;
 const porcelain=0xf3faff,edge=0xb7c3c8;
 const arc=(a,H,R)=>H*(1-(abs(a)/R)**2.10);
 const half=(y,H,R)=>R*max(0,1-y/H)**(1/2.10);
 const outer=u=>arc(u,5.42,6.08),inner=u=>arc(u,5.018,4.62);
 const axis=y=>(half(y,5.42,6.08)+half(y,5.018,4.62))/2;
 // An open slot forks each foot, followed by a rounded aperture higher up.
 const rib=new T.Shape();
 rib.moveTo(-6.08,0);
 for(let i=1;i<=112;i++){const u=(i/56-1)*6.08;rib.lineTo(u,outer(u))}
 function fork(dir){
  const X=(y,w)=>dir*(axis(y)+w*dir);
  rib.lineTo(X(0,.37),0);
  for(let j=1;j<=12;j++)rib.lineTo(X(j*.105,.37),j*.105);
  rib.bezierCurveTo(X(1.71,.37),1.71,X(1.71,-.37),1.71,X(1.26,-.37),1.26);
  for(let j=11;j>=0;j--)rib.lineTo(X(j*.105,-.37),j*.105);
  rib.lineTo(dir>0?4.62:-6.08,0);
  const hole=new T.Path(),a=1.943,b=2.68,r=.316;
  hole.moveTo(X(a,-r),a);
  hole.bezierCurveTo(X(a-.38,-r),a-.38,X(a-.38,r),a-.38,X(a,r),a);
  for(let j=1;j<=8;j++){const y=a+(b-a)*j/8;hole.lineTo(X(y,r),y)}
  hole.bezierCurveTo(X(b+.38,r),b+.38,X(b+.38,-r),b+.38,X(b,-r),b);
  for(let j=7;j>=0;j--){const y=a+(b-a)*j/8;hole.lineTo(X(y,-r),y)}
  rib.holes.push(hole)
 }
 fork(1);
 for(let i=1;i<=112;i++){const u=(1-i/56)*4.62;rib.lineTo(u,inner(u))}
 fork(-1);rib.closePath();
 const beam=new T.ExtrudeGeometry(rib,{depth:.286,bevelEnabled:true,bevelSize:.024,bevelThickness:.024,bevelSegments:2,curveSegments:14});
 // Pull in the rear east foot below the eave to leave room to turn north.
 const backBeam=beam.clone(),vtx=backBeam.attributes.position;
 for(let i=0;i<vtx.count;i++){
  const u=vtx.getX(i),y=vtx.getY(i);
  if(u>0&&y<3.19)vtx.setX(i,u*(1-.191*(1-y/3.19)))
 }
 backBeam.computeVertexNormals();
 // The shell follows the upper edge of the arches and flows into two flat eaves.
 const roof=new T.Shape(),knee=half(3.589,5.42,6.08);
 roof.moveTo(-6.16,3.589);
 for(let i=0;i<=88;i++){const u=knee*(i/44-1);roof.lineTo(u,outer(u))}
 roof.lineTo(8.01,3.589);roof.lineTo(8.01,3.192);
 for(let i=88;i>=0;i--){const u=knee*(i/44-1);roof.lineTo(u,outer(u)-.397)}
 roof.lineTo(-6.16,3.192);roof.closePath();
 const shell=new T.ExtrudeGeometry(roof,{depth:2.96,bevelEnabled:false});
 unit(shell,x,0,z-1.48,1,1,1,porcelain);
 for(const side of [-1,1]){
  const zz=z+side*1.456;
  unit(side<0?backBeam:beam,x,0,zz-.143,1,1,1,porcelain);
  for(const s of [-1,1]){
   // The planters only flank the feet. Leave both crossings clear.
   const X=x+s*(side<0&&s>0?4.044:5.06),Z=zz+side*.226;
   box(X,.128,Z,1.94,.25,.893,0xc2bdb1);
   box(X,.262,Z,1.816,.053,.784,0x645648);
   block(X-s*.274,Z,2.502,.92);
   for(let i=0;i<19;i++){
    const f=i*2.399;
    unit(geoRound,X+.78*sin(f),.33+.038*cos(i*3),Z+.236*cos(f),.169,.125+sin(i*5)*.041,.149,i%2?0x537339:0x66854a,i)
   }
  }
 }
 // The canopy returns along the west face of the senior block to its entrance.
 box(79,3.389,-52.68,3.03,.397,10.015,porcelain);
 for(const xx of [77.61,80.42])for(const zz of [-51.45,-55.75]){
  box(xx,1.61,zz,.221,3.22,.235,porcelain);block(xx,zz,.221,.235);
  box(xx,.235,zz,.266,.47,.28,edge)
 }
 // A thin metal line above the crown and inset lighting on the returns.
 const cable=Array.from({length:45},(_,i)=>{let u=knee*(i/22-1);return new T.Vector3(u,outer(u)+.084,0)});
 const rail=new T.TubeGeometry(new T.CatmullRomCurve3(cable),50,.012,5,false);
 for(const s of [-1,1]){
  unit(rail,x,0,z+s*1.477,1,1,1,0x84939a);
  for(let n=-5;n<=5;n++){const a=n*knee/5;post(x+a,outer(a)+.04,z+s*1.477,.011,.101,edge)}
  lightbar(x+s*5.08,3.175,z,.117,.044,1.17)
 }
 for(let zz of [-50.3,-54.3])lightbar(79,3.174,zz,1.193,.044,.124);
 castArchPavement();
 paved(79.23,-52.36,3.61,11.317,.044,0xe4dbca);
 // White building-number tablet on the south elevation of the east lab.
 box(66.856,4.237,-45.972,.644,.778,.152,0xfefbf3,.475);
 sign('7',66.91,4.21,-45.867,.532,.721,null,'#ca2642',.475,'Arial');
 // A forked shade tree frames the south approach.
 const tx=70.16,tz=-43.46;
 contact(tx,tz,1.14,1.14,.223);
 post(tx,.211,tz,.349,.032,0x71554a);
 post(tx,.229,tz,.306,.012,0x5d4a36);
 for(let n=0;n<7;n++){
   const a=n*TAU/7;
   post(tx+.105*sin(a),.334,tz+.105*cos(a),.062,.289,0x65513f,a,-.73)
 }
 // Direction signs sit at the bends, leaving the arch itself unlettered.
 box(80.354,2.756,-47.922,.073,.528,1.804,0xeae3d9);
 for(let zz of [-47.21,-48.626])post(80.354,3.103,zz,.022,.216,0x627877);
 sign('←  高三楼',80.308,2.756,-47.922,1.735,.466,'#236264','#fff8e4',-PI/2);
 box(79,2.756,-46.426,2.006,.521,.092,0xeae3d9);
 post(78.196,3.104,-46.426,.022,.205,0x627877);post(79.804,3.104,-46.426,.022,.205,0x627877);
 sign('⑦ 实验楼东  →',79,2.756,-46.487,1.945,.456,'#236264','#fff8e4',PI);

 treePoints.push([tx,tz,.83]);block(tx,tz,.398,.398);
 post(tx,1.509,tz,.167,3.023,0x65513f);
 for(const s of [-1,1]){
   post(tx+s*.53,3.791,tz,.092,2.419,0x64503c,0,0,-s*.48);
   post(tx+s*.192,3.901,tz-.47,.069,2.452,0x695642,0,-.418,-s*.19);
   for(let i=0;i<36;i++){
    let a=i*2.399,q=.537+.218*sin(i*6.8),X=tx+s*1.04+cos(a)*(1.36+.41*cos(i*8.4)),Y=5.54+.53*sin(3.2*i),Z=tz+sin(a)*1.28;
    unit(geoLeaf,X,Y,Z,q,.48+sin(i)*.124,.54,i%3?0x427647:0x75a543,i,0,0,leafMat);
    for(let j=0;j<7;j++){
      let t=(i+j*2.39);
      unit(geoLeaf,X+sin(t)*q,Y-.496+cos(t*2)*.143,Z+cos(t)*q,.099,.062,.155,j%2?0x729f4a:0x457538,t,0,0,leafMat)
    }
   }
 }
 sign('↑  ①② 高三楼',79,2.756,-46.366,1.945,.456,'#236264','#fff8e4');
 // Small pennants on the planted side of the path.
 for(const s of [-1,1]){
  const px=x+s*4.408,pz=z+2.095;
  post(px,1.072,pz,.019,2.09,0x879597);
  const sail=new T.PlaneGeometry(.275,1.115,3,9);
  for(let j=0;j<sail.attributes.position.count;j++){
   const p=sail.attributes.position,t=.56-p.getY(j);p.setXYZ(j,p.getX(j)+s*(.142+.12*sin(3*t)),p.getY(j),sin(t*6)*.088)
  }
  sail.computeVertexNormals();
  unit(sail,px,1.534,pz,1,1,1,0xf7cc30,0,0,0,whiteMat)
 }
 flush()
}
{
 let seedling=72975;
 function sample(){seedling=(Math.imul(1664525,seedling)+1013904223)>>>0;return seedling/4294967296}
 paved(42.46,-97.27,9.1,1.99,.037);
 paved(42.29,-86.29,8.96,1.93,.038);

 // West bank, just north of Fenfang Pavilion. A narrow rockery fits between
 // the red lakeside path and the road. Leave the pavilion approach open.
 const rx=-42.12,rz=-88.05,kx=.435,kz=.758;
 paved(rx,-84.143,3.014,2.16,.037);
 const basin=new T.CylinderGeometry(1,1,1,52);
 unit(basin,rx,.041,rz,3.31*kx,.153,3.61*kz,0x787971);
 unit(basin,rx,.127,rz,3.165*kx,.059,3.453*kz,0x578e86);
 for(let j=-8;j<=8;j++){
  const v=.409*j;
  block(rx,rz+v*kz,6.61*kx*Math.sqrt(1-(v/3.62)**2),.436*kz)
 }
 for(let i=0;i<43;i++){
  const a=i*TAU/43,q=.92+.41*sample();
  ball(rx+sin(a)*3.191*kx,.135,rz+cos(a)*3.488*kz,.237*q,.132*q,.161*q,chooseRock(i),a)
 }
 function chooseRock(i){return [0x868b83,0xb6b5a2,0x9da297,0x8c9084,0xa3a696][i%5]}
 function rock(u,h,v,w,y,d,t,turn=0){
  unit(geoBall,rx+u*kx,h*.86,rz+v*kz,w*kx,y*.86,d*kz,chooseRock(t),turn,0,.105*sin(t))
 }
 const face=new T.Shape();
 face.moveTo(-1.76,0);
 for(const p of [[-1.34,.73],[-1.52,1.22],[-1.234,1.454],[-1.383,1.83],[-.853,2.453],[-.85,2.81],
   [-.595,3.133],[-.451,3.069],[-.302,3.414],[-.107,3.295],[.053,2.63],[.306,2.34],[.211,2.11],
   [.67,1.724],[.947,1.693],[1.107,1.134],[.898,.688],[1.499,.086],[-1.76,0]])face.lineTo(...p);
 const hole=new T.Path();hole.moveTo(-.831,.638);
 for(const p of [[-.523,1.149],[-.62,1.462],[-.435,1.879],[-.166,1.704],[.261,1.671],[.464,1.197],
   [.224,.874],[.336,.607],[-.327,.524],[-.831,.638]])hole.lineTo(...p);
 face.holes.push(hole);
 const scholar=new T.ExtrudeGeometry(face,{depth:.664,bevelEnabled:true,bevelSegments:2,bevelSize:.104,bevelThickness:.172});
 unit(scholar,rx-.098,.164,rz-.973*kz,.696,.86,.637,0x9ea497,.665);
 for(const args of [[-.2,.327,-.47,2.44,.62,1.539,1],[-1.45,1.096,-.73,.79,1.435,.892,2],[-1.841,1.547,-.826,.507,.885,.41,3],
   [-1.96,.63,-.035,.756,.727,.763,4],[-.757,1.418,.304,.345,1.133,.35,2],[.69,.89,-1.083,.613,.917,.644,1],
   [1.629,1.116,-1.45,.681,1.318,.806,2],[1.879,.75,-.77,.382,.823,.571,1],[1.19,.384,-.134,.803,.476,.67,3],
   [-1.6,.262,1.06,.778,.447,.451,2],[.13,.273,.892,.773,.342,.762,1],[-.23,.502,-2.151,1.31,.641,.923,4]])rock(...args);
 for(let i=0;i<39;i++){
  const a=sample()*TAU,r=1.95+.76*sample(),q=.122+.432*sample();
  if(sin(a)>.15&&cos(a)>.22)continue;
  rock(sin(a)*r,.164+sample()*.084,cos(a)*r-.28,q,.88*q,.853*q,i,a)
 }
 for(let i=0;i<95;i++){
  const a=sample()*TAU,r=2.18+sample()*.72;
  flat(rx+sin(a)*r*kx,.165,rz+cos(a)*r*kz,.104+sample()*.137,.031,i%2?0x8bb3a2:0x6da39c,whiteMat,a)
 }
 // Low leafy clumps tuck into the crevices and continue beyond the water.
 for(const [u,v,y] of [[-2.47,-1.132,.382],[-1.44,-2.112,.54],[1.64,-.848,.863],[-.635,.586,.771],
   [1.09,.373,.533],[-1.18,-.04,1.414],[-.88,-1.11,2.178],[1.748,-1.211,1.857],[-2.59,2.562,.009],
   [-3.056,1.816,.012],[2.428,-2.917,0],[1.339,-3.573,0],[-1.583,-3.399,0]]){
  for(let k=0;k<15;k++){
   const a=k*2.399,q=.136+sample()*.279;
   unit(geoRound,rx+u*kx+sin(a)*q*.441,y*.86+.272*q,rz+v*kz+cos(a)*q*.54,.062,.809*q,.047,
    [0x507c43,0x6b993e,0x899f52,0x395e37][k%4],a,.57+.781*sample())
  }
 }
 for(const [u,v,h] of [[-43.04,-90.37,3.37],[-42.54,-90.58,2.961],[-41.31,-90.42,2.597],[52.4,-103.38,3.36],[52.71,-91.13,3.104]]){
  for(let n=0;n<5;n++){
   const a=n*2.399,b=u+.36*cos(a),c=v+.36*sin(a),height=h*(.68+.393*sample());
   post(b,height*.5,c,.036,height,0x6b8942);
   for(let k=1;k<8;k++){
    const y=k*height/8;
    post(b,y,c,.044,.044,0x9baa62);
    if(k>3)for(let j=0;j<3;j++){
     const t=a+k*1.613+.51*j;
     unit(geoBall,b+.239*sin(t),y+.162,c+.239*cos(t),.087,.389,.04,j===1?0x8da54d:0x4c7e40,t,1.058+.31*sample())
    }
   }
  }
  block(u,v,.762,.762)
 }
 flush()
}

// Plant after roads, structures and the lakeside path have all been laid out.
// A tree must leave both a clear trunk line and room for the mature canopy.
landscapePass(16986,()=>{
 function plant(x,z,q=1,flower=false){
  const crown=3.96*q;
  if(paths.some(([u,v,w,d])=>abs(x-u)<w/2+1.04&&abs(z-v)<d/2+1.04))return;
  if(!perimeter.inBounds(x,z,1.2)||perimeter.distance(x,z)<4.5||dist(x,z,torchBase.x,torchBase.z)<8)return;
  if(sites.some(b=>{
   const [u,v,w,d]=footprint(b),[a,c]=gateAt(b);
   return abs(x-u)<w/2+crown&&abs(z-v)<d/2+crown||dist(x,z,a,c)<8.5
  }))return;
  if(wet(x,z)||shorePath.some(([u,v])=>dist(x,z,u,v)<3.65))return;
  if(outsideBlocks.some(([x0,z0,x1,z1])=>x>x0-1.14&&x<x1+1.14&&z>z0-1.14&&z<z1+1.14))return;
  if(treePoints.some(([u,v,r])=>dist(x,z,u,v)<max(8.1,4.06*(r+q))))return;
  if(abs(abs(x)-23)<2+crown&&z>=-50-crown&&z<=7+crown)return;
  if(abs(x-79)<1.58+crown&&z>=-78-crown&&z<=-46+crown)return;
  if(abs(x-73)<6+crown&&abs(z+47.68)<1.58+crown)return;
  if(x>=-139.5-crown&&x<=-76+crown&&z>=-85-crown&&z<=-52+crown)return;
  if(x>=-139.5-crown&&x<=-76+crown&&z>=-52-crown&&z<=62+crown)return;
  if(abs(x-FIELD[0])<33+crown&&abs(z-14)<53+crown)return;
  if(abs(x-byId.gym.x)<21.6+crown&&z>=-86-crown&&z<=-51+crown)return;
  if(abs(x-41)<5.71&&abs(z+66)<5.71)return;

  tree(x,z,q,flower)
 }
 // The centre of each entrance is reserved for students and wayfinding.
 for(const s of [-1,1]){
  for(const z of [24,36,48,60])plant(s*20.1,z,1.04,z===48);
  for(const x of [32,44,56,68])plant(s*x,60,.98);
  for(const z of [5,25,39,53,-22,-41,-77])plant(s*68.42,z,.88);
  for(const x of [32,44,56])plant(s*x,-61.74,.72);
  for(const z of [-76,-89,-102,-115])plant(s*55,z,.87,z===-76);
  for(let x=26;x<=166;x+=14)plant(s*x,78,1.08)
 }
 // Keep the open first-floor bays, rear staircase returns and all lobbies clear.
 for(const b of [byId.b,byId.lab2,byId.c,byId.lab]){
  for(const side of [-1,1])plant(b.x+side*15.5,b.z+5.05,.78)
 }
 // Keep the two entrance axes clear, frame the stairs with compact trees.
 for(const [x,z,q] of [[-94.6,-99.8,.93],[-94.3,-122,.96],[-79.6,-105.3,.88],[-79.5,-129.9,.88],[-84.1,-89,.74],[-58,-91,.77],[-101.7,-134.4,.85]])plant(x,z,q);
 for(let x=-160;x<=-104;x+=14)plant(x,-39.8,.79);
 for(let x=-158;x<=-57;x+=14)plant(x,-87.1,.76);
 for(let x=85;x<=169;x+=12)plant(x,62,.82);
 for(let z=-87;z<=-30;z+=12)plant(127.56,z,.76);
 for(let x=83;x<127;x+=12)plant(x,-29,.86);
 for(let z=-39;z<=6;z+=12)plant(161.05,z,.71);
 for(let x=-162;x<=81;x+=14)plant(x,-132.84,.91);
 for(const z of [-218,-186,-168,-137])for(let x=-165;x<=81;x+=13.7)plant(x,z,.89);
 for(let x=110;x<174;x+=16)for(let z=-196;z<=-116;z+=18)plant(x,z,1.06);
 for(const x of [-157,-110,-54,-11,27,52,91])for(const z of [-172,-151])plant(x,z,.94);
 // A single modest row at each fence replaces overlapping thickets.
 for(let x=-204;x<=168;x+=14)plant(x,-239.1,.88);
 for(let z=-228;z<=-94;z+=13)for(const x of [-188,-172])plant(x,z,.93);
 for(let z=-229;z<=69;z+=14){
  plant(-208.35,z,.84);
  if(z< -43||z>54)plant(170.1,z,.84)
 }
});
flush();


streets.build();flush();
