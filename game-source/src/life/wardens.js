const dormWardens=(()=>{
 const posts=Object.keys(dormDuty).map(id=>{
  const b=byId[id],staff=dormDuty[id],body=makeStudent(staff.seed,false,staff);
  const [x,z]=pointAt(b,2.14,gateDepth(b)+2.06);
  body.position.set(x,.07,z);body.rotation.y=yawOf(b);
  body.userData.pose(0,0,staff.seed*.17);softShadow(body);scene.add(body);
  return {id,x,z}
 });
 function near(){
  if(P.y>.25)return;
  return posts.find(q=>(P.x-q.x)**2+(P.z-q.z)**2<10.24)?.id
 }
 function guide(id){
  const b=byId[id],title='宿管 · '+dormDuty[id].name;
  walkGuide.to(id,0,0,b.name+' · '+title,'和值班宿管说话',()=>talk(id),
   {at:pointAt(b,1.45,gateDepth(b)+4.3),near:()=>near()===id})
 }
 function buttons(id){
  return '<div class="row wrap line">'+btn('找宿管 · '+dormDuty[id].name,"dormWardens.guide('"+id+"')")+btn('全部寝室',"dormWardens.rooms('"+id+"')")+'</div>'
 }
 function talk(id){
  const staff=dormDuty[id];
  modal('warden','宿管 · '+staff.name,byId[id].name+'　门口值班处',
   '<div class="hostLine"><div>'+schoolPortrait(staff.name)+'</div><h3>“'+(time>=1110||time<360?staff.night:staff.day)+'”</h3></div><div class="row wrap">'+
   btn('帮我找间寝室',"dormWardens.rooms('"+id+"')",'go')+btn('回头见','closeMenu()')+'</div>')
 }
 function rooms(id){
  const b=byId[id];
  let html='';
  for(let f=1;f<=b.levels;f++){
   html+='<div class="row wrap line"><strong>'+f+' 楼</strong>'+CX.map((_,i)=>
    btn(f+'0'+(i+1),"walkGuide.to('"+id+"',"+f+","+(i+1)+")")).join('')+'</div>'
  }
  modal('rooms',b.name+' · 寝室索引','选门牌跟着金线走，楼梯在走廊两端。',html)
 }
 return {near,guide,buttons,talk,rooms}
})();
