// Optional offline renderer. The site ships with its output. Requires Node
// and ImageMagick. Pass the directory containing the three source rasters.
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
const [,,dir]=process.argv;
const width=3600,height=1800;
function channels(name,type){
 return execFileSync('convert',[join(dir,name),'-resize',width+'x'+height+'!','-depth','8',type+':-'],{maxBuffer:40000000});
}
const surface=channels('world.topo.bathy.200407.3x5400x2700.jpg','rgb');
const night=channels('BlackMarble_2016_01deg_gray.jpg','gray');
const clouds=channels('earth-clouds.png','rgba');
const rgb=new Uint8ClampedArray(surface.length);
for(let j=0;j<width*height;j++){
 const i=j*3,r=surface[i],g=surface[i+1],b=surface[i+2],l=night[j]/255,c=clouds[j*4+3]/255;
 const ocean=Math.max(0,Math.min(1,(b-r-5)/23));
 const level=(.8*g+.2*r)*(1-ocean)+ocean*(.45*g+.24*b);
 const v=level+20*(1-ocean)+c*48;
 rgb[i]=3+.31*v+l*545;rgb[i+1]=11+.57*v+l*251;rgb[i+2]=25+.91*v+l*59;
}
execFileSync('convert',['-size',width+'x'+height,'-depth','8','rgb:-','-quality','94','dist/assets/world.webp'],{input:Buffer.from(rgb.buffer)});
