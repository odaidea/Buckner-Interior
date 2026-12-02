const byId = id => document.getElementById(id);
const mezzanine = {
  name: 'Basement Mezzanine',
  box: [0, 0, 1448, 1086],
  rooms: [{
    name: 'Store',
    rect: [770, 51, 1099, 910],
    views: [{ file: 'mezzanine-store-1.webp' }, { file: 'mezzanine-store-2.webp' }]
  }]
};
const levels = floors.map((floor, i) => ({
  floor, route: String(i), name: floor.name, image: 'floor'+i+'.webp',
  details: 'plans.html#floor'+i, label: 'Measured plan'
}));
levels.splice(1, 0, {
  floor: mezzanine, route: 'mezzanine', name: mezzanine.name,
  image: 'mezzanine-plan.webp', details: 'plans.html#mezzanine', label: 'Storage plan'
});
levels.push({route: '4', name: 'Exterior & site', details: 'landscape.html', label: 'Landscape details'});
const dialog = byId('gallery');
let current, rooms, selected, slide, opener;
const documents = {'plans':'Measured plans','stair':'External staircase','finishes':'Materials & finishes','landscape':'Landscape & planting','electrical':'Electrical drawings','quantities':'Preliminary quantities','rooms':'Room design notes'};
Object.entries(documents).forEach(([slug,label])=>{
  const link=document.createElement('a');
  link.href=slug+'.html';link.textContent=label;
  byId('documents').append(link);
});
function render(){
  const raw=location.hash.slice(1);
  current=levels.find(level=>level.route===raw) || levels.find(level=>level.route==='1');
  if(dialog.open) dialog.close();
  const floor=current.floor;
  byId('measured').href=current.details;
  byId('measured').textContent=current.label;
  rooms=floor?floor.rooms:exterior;
  byId('level').textContent=current.name;
  byId('levels').replaceChildren();
  levels.forEach(level=>{
    const link=document.createElement('a');
    link.href='#'+level.route;link.textContent=level.name;
    if(level===current) link.setAttribute('aria-current','page');
    byId('levels').append(link);
  });
  byId('drawing').replaceChildren();byId('list').replaceChildren();
  byId('sideHeading').textContent=floor?'Room directory':'Site views';
  let map;
  if(floor){
    const [left,top,right,bottom]=floor.box;
    const canvas=document.createElement('div');canvas.className='canvas';
    map=document.createElement('div');map.className='map';
    map.style.aspectRatio=(right-left)+'/'+(bottom-top);
    map.style.width='min(100%, calc(min(480px, 65vh) * '+((right-left)/(bottom-top))+'))';
    const plan=new Image();plan.src='assets/'+current.image;plan.alt=current.name+' floor plan';
    map.append(plan);canvas.append(map);byId('drawing').append(canvas);
  }else{
    const cover=new Image();cover.src='assets/p2-1.webp';cover.alt='Proposed Buckner Ethiopia exterior';cover.className='sitephoto';byId('drawing').append(cover);
  }
  rooms.forEach((room,i)=>{
    const entry=document.createElement('button');entry.className='entry';
    const marker=document.createElement('span');marker.className='number';marker.textContent=i+1;
    const label=document.createElement('span');label.textContent=room.name;
    const meta=document.createElement('small');meta.textContent=room.views.length?room.views.length+' view'+(room.views.length===1?'':'s'):'Plan only';
    entry.append(marker,label,meta);entry.onclick=()=>openRoom(i,entry);byId('list').append(entry);
    if(!map)return;
    const [x,y,r,b]=room.rect,[l,t,right,bottom]=floor.box;
    const spot=document.createElement('button');spot.className='spot';spot.title=room.name;spot.setAttribute('aria-label',room.name);
    Object.assign(spot.style,{left:100*(x-l)/(right-l)+'%',top:100*(y-t)/(bottom-t)+'%',width:100*(r-x)/(right-l)+'%',height:100*(b-y)/(bottom-t)+'%'});
    spot.append(marker.cloneNode(true));spot.onclick=()=>openRoom(i,spot);map.append(spot);
  });
}
function openRoom(index,button){
  selected=rooms[index];slide=0;opener=button;
  byId('locationLabel').textContent=current.name;byId('roomTitle').textContent=selected.name;
  dialog.setAttribute('aria-labelledby','roomTitle');byId('close').textContent=!current.floor?'Back to site views':'Back to plan';
  showView();dialog.showModal();
}
function showView(){
  const view=selected.views[slide],img=byId('photo');
  img.hidden=!view;document.querySelector('.controls').hidden=!view;
  byId('note').textContent=selected.note||(!view?'This space is identified on the floor plan. The proposal has no dedicated interior perspective for it.':'');
  if(view){
    img.src='assets/'+view.file;img.alt=selected.name+' · perspective '+(slide+1);
    byId('count').textContent=(slide+1)+' / '+selected.views.length;
    byId('prev').disabled=slide===0;byId('next').disabled=slide===selected.views.length-1;
  }
  const page=view?.page;
  const notes=[2,3,4,5,6,8,9,13,15,17,19,21,24,25,26,27,28,29,33,34];
  const grouped={10:9,11:9,12:9,14:13,16:15,18:17,23:24,35:34,36:34};
  const notePage=grouped[page]||page;
  const link=byId('source');
  link.href=notes.includes(notePage)?'rooms.html#p'+notePage:page>=71?'landscape.html':page>=65?'stair.html':current.details;
  link.textContent=notes.includes(notePage)?'Room & space notes':'View technical details';
}
byId('close').onclick=()=>dialog.close();
dialog.onclose=()=>opener?.focus();
function move(step){if(selected.views[slide+step]){slide+=step;showView()}}
byId('prev').onclick=()=>move(-1);byId('next').onclick=()=>move(1);
dialog.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)};
window.addEventListener('hashchange',render);render();
