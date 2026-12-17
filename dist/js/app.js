import {globe} from './globe.js';
import {backdrop,gestures} from './paint.js';
import {chart} from './chart.js';
import {clamp,makeCatalog,projectSky} from './geometry.js';
import {places,sections,meanings,starNotes} from '../data/atlas.js';
import {entries,initEditor,read,compose} from './notebook.js';

const $=id=>document.getElementById(id), q=s=>document.querySelector(s);
const sky=$('sky'),card=$('story'),picker=$('picker'),options=$('options'),disk=$('disk');
const day=86400000,seasons=['Spring','Summer','Autumn','Winter'];
let place,ms,lon,lat,mode,scene,renderer,catalog,focus='about',selected=null,priorHash,requested,drift=0,dragFrame;
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const coords=(lat,lon)=>Math.abs(lat).toFixed(1)+'°'+(lat>=0?' N':' S')+'  '+Math.abs(lon).toFixed(1)+'°'+(lon>=0?' E':' W');
const named=p=>p.name||coords(p.lat,p.lon);
const section=k=>sections.find(s=>s.key===k);
const hostFor=key=>scene.hosts.find(h=>h.section.key===key);
const hosting=code=>scene.hosts.find(h=>h.f.code===code);
const pageId=()=>location.hash.slice(1).split('/');
const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
function pickerOpen(title){
  picker.querySelector('h2').textContent=title;options.replaceChildren();picker.showModal()
}
function option(text,fn,meta=''){
 const el=make('button',text);if(meta)el.append(make('small',meta));
 el.onclick=()=>{picker.close();fn()};options.append(el);return el
}
for(const dlg of document.querySelectorAll('dialog')){
 dlg.querySelector('.x').onclick=()=>dlg.close();
 dlg.onclick=e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}}
}
function go(p){
 const id=Array.isArray(p)?p.map(n=>n.toFixed(3)).join(','):p.id;
 const url='#sky/'+id;
 if(url===location.hash){reset();return}
 location.hash=url
}
for(const b of document.querySelectorAll('.places-open'))b.onclick=()=>{
 pickerOpen('Choose a place');
 for(const p of places){
   const b=option(p.name,()=>go(p),p.region);
   const im=new Image();im.src=p.image;im.alt='';im.className=p.id;b.prepend(im)
 }
 option('Explore anywhere on the globe',()=>location.hash='world')
};
$('enter').onclick=()=>go(places[0]);
function custom(id){
 const [lat,lon]=id.split(',').map(Number);
 if(!Number.isFinite(lat+lon)||Math.abs(lat)>90||Math.abs(lon)>180)return places[0];
 const offset=Math.round(lon/15);
 return {id,lat,lon,signature:Date.UTC(2026,7,12,23-offset,45),offset,zone:'UTC'}
}
const lifeButtons=[],labels=[];
const paths=['4,17 13,13 20,5 30,11 26,22 13,13','4,20 12,6 21,12 29,3 27,22 21,12','3,15 11,5 16,16 23,11 30,20','3,9 13,6 24,11 28,21 17,18 13,6'];
for(const [i,s] of sections.entries()){
 const b=document.createElement('button'),l=document.createElement('button');
 b.innerHTML='<svg viewBox="0 0 34 26"><polyline points="'+paths[i]+'"/>'+[...new Set(paths[i].split(' '))].map(xy=>{
   const [x,y]=xy.split(',');return '<circle cx="'+x+'" cy="'+y+'" r="1.7" fill="currentColor"/>'
 }).join('')+'</svg>'+s.title;
 l.className='skylabel';l.innerHTML=s.title+'<small></small>';l.dataset.section=s.key;
 b.onclick=()=>openHost(s.key);l.onclick=e=>{if(e.detail===0)openHost(s.key)};
 b.onmouseenter=()=>renderer?.highlight(hostFor(s.key).f.code);b.onmouseleave=()=>restoreGlow();
 lifeButtons.push(b);labels.push(l);$('sections').append(b);$('labelLayer').append(l)
}
function restoreGlow(instant=false){
 if(!scene)return;
 renderer.highlight(selected?.star.code||hostFor(focus).f.code,instant,selected?.star||null);
 lifeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',sections[i].key===(selected?selected.host?.section.key:focus)))
}
function setLocation(){
 const customLat=Math.abs(place.lat-lat)>.001;
 $('location').textContent=customLat?'Exploring':(place.name||'Custom sky');
 const time=new Date(ms);
 const date=time.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:place.zone});
 const clock=time.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:place.zone,timeZoneName:'short'});
 $('moment').replaceChildren(make('div',date+'  ·  '+clock),make('div',coords(lat,lon)));
 $('signature').setAttribute('aria-pressed',mode==='signature');$('now').setAttribute('aria-pressed',mode==='live');
 const month=new Date(ms+place.offset*3600000).getUTCMonth();
 q('#season span').textContent=seasons[(Math.floor((month+1)/3)+3+(lat<0?2:0))%4];
 document.title=named(place)+' · Sky Atlas';
 const horizon=$('horizon');
 const url=place.image&&!customLat?'url('+place.image+')':'none';
 if(horizon.style.getPropertyValue('--scene')!==url){horizon.style.setProperty('--scene',url);horizon.style.backgroundImage=url;horizon.className=place.id==='seattle'?'seattle':''}
}
function rebuild(fast=false,fraction=0){
 if(!renderer||sky.hidden)return;
 scene=projectSky(catalog,sections,ms,lon+.985647*fraction,lat);
 for(const h of scene.hosts){
   const list=entries().filter(p=>p.section===h.section.key);
   if(h.section.key==='travel'){
     const i=list.findIndex(p=>p.id===place.id);
     if(i>=0)list.splice(list.filter(p=>p.local).length,0,list.splice(i,1)[0])
   }
   h.items=list.slice(0,h.stars.length).map((post,i)=>({post,star:h.stars[i]}));
   h.overflow=list.slice(h.stars.length)
 }
 if(selected){
   const next=selected.item&&scene.hosts.find(h=>h.items.some(i=>i.post.id===selected.item.post.id));
   if(next){
     const item=next.items.find(i=>i.post.id===selected.item.post.id);
     if(item.star!==selected.star)preview(item.star,next,item)
   }else if(selected.star.alt<=0)closeStory()
 }
 setLocation();renderer.rebuild(scene,fast);restoreGlow(true)
}
function closeStory(){
 selected=null;card.hidden=true;sky.classList.remove('open');$('tip').hidden=true;restoreGlow()
}
function reset(){
 closeStory();focus='about';mode='signature';ms=place.signature;lon=place.lon;lat=place.lat;drift=0;
 rebuild()
}
function discover(id){
 place=places.find(p=>p.id===id)||custom(id);reset();
}
function factor(s){
 const f=catalog.byCode[s.code],bright=f.members[0],diff=10**(.4*(s.mag-bright.mag));
 const direction=['north','northeast','east','southeast','south','southwest','west','northwest'][Math.floor((s.az+22.5)/45)%8];
 const relation=s===bright?'It’s the brightest star in '+f.name+' by apparent magnitude.':diff<1.1?'Its apparent brightness nearly matches '+bright.name+' in '+f.name+'.':bright.name+' in '+f.name+' looks about '+diff.toFixed(diff>=10?0:1)+' times as bright from Earth.';
 const color=s.bv==null?'':s.bv>1.1?'warm, orange-toned ':s.bv<.12?'blue-white ':s.bv>.6?'soft yellow ':'white ';
 return 'Look '+(s.alt>80?'almost straight up':'toward the '+direction)+' for this '+color+'point of light. '+relation
}
function preview(star,host,item){
 const f=catalog.byCode[star.code];
 selected={star,host,item};
 if(host)focus=host.section.key;
 $('tip').hidden=true;
 $('constellation').textContent=f.name+'  ·  HIP '+star.id;
 $('starName').textContent=star.name;
 $('measure').textContent='Altitude '+star.alt.toFixed(1)+'°   ·   Magnitude '+star.mag.toFixed(2);
 $('tale').textContent=meanings[star.id]||factor(star);
 $('myNote').hidden=!starNotes[star.id];$('myNote').textContent=starNotes[star.id]||'';
 $('piece').hidden=!item;
 if(item){
   const p=item.post;$('category').textContent=host.section.title;
   $('entryTitle').textContent=p.title;$('summary').textContent=p.summary;
   $('read').href='#post/'+p.id;$('read').textContent=p.section==='about'?'Read more':p.section==='research'?'Read project':'Read post'
 }
 const list=$('nearby');list.replaceChildren();
 const add=(title,meta,fn)=>{
   const el=make('button',title);el.insertAdjacentHTML('afterbegin',icon('spark'));if(meta)el.append(make('small',meta));el.onclick=fn;list.append(el)
 };
 if(host){
   for(const other of host.items)if(other!==item)add(other.post.title,other.star.name,()=>preview(other.star,host,other));
   for(const extra of host.overflow)add(extra.title,'',()=>location.hash='post/'+extra.id)
 }else{
   add('Browse '+f.name,'',()=>starSearch(f.code));
   for(const h of scene.hosts)add(h.section.title,h.f.name,()=>openHost(h.section.key))
 }
 card.hidden=false;card.scrollTop=0;sky.classList.add('open');restoreGlow()
}
function openHost(key){
 if(!scene)return;
 const h=hostFor(key),item=h.items[0];preview(item.star,h,item)
}
function openStar(star){
 const h=hosting(star.code),item=h?.items.find(i=>i.star===star);
 preview(star,h,item)
}
q('#story .x').onclick=closeStory;
$('signature').onclick=$('startSky').onclick=reset;
$('now').onclick=()=>{closeStory();mode='live';ms=Date.now();lat=place.lat;drift=0;rebuild()};
setInterval(()=>{
 if(mode!=='live'||sky.hidden||document.hidden)return;
 ms=Date.now();rebuild();
 if(selected)$('measure').textContent='Altitude '+selected.star.alt.toFixed(1)+'°   ·   Magnitude '+selected.star.mag.toFixed(2)
},15000);
$('season').onclick=()=>{
 pickerOpen('Choose a season');
 seasons.forEach((s,i)=>{
   const m=([3,7,9,0][i]+(lat<0?6:0))%12;
   const t=Date.UTC(2026,m,12,23-place.offset,45);
   option(s,()=>{closeStory();mode='explore';ms=t;rebuild()},new Date(Date.UTC(2026,m,12)).toLocaleDateString('en-US',{month:'long',day:'numeric',timeZone:'UTC'}))
 });
 option('Signature sky',reset)
};
function starSearch(code){
 pickerOpen(code?catalog.byCode[code].name:'Find a star');
 const input=document.createElement('input');input.type='search';input.placeholder='Star, constellation, or HIP number';input.setAttribute('aria-label',input.placeholder);options.append(input);
 const render=()=>{
   options.querySelectorAll('button,p').forEach(e=>e.remove());
   const results=catalog.stars.filter(s=>s.alt>=0&&(!code||s.code===code)&&[s.name,s.id,catalog.byCode[s.code].name].join(' ').toLowerCase().includes(input.value.toLowerCase().replace(/^hip\s*/,'')));
   for(const s of results.slice(0,60))option(s.name,()=>openStar(s),catalog.byCode[s.code].name);
   if(!results.length)options.append(make('p','No matching star above this horizon. Try another season.'))
 };
 input.oninput=render;render();input.focus()
}
$('guide').onclick=()=>{
 pickerOpen('Reading the sky');
 for(const line of ['The center is directly overhead. The rim is the horizon. Face north and look up to match the chart, with east on your left.',
 'Drag sideways to change the date or up and down to change latitude. The arrow keys do the same. Live sky follows the clock, even during daylight.',
 'Pick a section to light its constellation. Its brightest stars hold the entries. As the sky turns, each section moves to a visible constellation.',
 'The star positions come from Hipparcos. The Milky Way follows the galactic plane. Its painted texture and the landscapes are illustrations.'])options.append(make('p',line));
 option('Find a star',()=>starSearch());
 const a=make('a','Data and art credits');a.href='data/credits.txt';a.target='_blank';a.rel='noopener';options.append(a)
};
function change(dx,dy,finish=false){
 if(!scene)return;
 if(selected)closeStory();mode='explore';$('tip').hidden=true;
 drift+=dx*300/disk.clientWidth;
 const days=Math.round(drift);drift-=days;
 ms=clamp(ms+days*day,Date.UTC(1901,0,1),Date.UTC(2099,11,31));
 lat=clamp(lat+dy*156/disk.clientWidth,-90,90);if(finish)drift=0;
 cancelAnimationFrame(dragFrame);dragFrame=requestAnimationFrame(()=>rebuild(!finish,drift))
}
function pointed(e,target){
 const label=target.closest('.skylabel');if(label)return {code:label.dataset.code};
 return renderer?.hit(e,e.pointerType==='touch')
}
gestures($('chart'),change,(e,t)=>{
 if(!scene)return;
 const found=pointed(e,t);
 if(!found)return closeStory();
 if(found.star)openStar(found.star);
 else if(hosting(found.code))openHost(hosting(found.code).section.key);
 else openStar(catalog.byCode[found.code].members.find(s=>s.alt>0))
},()=>change(0,0,true),e=>{
 if(!scene)return;
 const hit=pointed(e,e.target),tip=$('tip');tip.hidden=true;
 disk.style.cursor=hit?'pointer':'grab';
 if(!hit)return restoreGlow();
 renderer.highlight(hit.code,false,hit.star);
 if(hit.star||!hosting(hit.code)){
   const box=disk.getBoundingClientRect();
   tip.textContent=hit.star?.name||catalog.byCode[hit.code].name;tip.hidden=false;
   tip.style.left=e.clientX-box.left+'px';tip.style.top=e.clientY-box.top+'px'
 }
});
$('chart').onpointerleave=()=>{$('tip').hidden=true;restoreGlow()};
disk.onkeydown=e=>{
 const n=disk.clientWidth,delta={ArrowLeft:[-n*7/300,0],ArrowRight:[n*7/300,0],ArrowUp:[0,n*3/156],ArrowDown:[0,-n*3/156]}[e.key];
 if(delta){e.preventDefault();change(...delta,true)}
 if(e.key==='Enter')starSearch()
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!picker.open&&!$('editor').open&&!card.hidden&&!sky.hidden)closeStory()
});
$('compose').onclick=()=>compose(selected?.host?.section.key||'writing');
const editReady=initEditor(p=>{
 if(sky.hidden){
   showPage('sky');history.replaceState(null,'',priorHash||'#sky/seattle')
 }
 if(!place)discover('seattle');closeStory();rebuild();openHost(p.section)
},()=>{
 closeStory();location.replace(priorHash||'#sky/seattle')
});
function showPage(page){
 for(const id of ['sky','world','reader'])$(id).hidden=page!==id;
 document.body.dataset.page=page;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$(page).animate([{opacity:.1},{opacity:1}],{duration:490,easing:'ease-out'})
}
async function route(){
 const [kind,id]=pageId();requested=location.hash;
 if(kind==='sky'){
   const resume=document.body.dataset.page==='reader'&&priorHash===location.hash&&place;
   showPage('sky');priorHash=location.hash;
   await ready;
   if(requested!==priorHash)return;
   if(!resume)discover(id||'seattle');
   else{if(mode==='live')ms=Date.now();rebuild()}
 }else if(kind==='post'){
   await editReady;
   const p=entries().find(p=>p.id===id);
   if(!p){location.replace('#sky/seattle');return}
   showPage('reader');document.title=p.title+' · Tingxuan Huang';read(p)
 }else{
   showPage('world');document.title='Tingxuan Huang · Sky Atlas'
 }
}
$('return').onclick=()=>{if(priorHash&&pageId()[0]==='post')history.back();else location.hash='sky/seattle'};
backdrop();window.addEventListener('resize',backdrop);
globe(go);
const ready=Promise.all([fetch('data/sky.json').then(r=>r.json()),document.fonts.ready,editReady]).then(async ([data])=>{
 catalog=makeCatalog(data);
 renderer=await chart(catalog,$('chart'),labels)
});
new ResizeObserver(()=>{if(!sky.hidden&&scene){renderer.rebuild(scene);restoreGlow(true)}}).observe($('chart'));
window.addEventListener('hashchange',route);route();

