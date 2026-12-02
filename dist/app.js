const byId = id => document.getElementById(id);
const names = [...floors.map(floor => floor.name), 'Exterior & site'];
const dialog = byId('gallery');
let current, rooms, selected, slide, opener;
const links = ['Steel staircase','Materials & finishes','Colour palettes','Landscape','Electrical layouts','Preliminary BOQ'];
[65,67,69,71,73,77].forEach((page,i) => {
  const link = document.createElement('a');
  link.href = 'proposal.pdf#page='+page; link.textContent = links[i]; link.target='_blank'; link.rel='noopener';
  byId('documents').append(link);
});
function render(){
  const raw=location.hash.slice(1);
  current=/^[0-4]$/.test(raw)?Number(raw):1;
  if(dialog.open) dialog.close();
  const floor=floors[current];
  rooms=floor?floor.rooms:exterior;
  byId('level').textContent=names[current];
  byId('levels').replaceChildren();
  names.forEach((name,i)=>{
    const link=document.createElement('a');
    link.href='#'+i;link.textContent=name;
    if(i===current) link.setAttribute('aria-current','page');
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
    const plan=new Image();plan.src='assets/floor'+current+'.webp';plan.alt=names[current]+' measured floor plan';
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
  byId('locationLabel').textContent=names[current];byId('roomTitle').textContent=selected.name;
  dialog.setAttribute('aria-labelledby','roomTitle');byId('close').textContent=current===4?'Back to site views':'Back to plan';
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
  byId('source').href='proposal.pdf#page='+(view?view.page:[8,21,38,55][current]);
}
byId('close').onclick=()=>dialog.close();
dialog.onclose=()=>opener?.focus();
function move(step){if(selected.views[slide+step]){slide+=step;showView()}}
byId('prev').onclick=()=>move(-1);byId('next').onclick=()=>move(1);
dialog.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)};
window.addEventListener('hashchange',render);render();
