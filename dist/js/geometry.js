export const rad=Math.PI/180, clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),wrap=x=>((x+180)%360+360)%360-180;
export function frame(lon,lat){
  const a=lat*rad,l=lon*rad,c=Math.cos(a),s=Math.sin(a);
  return {
    project(longitude,latitude) {
      const d=(longitude-lon)*rad,p=latitude*rad,x=Math.cos(p)*Math.cos(d),y=Math.sin(p);
      return [Math.cos(p)*Math.sin(d),s*x-c*y,c*x+s*y]
    },
    invert(x,y) {
      const z=Math.sqrt(Math.max(0,1-x*x-y*y));
      return [wrap((l+Math.atan2(x,c*z+s*y))/rad),Math.asin(clamp(s*z-c*y,-1,1))/rad]
    }
  }
}
export function makeCatalog({stars:records,constellations}) {
  const stars=records.map(([id,ra,dec,mag,bv,code,name,letter])=>{
    const c=constellations[code];
    return {id,ra,dec,mag,bv,code,name:name||(letter?letter+' '+c.gen:'HIP '+id),named:!!name,letter}
  }), byId=new Map(stars.map(s=>[s.id,s]));
  const figures=Object.entries(constellations).map(([code,c])=>{
    const members=stars.filter(s=>s.code===code);
    const paths=c.lines.map(ids=>ids.map(id=>byId.get(id)));
    const nodes=[...new Set(paths.flat())];
    nodes.forEach(s=>s.node=true);
    return {code,name:c.name,paths,nodes,members};
  });
  return {stars,byId,figures,byCode:Object.fromEntries(figures.map(f=>[f.code,f]))}
}
// IAU 1976 precession from the catalog epoch into the mean equator and equinox of date.
export function precess(ra,dec,t) {
  const a=rad*(ra+(2306.2181*t+.30188*t*t+.017998*t**3)/3600),d=dec*rad;
  const z=(2306.2181*t+1.09468*t*t+.018203*t**3)/3600;
  const f=rad*(2004.3109*t-.42665*t*t-.041833*t**3)/3600;
  const x=Math.cos(d)*Math.cos(a), y=Math.cos(d)*Math.sin(a), k=Math.sin(d);
  return [Math.atan2(y,Math.cos(f)*x-Math.sin(f)*k)/rad+z,Math.asin(Math.sin(f)*x+Math.cos(f)*k)/rad];
}
// Local horizon coordinates with west to the right, as seen looking up.
export function observer(ms,lon,lat){
  const days=ms/86400000-10957.5,t=days/36525;
  const lst=(280.46061837+360.98564736629*days+.000387933*t*t-t**3/38710000+lon)%360;
  const a=lat*rad,cs=Math.cos(a),sn=Math.sin(a);
  function basis(ra,dec) {
    const [ar,de]=precess(ra,dec,t),d=rad*de,h=rad*(lst-ar);
    const x=Math.cos(d)*Math.cos(h),y=Math.sin(d);
    return [Math.cos(d)*Math.sin(h),sn*x-cs*y,cs*x+sn*y]
  }
  return {lst,basis,project(star){
    const [x,y,z]=basis(star.ra,star.dec);
    const alt=Math.asin(clamp(z,-1,1))/rad;
    const scale=(1-alt/90)/Math.max(1e-9,Math.hypot(x,y));
    star.x=x*scale;star.y=y*scale;star.alt=alt;
    star.az=(Math.atan2(-x,-y)/rad+360)%360;
  }}
}
export function projectSky(catalog,sections,ms,lon,lat) {
  const site=observer(ms,lon,lat);
  catalog.stars.forEach(site.project);
  const used=new Set(),hosts=[];
  for(const f of catalog.figures){
    f.available=f.members.filter(s=>s.alt>=18);
    const main=f.nodes.filter(s=>s.alt>=18);
    f.ready=main.length>=Math.max(3,Math.ceil(.65*f.nodes.length))&&f.available.length>=4&&f.members[0].alt>=18;
    f.hx=main.reduce((sum,s)=>sum+s.x,0)/main.length;
    f.hy=main.reduce((sum,s)=>sum+s.y,0)/main.length;
  }
  const fallback=catalog.figures.filter(f=>f.ready).sort((a,b)=>b.available[0].alt-a.available[0].alt);
  for(const section of sections){
    const f=[...section.hosts.split(' ').map(k=>catalog.byCode[k]),...fallback].find(f=>f.ready&&!used.has(f.code));
    used.add(f.code);
    hosts.push({f,section,stars:f.available})
  }
  return {site,hosts}
}
