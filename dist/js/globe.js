import {rad,frame,clamp,wrap} from './geometry.js';
import {canvas,resize,gestures,pixels,image} from './paint.js';
import {places} from '../data/atlas.js';

const W=3600,H=1800;
const texture=image('world.webp').then(img=>pixels(img,W,H));
const coasts=fetch('data/coast.json').then(r=>r.json());
const $=id=>document.getElementById(id);
export async function globe(visit){
 const orb=$('orb'),surface=$('earth');
 const [tex,paths]=await Promise.all([texture,coasts]);
 let lon,lat,zoom,sz,ctx,view,drag=false,raf,scale;
 const pins=places.map(place=>{
   const el=document.createElement('button');
   el.className='pin'+(place.id==='seattle'?' selected':'');el.dataset.id=place.id;
   el.setAttribute('aria-label','Open the sky over '+place.name);el.innerHTML='<span class="core"></span><span class="name">'+place.name+'</span>';
   el.addEventListener('click',e=>{if(e.detail===0)visit(place)});
   $('pins').append(el);return el
 });
 function reset(){lon=-165;lat=53;zoom=1;update()}
 function update(){
   sz=orb.clientWidth;if(!sz)return;
   ctx=resize(surface,sz);scale=sz/2;
   $('minusZoom').disabled=zoom<=.84;$('plusZoom').disabled=zoom>=2.35;
   draw()
 }
 function earth(){
   // Inverse orthographic projection. Render a smaller buffer only in motion.
   const n=drag?Math.min(460,Math.round(sz*.78)):Math.min(1760,surface.width);
   const buf=canvas(n),b=buf.getContext('2d'),data=b.createImageData(n,n),out=data.data;
   const a=lat*rad,s=Math.sin(a),c=Math.cos(a),k=2/(n*zoom),start=W/2+lon*10,p=1/rad*10;
   for(let j=0;j<n;j++){
     const y=(j+.5-n*.5)*k,y2=1-y*y;
     for(let i=0;i<n;i++){
       const x=(i+.5-n*.5)*k,d=y2-x*x;if(d<0)continue;
       const z=Math.sqrt(d),v=Math.min(H-1,Math.floor(H/2-Math.asin(s*z-c*y)*p));
       let u=(start+Math.atan2(x,c*z+s*y)*p+W)|0;if(u>=W)u-=W;
       const t=4*(v*W+u),o=4*(j*n+i),b=1-z;
       const rim=b*b*b*b*(.65-.34*y-.18*x);
       const light=.86-.22*y-.1*x+.05*z;
       out[o]=tex[t]*light+rim*79;out[o+1]=tex[t+1]*light+rim*145;out[o+2]=tex[t+2]*light+rim*201;out[o+3]=255
     }
   }
   b.putImageData(data,0,0);
   ctx.clearRect(0,0,sz,sz);ctx.drawImage(buf,0,0,sz,sz);
 }
 function line(coords){
   let pen=false;
   for(let i=0;i<coords.length;i++){
     const [x,y,z]=view.project(...coords[i]);
     if(z<0){pen=false;continue}
     if(!pen)ctx.moveTo(x,y);else ctx.lineTo(x,y);pen=true
   }
 }
 function overlay(){
   ctx.save();ctx.translate(scale,scale);const r=scale*zoom;ctx.scale(r,r);
   ctx.lineWidth=.55/r;ctx.strokeStyle='#b1d9fe52';ctx.beginPath();
   for(const path of paths)line(path);ctx.stroke();
   ctx.strokeStyle='#cadffc33';ctx.beginPath();
   for(let k=-180;k<180;k+=15)line(Array.from({length:91},(_,i)=>[k,i*2-90]));
   for(let k=-75;k<=75;k+=15)line(Array.from({length:181},(_,i)=>[i*2-180,k]));
   ctx.stroke();
   // The thin gold threads connect atlas entries, independent of actual travel itineraries.
   for(const [from,to,bend] of [[3,0,.33],[4,3,.05],[0,1,.06],[1,2,.04],[5,4,.075],[4,6,.09]]){
     if(!places[from]||!places[to])continue;
     const a=places[from],b=places[to],u=view.project(a.lon,a.lat),v=view.project(b.lon,b.lat);
     if(Math.min(u[2],v[2])<.03)continue;
     const mx=(u[0]+v[0])/2,my=(u[1]+v[1])/2;
     ctx.beginPath();ctx.moveTo(u[0],u[1]);
     ctx.quadraticCurveTo(mx+(to===6?.12:0),my-bend,v[0],v[1]);
     ctx.strokeStyle='rgba(251,213,147,'+Math.min(.75,Math.min(u[2],v[2])*2)+')';ctx.lineWidth=.95/r;
     ctx.setLineDash([3/r,4/r]);ctx.stroke()
   }
   ctx.restore();
   const g=ctx.createRadialGradient(scale,scale,scale*.83,scale,scale,scale);
   g.addColorStop(0,'#a6c8ff00');g.addColorStop(.9,'#74aef519');g.addColorStop(1,'#88ceff60');
   if(zoom===1){ctx.fillStyle=g;ctx.fillRect(0,0,sz,sz)}
 }
 function markers(){
   const offset=orb.getBoundingClientRect().left;
   const pts=places.map(q=>view.project(q.lon,q.lat)),placed=[],mobile=sz<480;
   for(const [i,el] of pins.entries()){
     const [x,y,z]=pts[i],xx=scale*(1+x*zoom),yy=scale*(1+y*zoom);
     el.hidden=z<.04||Math.hypot(x,y)*zoom>1.01;
     if(el.hidden)continue;
     el.style.zIndex=String(Math.round(100*z));
     el.style.left=xx+'px';el.style.top=yy+'px';
     const name=el.lastChild, w=name.offsetWidth,h=name.offsetHeight,gap=mobile?10:14;
     const spots=[[0,-gap-h/2],[0,gap+h/2],[-w/2-gap,0],[w/2+gap,0],[-w/2+9,gap+h/2],[w/2-9,-gap-h/2]];
     const order=[[0,2,1,3],[1,0,3,2],[0,3,1,2],[1,3,0,2],[3,0,1,2],[0,2,1,3],[1,3,2,0]][i] || [0,1,2,3];
     let best,score=Infinity;
     for(const j of [...order,4,5]){
       const [dx,dy]=spots[j],cx=xx+dx,cy=yy+dy;
       let penalty=0;
       for(const [bx,by,bw,bh] of placed)if(Math.abs(cx-bx)<(w+bw)/2+3&&Math.abs(cy-by)<(h+bh)/2+3)penalty+=100;
       for(const [u,v,f] of pts)if(f>0&&Math.abs(cx-scale*(1+u*zoom))<w/2+9&&Math.abs(cy-scale*(1+v*zoom))<h/2+9)penalty+=10;
       if(cx-w/2+offset < 6||cx+w/2+offset>innerWidth-6)penalty+=250;
       if(cx-w/2 < -sz*.045||cx+w/2>sz*1.05)penalty+=2;
       if(penalty<score){score=penalty;best=[dx,dy]}
       if(!penalty)break
     }
     name.style.pointerEvents=score>=10?'none':'auto';name.style.opacity=score>=10?0:1;
     name.style.setProperty('--x',best[0]+'px');name.style.setProperty('--y',best[1]+'px');
     if(score<10)placed.push([xx+best[0],yy+best[1],w,h])
   }
   $('coordinates').textContent=Math.abs(lat).toFixed(2)+'° '+(lat>=0?'N':'S')+'   ·   '+Math.abs(lon).toFixed(2)+'° '+(lon>=0?'E':'W')
 }
 function draw(){
   cancelAnimationFrame(raf);view=frame(lon,lat);
   orb.firstElementChild.style.transform='scale('+Math.min(zoom,1)+')';
   earth();overlay();markers()
 }
 function move(dx,dy){
   lon=wrap(lon-dx*120/(sz*zoom));lat=clamp(lat+dy*120/(sz*zoom),-90,90);
   drag=true;cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)
 }
 function finish(){drag=false;draw()}
 gestures(orb,move,(e,t)=>{
   const pin=t.closest('.pin');if(pin)return visit(places.find(q=>q.id===pin.dataset.id));
   const box=orb.getBoundingClientRect(),x=((e.clientX-box.left)/scale-1)/zoom,y=((e.clientY-box.top)/scale-1)/zoom;
   if(x*x+y*y<=1)visit(view.invert(x,y))
 },finish);
 function resizeGlobe(factor){zoom=clamp(zoom*factor,.84,2.35);update()}
 $('plusZoom').onclick=()=>resizeGlobe(1.22);$('minusZoom').onclick=()=>resizeGlobe(1/1.22);$('restore').onclick=reset;
 surface.onkeydown=e=>{
   const d={ArrowLeft:[24,0],ArrowRight:[-24,0],ArrowUp:[0,24],ArrowDown:[0,-24]}[e.key];
   if(d){e.preventDefault();move(...d);finish()}
   if(e.key==='Enter')visit([lon,lat]);
   if(e.key==='+'||e.key==='-')resizeGlobe(e.key==='+'?1.22:1/1.22)
 };
 reset();new ResizeObserver(()=>{if(orb.clientWidth&&orb.clientWidth!==sz)update()}).observe(orb);
}
