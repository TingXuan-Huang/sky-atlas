import {resize,canvas,halo,dot,pixels,image} from './paint.js';
import {rad,clamp} from './geometry.js';
const full=Math.PI*2;
const W=2172,H=724;
const dust=image('stardust.webp').then(img=>pixels(img,W,H));
const ring=(ctx,x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,full);ctx.stroke()};

// Invert the azimuthal equidistant disk into a unit hemisphere. Project the
// local ray onto the galactic axes before sampling the painted dust texture.
function galaxy(site,tex,n){
 const buffer=canvas(n),ctx=buffer.getContext('2d'),im=ctx.createImageData(n,n);
 const out=im.data;
 const a=site.basis(266.404995,-28.936174),b=site.basis(318.004387,48.329642),p=site.basis(192.85948,27.12825);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const u=(j+.5)*2/n-1,v=(i+.5)*2/n-1,r=Math.sqrt(u*u+v*v);if(r>1)continue;
   const t=r*Math.PI/2,q=Math.sin(t)/(r||1),x=q*u,y=q*v,z=Math.cos(t);
   const h=p[0]*x+p[1]*y+p[2]*z;
   const o=(i*n+j)*4;
   let f=0,d=0;
   if(Math.abs(h)<.76){
     const l=Math.atan2(b[0]*x+b[1]*y+b[2]*z,a[0]*x+a[1]*y+a[2]*z)/rad;
     const sx=(l+360+35)%360/180;
     const sy=.5-Math.asin(h)/rad/104;
     d=4*((sy*H|0)*W+(Math.abs(1-sx)*(W-1)|0));
     f=clamp(1.12-Math.abs(h)*1.52,0,.92)*(.94-.24*r*r)
   }
   out[o]=3+tex[d]*f*1.08;out[o+1]=11+tex[d+1]*f*1.075;out[o+2]=25+tex[d+2]*f*1.27;out[o+3]=255
 }
 ctx.putImageData(im,0,0);return buffer
}
function grid(c,r,size){
 c.save();c.strokeStyle='#b9d7ff43';c.lineWidth=.6;
 for(let i=1;i<6;i++)ring(c,0,0,r*i/6);
 for(let j=0;j<12;j++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);c.stroke()}
 c.restore();
 c.save();c.lineWidth=.75;c.strokeStyle='#d6d9e08a';ring(c,0,0,r);ring(c,0,0,r+size*.019);
 c.lineWidth=.45;c.strokeStyle='#c7d6e16b';ring(c,0,0,r+size*.025);
 for(let i=0;i<360;i++){
   const major=i%15===0;
   c.lineWidth=major?1:.6;c.strokeStyle=major?'#ead09dc9':'#d1ddf085';
   c.beginPath();c.moveTo(0,-r-size*.019);c.lineTo(0,-r-size*(major?.002:i%5===0?.008:.013));c.stroke();c.rotate(rad)
 }
 c.restore();
 c.textAlign='center';c.textBaseline='middle';
 for(let deg=0;deg<360;deg+=30){
   const x=-Math.sin(deg*rad),y=-Math.cos(deg*rad),cardinal=deg%90===0;
   const a=r+size*.046;
   if(cardinal){
     c.font=Math.max(14,size*.028)+'px Atlas,serif';c.fillStyle='#f7d79f';c.fillText('NESW'[deg/90],a*x,a*y);
     c.save();c.translate((r+size*.017)*x,(r+size*.017)*y);c.rotate(-deg*rad);c.scale(.6,1);c.rotate(Math.PI/4);c.fillRect(-3,-3,6,6);c.restore()
   }else if(size>=480){
     c.font='12px DM,sans-serif';c.fillStyle='#adbbcd';c.fillText(deg+'°',x*(a-3),y*(a-3))
   }
 }
}
function outline(c,f,r){
 c.beginPath();
 for(const group of f.paths){
   let last;
   for(const s of group){
     if(!last||(s.alt<0&&last.alt<0))c.moveTo(s.x*r,s.y*r);
     else c.lineTo(s.x*r,s.y*r);
     last=s
   }
 }
 c.stroke()
}
function sparkle(c,x,y,w,col){
 c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w*.11,y-w*.11);c.lineTo(x,y-w*1.2);c.lineTo(x+w*.11,y-w*.11);c.lineTo(x+w,y);c.lineTo(x+w*.11,y+w*.11);c.lineTo(x,y+w*1.2);c.lineTo(x-w*.11,y+w*.11);c.closePath();c.fillStyle=col;c.fill()
}
export async function chart(catalog,container,labels){
 const tex=await dust,base=canvas(1);
 const el=container.querySelector('canvas');
 let ctx,r,size,scene,token,selected,point;
 const levels=new Map();
 function rebuild(next,fast=false){
   scene=next;size=container.clientWidth;if(!size)return;
   r=size*.433;ctx=resize(el,size);
   const c=resize(base,size);c.translate(size/2,size/2);
   c.save();c.beginPath();c.arc(0,0,r,0,full);c.clip();
   c.drawImage(galaxy(scene.site,tex,fast?Math.min(320,Math.round(size*.7)):Math.min(1350,Math.round(r*3.7))),-r,-r,r*2,r*2);
   c.restore();grid(c,r,size);c.save();c.beginPath();c.arc(0,0,r,0,full);c.clip();
   c.lineWidth=.66;c.strokeStyle='#b5d9fc50';
   for(const f of catalog.figures)outline(c,f,r);
   const scale=clamp(size/720,.76,1.25);
   for(const star of catalog.stars){
     if(star.alt<=0)continue;
     const x=star.x*r,y=star.y*r,m=star.mag;
     const radius=(.47+Math.max(0,5.4-m)**1.55*.115)*scale;
     if(m<2.65){halo(c,x,y,radius*5.3,'#89baff');if(m<1.8)sparkle(c,x,y,radius*3.2,'#d5eaffcc')}
     c.globalAlpha=clamp(1.45-.172*m,.35,1);
     dot(c,x,y,radius,star.bv>.92?'#ffe4c8':star.bv<.16?'#d8eaff':'#f7faff')
   }
   c.globalAlpha=1;
   for(const {f,items} of scene.hosts){
     c.lineWidth=1;c.strokeStyle='#e6eeffbd';outline(c,f,r);
     for(const s of [...f.nodes,...items.map(x=>x.star)]){
       if(s.alt<0)continue;
       const x=s.x*r,y=s.y*r;
       if(items.some(i=>i.star===s)){
         halo(c,x,y,11*scale,'#86b3f8');sparkle(c,x,y,6.7*scale,'#d0e9ff');dot(c,x,y,2.4*scale,'#fff')
       }else dot(c,x,y,1.7*scale,'#e1edf9')
     }
   }
   c.restore();
   position();paint()
 }
 function position(){
   const placed=[];
   const nodes=scene.hosts.flatMap(({f,items})=>[...f.nodes,...items.map(i=>i.star)]);
   for(const [i,h] of scene.hosts.entries()){
     const {f,section}=h,b=labels[i];b.dataset.code=f.code;
     b.querySelector('small').textContent=f.name;
     const w=Math.min(.6,b.offsetWidth/2/r),yh=b.offsetHeight/2/r;
     let best=Infinity,bx,by;
     const [ox,oy]=[[-.32,-.08],[.34,-.04],[.32,.05],[-.08,.33]][i];
     const tx=f.hx+ox,ty=f.hy+oy;
     for(let x=-.94+w;x<.95-w;x+=.046)for(let y=-.94+yh;y<.95-yh;y+=.046){
       if((Math.abs(x)+w)**2+(Math.abs(y)+yh)**2>.94)continue;
       let score=(x-tx)**2+(y-ty)**2+.7*((x-f.hx)**2+(y-f.hy)**2);
       if(score>best)continue;
       for(const box of placed)if(Math.abs(x-box[0])<w+box[2]+.05&&Math.abs(y-box[1])<yh+box[3]+.06)score+=20;
       for(const s of nodes)if(Math.abs(x-s.x)<w+.02&&Math.abs(y-s.y)<yh+.02)score+=1;
       if(score<best){best=score;bx=x;by=y}
     }
     placed.push([bx,by,w,yh]);b.style.left=size/2+bx*r+'px';b.style.top=size/2+by*r+'px';
     b.setAttribute('aria-label',section.title+' in '+f.name)
   }
 }
 function paint(){
   if(!ctx||!size)return;
   const c=ctx;
   c.clearRect(0,0,size,size);c.drawImage(base,0,0,size,size);c.save();c.translate(size/2,size/2);
   c.beginPath();c.arc(0,0,r,0,full);c.clip();
   for(const [code,alpha] of levels){
     const f=catalog.byCode[code];if(!f||alpha<.02)continue;
     const h=scene.hosts.find(a=>a.f===f);
     c.globalAlpha=alpha;c.strokeStyle='#ffcd70';c.lineWidth=1.4;c.shadowColor='#ffad37';c.shadowBlur=8;outline(c,f,r);c.shadowBlur=0;
     const list=new Set([...f.nodes,...(h?.items||[]).map(i=>i.star)]);
     for(const s of list){
       if(s.alt<0)continue;
       const x=r*s.x,y=r*s.y,main=h?.items.some(i=>i.star===s);
       const m=(main?3.15:1.95)*clamp(size/670,.73,1.25);
       halo(c,x,y,m*9,'#ffa629');halo(c,x,y,m*3,'#ffd47d');
       if(main)sparkle(c,x,y,m*4.3,'#ffdb89');
       dot(c,x,y,m,main?'#fffbea':'#ffde9a')
     }
   }
   if(point&&point.alt>0){
     c.globalAlpha=1;c.strokeStyle='#ffdb98aa';c.lineWidth=1;ring(c,r*point.x,r*point.y,11);
     halo(c,r*point.x,r*point.y,13,'#fdba53');dot(c,r*point.x,r*point.y,2.6,'#fff6cc')
   }
   c.restore()
 }
 function highlight(code,instant=false,star=null){
   if(selected===code&&point===star&&!instant)return;
   selected=code;point=star;
   for(const b of labels)b.classList.toggle('hot',b.dataset.code===code);
   cancelAnimationFrame(token);
   const from=new Map(levels),begin=performance.now();from.set(code,from.get(code)||0);
   function animate(now){
     const t=instant||matchMedia('(prefers-reduced-motion: reduce)').matches?1:clamp((now-begin)/245,0,1);
     for(const [f,a] of from){const v=a+((f===code?1:0)-a)*t;v<.001?levels.delete(f):levels.set(f,v)}
     paint();if(t<1)token=requestAnimationFrame(animate)
   }
   animate(begin)
 }
 function hit(e,touch){
   const box=el.getBoundingClientRect(),x=e.clientX-box.left-size/2,y=e.clientY-box.top-size/2;
   if(x*x+y*y>r*r)return;
   const main=scene.hosts.flatMap(h=>h.items.map(item=>item.star));
   function nearest(stars,dist){
     let winner,limit=dist;
     for(const s of stars){
       if(s.alt<=0)continue;
       const d=Math.hypot(x-s.x*r,y-s.y*r);
       if(d<limit){winner=s;limit=d}
     }
     return winner
   }
   const star=nearest(main,touch?13:7)||nearest(catalog.stars.filter(s=>s.node||s.mag<3),touch?10:5)||nearest(catalog.stars,touch?7:3.2);
   if(star)return {star,code:star.code};
   for(const f of catalog.figures)for(const path of f.paths)for(let j=1;j<path.length;j++){
     const a=path[j-1],b=path[j];if(a.alt<0||b.alt<0)continue;
     const u=(b.x-a.x)*r,v=(b.y-a.y)*r;
     const ax=x-a.x*r,ay=y-a.y*r,t=clamp((u*ax+v*ay)/(u*u+v*v),0,1);
     if(Math.hypot(ax-t*u,ay-t*v)<4)return {code:f.code}
   }
 }
 return {rebuild,highlight,hit}
}
