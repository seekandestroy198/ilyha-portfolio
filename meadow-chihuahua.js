'use strict';
// Original procedural short-haired chihuahua. +Y up, +Z nose. Only one indexed draw.
window.buildMeadowChihuahua=function(){
  const p=[],n=[],c=[],id=[],indices=[],pi=Math.PI,S=Math.sin,K=Math.cos;
  const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a.map((v,k)=>v*(1-t)+b[k]*t),diff=(a,b)=>a.map((v,i)=>v-b[i]);
  const unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const copper=[.81,.441,.212],crest=[.67,.301,.123],wheat=[.91,.735,.499],cream=[.955,.86,.682],inside=[.71,.382,.312],coffee=[.162,.097,.083],dark=[.072,.043,.039];
  function shell(nu,nv,evaluate,tag){
    const first=p.length/3,pts=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const a=i/nu*2*pi-pi,u=j/nv,[pos,col]=evaluate(a,u);
      pts.push(pos);p.push(...pos);c.push(...col);id.push(tag);
      if(i&&j){const q=first+j*(nu+1)+i;indices.push(q-nu-2,q-nu-1,q,q-nu-2,q,q-1)}
    }
    const at=(i,j)=>pts[j*(nu+1)+i];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const du=diff(at((i+1)%nu,j),at((i+nu-1)%nu,j)),dv=diff(at(i,Math.min(nv,j+1)),at(i,Math.max(0,j-1)));
      n.push(...unit(cross(du,dv)));
    }
  }
  function ovo(cx,cy,cz,rx,ry,rz,coat,tag=0,pitch=0,roll=0,nu=24,nv=16){
    shell(nu,nv,(a,u)=>{
      const h=(u-.5)*pi*.9994,dx=K(h)*S(a),dy=S(h),dz=K(h)*K(a);
      const x=dx*rx,y=dy*ry,z=dz*rz,yy=y*K(pitch)-z*S(pitch),zz=y*S(pitch)+z*K(pitch);
      return [[cx+x*K(roll)-yy*S(roll),cy+x*S(roll)+yy*K(roll),cz+zz],typeof coat==='function'?coat(dx,dy,dz):coat];
    },tag);
  }
  const trunk=(x,y,z)=>mix(mix(copper,crest,sm(.16+.51*y-.22*z)*.62),cream,sm(.42-.54*y+.14*z)*.89);
  // Very round, low belly, then a short broad neck, with uninterrupted cream bib.
  ovo(0,.348,-.065,.320,.262,.404,trunk,0,-.045,0,38,26);
  ovo(0,.449,.221,.209,.246,.209,(x,y,z)=>mix(copper,cream,sm(.54+.48*z-.14*y-.6*x*x)),0,-.18,0,34,22);
  for(const s of [-1,1]){
    for(const front of [true,false]){
      const tag=(front?1:3)+(s>0?1:0),x=s*(front?.156:.185),z=front?.190:-.256;
      ovo(x,.125,z,.080,.132,.093,(u,v)=>mix(copper,cream,sm(.53-.62*v)*(front?.96:.63)),tag,front?-.14:.23,s*.08,24,17);
      ovo(x,.061,z+.030,.085,.064,.106,(u,v,w)=>mix(wheat,cream,sm(.74+.29*w-.32*v)),tag,0,0,22,15);
      for(const toe of [-1,1])ovo(x+toe*.029,.055,z+.094,.030,.037,.034,cream,tag,0,0,15,10);
    }
  }
  // Apple dome and short dog muzzle; cheeks frame the lower canine jaw and heart-shaped nose.
  ovo(0,.688,.259,.234,.207,.218,(x,y,z)=>{
    const flame=sm(.84-Math.abs(x)*2.9)*sm((z-.53)*2.7)*sm(.92+y*.25)*.57;
    const cheek=sm(.16-1.05*y+.25*z)*sm(.42+.8*z-.27*x*x);
    return mix(mix(mix(copper,crest,sm(y+.12)*.39),wheat,flame),cream,cheek*.88);
  },0,-.10,0,40,28);
  ovo(0,.562,.410,.140,.075,.105,(x,y,z)=>mix(wheat,cream,sm(.62+.43*z-.45*y)),0,.17,0,28,17);
  ovo(0,.532,.429,.106,.039,.096,mix(wheat,cream,.70),0,.05,0,28,16);
  for(const s of [-1,1]){
    ovo(s*.060,.568,.466,.073,.064,.073,(x,y,z)=>mix(cream,wheat,sm(.35+.56*y-.22*z)*.36),0,0,s*.14,25,17);
    // Fine lip separation, separate moist nose, and gentle low-light eye catchlights.
    ovo(s*.031,.535,.516,.039,.007,.008,[.34,.188,.128],0,0,s*.13,18,11);
    ovo(s*.027,.607,.524,.033,.026,.027,coffee,0,0,-s*.2,20,13);
    const ex=s*.141,ey=.698,ez=.401;
    ovo(ex,ey,ez,.050,.054,.047,mix(crest,coffee,.62),0,.06,s*.10,26,19);
    ovo(ex+s*.005,ey-.003,ez+.022,.041,.045,.036,(x,y,z)=>mix([.255,.148,.098],dark,sm(.43-.24*y+.54*z)),0,0,s*.09,25,19);
    ovo(ex-.008,ey+.012,ez+.052,.010,.011,.006,[.89,.88,.79],0,0,0,14,10);
    ovo(ex+s*.035,ey+.070,ez-.010,.053,.012,.017,mix(wheat,crest,.39),0,.02,-s*.10,20,14);
    // Soft three-dimensional pinna: copper rim, shallow inset pink/copper bowl and tapered triangular silhouette.
    const tip=s<0?.96:1;
    shell(32,26,(a,u)=>{
      const flank=S(a),f=K(a),w=.146*(.33+.67*sm(u/.19))*Math.pow(1-u,.64)+.001;
      const x=s*(.166+.189*u-.040*u*u)+w*flank;
      const y=.731+.339*u*tip-.035*sm(u)*Math.abs(flank)*(1-u);
      const z=.256-.108*u+.022*u*u+(.038*Math.pow(Math.sin(pi*u),.69)+.0001)*f;
      const bowl=sm((f-.42)*2.9)*sm((u-.065)*6.5)*sm((.973-u)*5.5);
      const tone=mix(mix(copper,crest,sm(u)*.41),inside,bowl*.93);
      return [[x,y,z-.013*bowl*Math.sin(pi*u)],tone];
    },s<0?5:6);
  }
  ovo(0,.587,.533,.049,.032,.031,coffee,0,-.22,0,26,16);
  ovo(-.012,.612,.543,.017,.007,.010,[.44,.317,.273],0,0,0,16,10);
  // Curl over the rump, in the same mesh; phase-varying twist increases toward the tip.
  const tailAt=u=>{const v=1-u;return [.054*v*v*v+.222*3*v*v*u+.302*3*v*u*u+.177*u*u*u,.417*v*v*v+.658*3*v*v*u+.870*3*v*u*u+.730*u*u*u,-.354*v*v*v-.649*3*v*v*u-.450*3*v*u*u-.211*u*u*u]};
  shell(24,28,(a,u)=>{
    const pos=tailAt(u),t=unit(diff(tailAt(Math.min(1,u+.001)),tailAt(Math.max(0,u-.001))));
    const b=unit(cross([1,0,0],t)),r=cross(t,b),th=(.073-.046*u)*(1-sm((u-.911)/.089))+.001;
    const point=pos.map((v,i)=>v+th*(r[i]*Math.sin(a)+b[i]*Math.cos(a)));
    return [point,mix(mix(copper,crest,.21),wheat,sm((u-.51)/.49)*.87)];
  },7);
  return {p:new Float32Array(p),n:new Float32Array(n),c:new Float32Array(c),id:new Uint8Array(id),i:new Uint32Array(indices)};
};
window.chihuahuaPose=function(time){
  const pi=Math.PI,S=Math.sin,K=Math.cos,cl=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=cl(x);return x*x*(3-2*x)};
  const cycle=time%9.8,beats=[[1.17,1.10,1.08],[3.22,1.42,1.60],[5.50,1.22,1.42],[7.34,1.55,2*pi-4.10]];
  let angle=.57,stride=0;
  for(const [start,length,delta] of beats){
    const u=cl((cycle-start)/length);
    angle+=delta*smooth(u);
    stride+=Math.pow(S(pi*u),1.25);
  }
  const x=1.21+.27*K(angle),z=1.02+.32*S(angle);
  const look=.13*S(time*1.14)*(1-stride),yaw=Math.atan2(-.27*S(angle),.32*K(angle))+look;
  const phase=(angle-.57)*7.0;
  let bob=.011*(1-K(phase*2))*stride,roll=.038*S(phase)*stride,tail=.34*S(time*3.1)+.09*S(time*5.7+phase*.14);
  const legs=[0,pi,pi,0].map(offset=>.105*K(phase+offset)*stride);
  const lifts=[0,pi,pi,0].map(offset=>.064*Math.pow(Math.max(0,S(phase+offset)),1.28)*stride);
  const y=.30-6.10+Math.sqrt(6.10*6.10-x*x-z*z),nx=x/6.1,nz=z/6.1,ny=(y+5.8)/6.1;
  return {x,y,z,bob,roll,tail,legs,lifts,yaw,nx,ny,nz,ear:.048*S(time*2.7)+.036*stride*S(phase),stride};
};
