'use strict';window.buildMeadowGeometry=function(){
const P=[],C=[],N=[],I=[],pi=Math.PI,S=Math.sin,K=Math.cos,pow=Math.pow,abs=Math.abs,cl=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mult=(c,k)=>c.map(x=>x*k);
let seed=31077;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function grid(n,m,fn,orient=1){const off=P.length/3,local=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const [x,y,z,co]=fn(i/n,j/m);P.push(x,y,z);C.push(...co);local.push([x,y,z]);if(i*j){const a=off+j*(n+1)+i,b=a-1,d=a-n-1,e=d-1;I.push(e,d,a,e,a,b)}}for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=local[j*(n+1)+Math.max(i-1,0)],b=local[j*(n+1)+Math.min(i+1,n)],c=local[Math.max(j-1,0)*(n+1)+i],d=local[Math.min(j+1,m)*(n+1)+i];const u=b.map((x,k)=>x-a[k]),v=d.map((x,k)=>x-c[k]),nor=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...nor)||1;N.push(...nor.map(x=>x/l*orient))}}
function ovo(cx,cy,cz,rx,ry,rz,col,rxz=0,n=22,m=15){grid(n,m,(u,v)=>{const a=(u-.5)*2*pi,b=(v-.5)*pi*.9995,xx=rx*K(b)*S(a),yy=ry*S(b);return [cx+xx*K(rxz)-yy*S(rxz),cy+yy*K(rxz)+xx*S(rxz),cz+rz*K(b)*K(a),col]})}
function strip(path,col,n=26){grid(n,9,(u,v)=>{const [x,y,z,r,depth]=path(u),[x2,y2]=path(cl(u+.001)),[x1,y1]=path(cl(u-.001)),dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,a=v*2*pi;return [x-dy/l*r*K(a),y+dx/l*r*K(a),z+(depth||r)*S(a),col]})}
// Hero geometry is loaded directly from the supplied Ilya.glb, not procedurally rebuilt.
const actorEnd=I.length;
// Ellipsoid hill: a separate surface; the grass is built and animated in an instanced draw.
const RX=6.10,RZ=6.10,RY=6.10;
grid(92,53,(u,v)=>{const a=u*2*pi,b=mix(-pi/2+.0001,pi/2-.0001,v),x=RX*K(b)*S(a),y=-RY+.013+RY*S(b),z=RZ*K(b)*K(a),f=.75+.21*S(x*7+S(z*9))*K(z*4);return [x,y,z,mult([.18,.284,.133],f)]});
const hillEnd=I.length;
function h(x,z){return -.0-RY+RY*Math.sqrt(Math.max(0,1-(x/RX)**2-(z/RZ)**2))}
const locations=[[-.8,1.2],[-1.78,1.65],[-1.48,1.76],[-2.23,.32],[-.64,2.08],[2.12,.72],[1.22,1.52],[1.44,1.4],[2.84,.88],[.48,2.18],[-3.13,1.27],[1.9,-.35],[-1.17,-.37],[3.1,.22],[.56,.85]];
for(const [cx,cz] of locations){const spread=rand()*2+1;for(let ii=0;ii<spread;ii++){const x=cx*(RX/5)+.22*(rand()-.5),z=cz*(RZ/3.1)+.2*(rand()-.5),ground=h(x,z),y=ground+.22+.14*rand(),lean=.05*(rand()-.5),size=.035+.024*rand(),hue=rand();strip(u=>[x+lean*u,ground+(y-ground)*u,z+.012*u,.004,.004],[.30,.42,.23],8);for(let p=0;p<5;p++){const a=p*tau()/5+pi*.09,rad=size;grid(7,5,(u,v)=>{const w=(2*u-1)*rad*.47*S(pi*v),q=rad*v,xx=x+lean+K(a)*q-S(a)*w,zz=z+S(a)*q+K(a)*w,yy=y+.036*v*v-.005*S(pi*u)*S(pi*v)+.021*K(a)*v;return [xx,yy,zz,mult([.83+.08*hue,.85+.09*hue,.98],.95+.06*v)]})}ovo(x+lean,y+.004,z,.012,.009,.012,[.86,.75,.49],0,9,6)}}
function tau(){return Math.PI*2}
return {p:new Float32Array(P),c:new Float32Array(C),n:new Float32Array(N),i:new Uint32Array(I),actorEnd,hillEnd}}