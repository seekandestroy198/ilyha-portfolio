'use strict';
// A separate original, low-cost mesh with hindquarters, hooked hocks, cheek pouches and independently flexing pinnae.
// Local coordinates: +Y up, +Z nose. Pigment is per-vertex, never sampled from a photo.
window.buildMeadowHare=function(){
const p=[],n=[],c=[],id=[],ii=[],pi=Math.PI,S=Math.sin,K=Math.cos,cl=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a.map((v,k)=>v*(1-t)+b[k]*t),fur=[.56,.54,.52],ivory=[.81,.80,.76],back=[.45,.43,.42],inner=[.71,.56,.58],dark=[.136,.129,.143];
function shell(nu,nv,sample,tag){const b=p.length/3,pts=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=(i/nu-.5)*2*pi,h=(j/nv-.5)*pi*.9995,[pos,col]=sample(a,h);p.push(...pos);c.push(...col);id.push(tag);pts.push(pos);if(i&&j){const r=b+j*(nu+1)+i;ii.push(r-nu-2,r-nu-1,r,r-nu-2,r,r-1)}}for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let L=pts[j*(nu+1)+Math.max(i-1,0)],R=pts[j*(nu+1)+Math.min(i+1,nu)],D=pts[Math.max(j-1,0)*(nu+1)+i],U=pts[Math.min(j+1,nv)*(nu+1)+i],u=R.map((x,k)=>x-L[k]),v=U.map((x,k)=>x-D[k]),q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...q)||1;n.push(...q.map(x=>x/l))}}
function ovo(cx,cy,cz,rx,ry,rz,coat,tag=0,pitch=0,tilt=0,nu=28,nv=19){shell(nu,nv,(a,b)=>{let nx=K(b)*S(a),ny=S(b),nz=K(b)*K(a),x=nx*rx,y=ny*ry,z=nz*rz,yy=y*K(pitch)-z*S(pitch),zz=y*S(pitch)+z*K(pitch),xx=x*K(tilt)-yy*S(tilt);yy=x*S(tilt)+yy*K(tilt);const col=typeof coat==='function'?coat(nx,ny,nz):coat;return [[cx+xx,cy+yy,cz+zz],col]},tag)}
// Continuous body transitions from dark ticking on the back to a pearl throat.
const coat=(x,y,z)=>mix(mix(fur,back,cl(.38*y-.42*z+.22)),ivory,cl(-.76*y+.36*z-.19)*.8);
ovo(0,.279,-.048,.183,.194,.287,coat,0,-.27,0,42,27);
ovo(0,.438,.100,.152,.162,.148,coat,0,-.22,0,34,25);
shell(42,28,(a,b)=>{let x=K(b)*S(a),y=S(b),z=K(b)*K(a),zlen=.148+.035*cl(z),chin=cl(z)*cl(-y);let col=mix(fur,ivory,.52*cl(-y+.32*z));const earDark=cl(y)*.12;col=mix(col,back,earDark);return [[x*(.153-.021*cl(z)*cl(-y)),.513+.150*y-.012*cl(z),.163+z*zlen+.016*chin],col]},0);
for(const s of [-1,1]){
ovo(s*.113,.192,-.150,.120,.148,.166,(x,y,z)=>mix(fur,back,.18+.18*cl(y)),0,-.14,s*.10,28,21);
ovo(s*.118,.073,-.105,.075,.061,.163,mix(fur,ivory,.21),0,-.07,0);
ovo(s*.087,.171,.087,.051,.101,.054,mix(fur,ivory,.32),0,-.18,0);ovo(s*.084,.068,.143,.051,.047,.099,mix(fur,ivory,.45),0,-.02,0);
ovo(s*.052,.474,.292,.067,.056,.054,mix(fur,ivory,.72),0,.06,0,23,16);
const ex=s*.115,ey=.548,ez=.238;ovo(ex,ey,ez,.033,.027,.039,[.344,.319,.307],0,0,s*.14,25,17);ovo(ex+s*.009,ey+.003,ez+.009,.029,.024,.032,[.111,.109,.124],0,0,s*.14,25,17);ovo(ex+s*.018,ey+.011,ez+.029,.009,.009,.007,[.873,.896,.905],0,0,0,12,9);
// Thin pinna is a continuous convex back and inset velvety bowl, no pasted inner oval or pointed cone.
const handed=s<0?.90:1.;shell(32,28,(a,b)=>{const u=(S(b)+1)*.5,v=K(b),up=.324*handed*u,xw=.055*v*(.75+.27*u),x=s*(.069+.048*u)+xw*S(a),cy=.615+up-.016*u*u,cz=.141-.065*u*u+.018*s*u,front=K(a),dish=front>0?.010*v*Math.pow(Math.max(0,front),4):0;const z=cz+.027*v*front-dish,patch=cl((front-.25)*2.1)*cl((u-.065)*6)*cl((.966-u)*9),col=mix(mix(fur,ivory,.19+.23*u),inner,.80*patch);return [[x,cy,z],col]},s<0?1:2)}
ovo(0,.486,.338,.023,.014,.017,[.487,.375,.385],0,0,0,20,13);ovo(0,.244,-.318,.082,.086,.090,mix(fur,ivory,.84),0,-.32,0);return {p:new Float32Array(p),n:new Float32Array(n),c:new Float32Array(c),id:new Float32Array(id),i:new Uint32Array(ii)}};
window.harePose=function(time){const pi=Math.PI,S=Math.sin,K=Math.cos,cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},t=time%8.8;
const beats=[[1.35,.61,-.26,.12],[2.14,.55,-.18,.075],[5.60,.69,.27,-.11],[6.46,.53,.17,-.085]];
let x=1.56,z=1.14,lift=0,stretch=1,flex=0,lean=0;for(const [start,span,dx,dz] of beats){const u=cl((t-start)/span),a=4*u*(1-u),b=sm(u);x+=dx*b;z+=dz*b;lift+=a*span*.51;stretch+=.070*a;const crouch=Math.exp(-Math.pow((t-start+.12)/.095,2))+Math.exp(-Math.pow((t-start-span-.055)/.10,2));stretch-=.155*crouch;flex+=.12*a-.11*crouch;lean+=.095*Math.sin(2*pi*u)*a}
const y=.30-6.10+Math.sqrt(6.10*6.10-x*x-z*z),nx=x/6.1,nz=z/6.1,ny=(y+5.8)/6.1;const turn=sm((t-4.9)/.65)-sm((t-7.55)/.76),yaw=-.88+1.50*turn+.063*S(t*.94);
return {x,y,z,lift,stretch,flex,lean,yaw,nx,ny,nz,ear:.044*S(t*2.15+.22)+.032*S(t*1.14),phase:t}};
