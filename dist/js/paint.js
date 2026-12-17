export function canvas(w,h=w) {
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
export async function image(src){
 const img=new Image();img.src='assets/'+src;await img.decode();return img
}
export function pixels(img,w,h){
 const c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(img,0,0,w,h);return ctx.getImageData(0,0,w,h).data;
}
export function resize(el,w,h=w,ratio=Math.min(2,Math.max(1.5,window.devicePixelRatio))){
 el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);
 const ctx=el.getContext('2d');ctx.scale(el.width/w,el.height/h);return ctx
}
export function dot(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}
export function halo(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color+'bc');g.addColorStop(.23,color+'55');g.addColorStop(.53,color+'14');g.addColorStop(1,color+'00');dot(c,x,y,r,g)
}
export function backdrop(){
 const w=innerWidth,h=innerHeight,c=resize(document.getElementById('space'),w,h);
 let seed=23446;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<w*h/410;i++){
   const x=w*rnd(),y=h*rnd(),k=rnd()**7,r=.31+k*.94;c.globalAlpha=.25+rnd()*.56;
   if(k>.94){halo(c,x,y,r*5,'#98bcff');c.fillStyle='#dbe6ff88';c.fillRect(x-.28,y-3,.56,6);c.fillRect(x-3,y-.28,6,.56)}
   dot(c,x,y,r,rnd()>.87?'#f4d39c':'#d8e8ff')
 }
}
// Pointer and keyboard navigation share the same camera state.
export function gestures(area,move,tap,end,hover){
 let hold;
 area.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   hold={x:e.clientX,y:e.clientY,target:e.target,id:e.pointerId,moved:false};
 });
 area.addEventListener('pointermove',e=>{
   if(!hold){if(e.pointerType!=='touch')hover?.(e);return}
   if(e.pointerId!==hold.id)return;
   const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
   if(!hold.moved&&Math.hypot(dx,dy)<5)return;
   if(!hold.moved)area.setPointerCapture(e.pointerId);
   hold.moved=true;move(dx,dy);hold.x=e.clientX;hold.y=e.clientY
 });
 function finish(e){
   if(!hold||hold.id!==e.pointerId)return;
   const info=hold;hold=null;
   if(info.moved)end();else if(e.type==='pointerup')tap(e,info.target)
 }
 area.addEventListener('pointerup',finish);area.addEventListener('pointercancel',finish);
 area.addEventListener('pointerleave',e=>{if(hold&&!hold.moved&&e.pointerType==='mouse')hold=null});
}
