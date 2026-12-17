// Run with Node 22.12+ from the project root.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {sections,places,meanings} from '../dist/data/atlas.js';
import {posts} from '../dist/data/posts.js';
import {projectSky,makeCatalog,observer,frame,wrap} from '../dist/js/geometry.js';
import raw from '../dist/data/sky.json' with {type:'json'};
const catalog=makeCatalog(raw);
assert.equal(catalog.stars.length,5047);
assert.equal(catalog.figures.length,88);
const eq=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon,a+' differs from '+b);
const home=places[0];
for(const place of places){
  assert(existsSync('dist/'+place.image));
  assert(posts.some(p=>p.id===place.id&&p.section==='travel'));
  const cam=frame(place.lon,place.lat);
  for(let x=-.9;x<=.9;x+=.11)for(let y=-.9;y<=.9;y+=.1){
    if(x*x+y*y>1)continue;
    const [u,v]=cam.project(...cam.invert(x,y));eq(x,u);eq(y,v)
  }
}
for(const id in meanings)assert(catalog.byId.has(Number(id)));
for(const post of posts){
  assert.ok(post.title&&post.body&&post.summary&&post.url);
  if(post.image)assert(existsSync('dist/'+post.image));
  assert(sections.some(s=>s.key===post.section))
}
assert.equal(new Set(posts.map(p=>p.id)).size,posts.length);
const vm=observer(Date.UTC(2000,0,1,12),0,0);
eq(vm.lst,280.46061837);
for(const [ra,dec,x,y] of [[vm.lst,0,0,0],[vm.lst+90,0,-1,0],[vm.lst-90,0,1,0],[vm.lst,90,0,-1]]){
  const s={ra,dec};vm.project(s);eq(s.x,x);eq(s.y,y)
}
let count=0;
for(let lat=-90;lat<=90;lat+=5)for(let lon=-180;lon<180;lon+=5){
  const {hosts}=projectSky(catalog,sections,home.signature,lon,lat);
  const taken=new Set();
  for(const {f,stars,section} of hosts){
    assert(f.ready);
    const first=section.hosts.split(' ').map(k=>catalog.byCode[k]).find(o=>o.ready&&!taken.has(o.code));
    if(first)assert.equal(f.code,first.code);
    assert(stars.every((s,i)=>s.alt>=18&&s.code===f.code&&(!i||stars[i-1].mag<=s.mag)));
    assert(stars.length>=posts.filter(p=>p.section===section.key).length);
    taken.add(f.code)
  }
  assert.equal(taken.size,4);
  count++
}
const signature=projectSky(catalog,sections,home.signature,home.lon,home.lat);
assert.deepEqual(signature.hosts.map(h=>h.stars[0].name),['Alderamin','Eltanin','Altair','Enif']);
const north=catalog.byId.get(11767);
eq(north.alt,home.lat,1);
eq(wrap(north.az),0,1.5);
console.log('Passed',count,'sky configurations, globe round trips, cardinal directions, star data, section priorities and',posts.length,'entries.');
