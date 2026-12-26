'use strict';
/* Stylised designer's room. Uses the user's original unrigged GLB meshes.
   Two analytic joint transforms skin the existing right sleeve, cuff and hand.
   Everything in the scene (even furnishings and window) is 3D geometry. */
(async()=>{
const room=document.querySelector('.room'),stage=room.querySelector('.room-stage'),canvas=stage.querySelector('canvas'),btn=room.querySelector('.room-wave'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'}); if(!gl||!gl.getExtension('OES_element_index_uint'))return;
const V='attribute vec3 p,n,c;attribute float part;attribute float material;uniform mat3 basis;uniform vec3 focus;uniform vec2 extent,pose;uniform float actor;varying vec3 N,C,P;varying float M;vec2 rz(vec2 v,float a){float si=sin(a),co=cos(a);return mat2(co,si,-si,co)*v;}void main(){vec3 v=p,nn=n;M=material;if(actor>.5){if(part>.5){vec2 shoulder=vec2(.285,1.60),elbow=vec2(.40,1.35);float wt=part>1.5?1.:1.-smoothstep(1.25,1.49,p.y);vec2 e=shoulder+rz(elbow-shoulder,pose.x);vec2 sh=shoulder+rz(p.xy-shoulder,pose.x);vec2 flex=e+rz(sh-e,pose.y);v.xy=mix(sh,flex,wt);nn.xy=rz(nn.xy,pose.x+wt*pose.y);}v=v*.667+vec3(.99,.026,.81);} P=v;N=nn;C=c;vec3 d=v-focus;gl_Position=vec4(dot(d,basis[0])/extent.x,dot(d,basis[1])/extent.y,-dot(d,basis[2])*.065,1.);}';
const F='precision highp float;varying vec3 N,C,P;varying float M;uniform float actor;vec3 gammaOut(vec3 x){return mix(12.92*x,1.055*pow(max(x,vec3(.00001)),vec3(.4166667))-.055,step(vec3(.0031308),x));}float soft(vec2 q,float softness){return exp(-dot(q,q)*softness);}void main(){vec3 n=normalize(N),color=C;float key=max(0.,dot(n,normalize(vec3(-.8,1.1,.65)))),fill=max(0.,dot(n,normalize(vec3(.55,.65,-.65)))),hemi=.5+.5*n.y;vec3 light=vec3(.20,.22,.21)+vec3(.63,.52,.39)*key+vec3(.15,.23,.27)*fill+vec3(.10,.12,.15)*hemi;float lamp=soft((P-vec3(-2.05,1.81,-.57)).xz/vec2(.85,.70),1.25)*max(0.,1.-abs(P.y-1.6)/1.6);light+=vec3(.42,.22,.07)*lamp;if(actor>.5){float rim=pow(max(0.,dot(n,normalize(vec3(.5,.4,-.78)))),3.);light+=vec3(.12,.19,.28)*rim;float shadow=smoothstep(.04,.40,P.y);color*=.73+.27*shadow;}else{if(M>3.5){gl_FragColor=vec4(gammaOut(color),1.);return;}if(M>2.5){color*=.95+.045*sin(P.z*88.+sin(P.x*5.7)*.7)+.018*sin(P.z*219.);}if(M>1.5&&M<2.5){float contact=max(soft((P.xz-vec2(.99,.81))/vec2(.38,.22),1.45),soft((P.xz-vec2(-1.33,-.60))/vec2(1.06,.54),2.));float corner=exp(-abs(P.z+1.79)*4.);color*=1.-.44*contact-.13*corner;}}vec3 rgb=gammaOut(max(vec3(.001),color*light));gl_FragColor=vec4(clamp(rgb,0.,1.),1.);}';
function shader(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,V));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,F));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
const points=[],indices=[];
const lin=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
const color=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255));
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),norm=(a)=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function push(v,n,c,part=0,m=0){points.push(...v,...n,...c,part,m)}
function box(x,y,z,w,h,d,hex,m=0,bevel=.025,rot=0){const s=[w/2,h/2,d/2],r=Math.min(bevel,...s.map(v=>v*.8));const dims=[0,1,2],c=color(hex);const cp=Math.cos(rot),sp=Math.sin(rot);
for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){const uv=dims.filter(i=>i!==axis),a=uv[0],b=uv[1],steps=i=>[-s[i],-s[i]+r*.38,-s[i]+r,s[i]-r,s[i]-r*.38,s[i]];const as=steps(a),bs=steps(b),base=points.length/11;for(let j of bs)for(let i of as){const q=[0,0,0];q[axis]=sign*s[axis];q[a]=i;q[b]=j;const inner=q.map((v,k)=>clamp(v,-s[k]+r,s[k]-r)),normal=norm(q.map((v,k)=>v-inner[k]));const pos=inner.map((v,k)=>v+r*normal[k]);const p=[x+cp*pos[0]+sp*pos[2],y+pos[1],z-sp*pos[0]+cp*pos[2]],n=[cp*normal[0]+sp*normal[2],normal[1],-sp*normal[0]+cp*normal[2]];push(p,n,c,0,m)}for(let j=0;j<bs.length-1;j++)for(let i=0;i<as.length-1;i++){const q=base+j*as.length+i;indices.push(q,q+1,q+7,q,q+7,q+6)}}}
function tube(x,y,z,r,h,hex,m=0,top=r,seg=32){const c=color(hex);const base=points.length/11;for(let j=0;j<2;j++)for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;push([x+Math.cos(a)*(j?top:r),y+(j?h:0),z+Math.sin(a)*(j?top:r)],norm([Math.cos(a),(r-top)/h,Math.sin(a)]),c,0,m)}for(let i=0;i<seg;i++){const a=base+i,b=a+seg+1;indices.push(a,a+1,b+1,a,b+1,b)}for(let j=0;j<2;j++){const center=points.length/11;push([x,y+(j?h:0),z],[0,j?1:-1,0],c,0,m);for(let i=0;i<seg;i++)indices.push(center,base+(seg+1)*j+i,base+(seg+1)*j+i+1)}}
function sphere(x,y,z,rx,ry,rz,hex,m=0){const c=color(hex),base=points.length/11,N=18,M=12;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,b=(j/M-.5)*Math.PI,n=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];push([x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],n,c,0,m)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=base+j*(N+1)+i,b=a+N+1;indices.push(a,a+1,b+1,a,b+1,b)}}
// Raised miniature studio floor; pale oak planks with practical contact shadow.
box(0,-.17,0,5.9,.31,4.2,'#74684e',0,.085);
for(let i=0;i<13;i++)box(0,.002,-1.92+i*.32,5.78,.036,.313,i%3===0?'#c9b188':i%3===1?'#c5aa81':'#bfa37b',2,.008);
// Back wall and a solid left return, sculpted toy-like edges.
box(0,1.54,-2.015,5.9,3.10,.14,'#5d7269',0,.048);
box(-2.87,1.54,-.58,.15,3.10,2.95,'#708579',0,.04);
box(0,.105,-1.901,5.75,.16,.085,'#a28b66',0,.02);
box(-2.775,.105,-.58,.075,.16,2.84,'#a28b66',0,.02);
// Window with real deep bevels, night sky, a moon and mullions.
box(-1.48,2.14,-1.912,1.72,1.46,.14,'#c4ab80',0,.055);
box(-1.48,2.14,-1.805,1.51,1.25,.04,'#273b50',4,.026);
sphere(-1.78,2.43,-1.757,.104,.104,.027,'#eadcb2',4);
for(const [x,y,r] of [[-1.08,2.54,.014],[-.98,2.21,.009],[-1.95,2.05,.011],[-1.29,1.91,.013],[-1.67,2.6,.010]])sphere(x,y,-1.770,r,r,.008,'#fff0cc',4);
box(-1.48,2.14,-1.747,.048,1.28,.04,'#d7c09a');box(-1.48,2.14,-1.747,1.54,.048,.04,'#d7c09a');
box(-1.48,1.408,-1.72,1.85,.10,.26,'#c1a477',0,.025);
// Framed editorial geometry print + floating bookshelf on the right.
box(.92,2.20,-1.88,.89,.98,.08,'#403d33',0,.024);box(.92,2.20,-1.823,.77,.86,.025,'#d9d2bc',0,.01);
sphere(.79,2.32,-1.80,.185,.185,.009,'#bd835f',0);box(.99,2.18,-1.79,.16,.43,.018,'#5d6e5d',0,.009,.05);
box(1.66,1.45,-1.66,1.64,.10,.49,'#9b7955',3,.026);
for(let i=0;i<7;i++){const h=.28+((i*37)%11)*.016;box(1.06+i*.15,1.51+h/2,-1.67,.132,h,.27,['#cbbfac','#745548','#a37658','#425b50','#c8ae7e','#807c66','#ac9b77'][i],0,.012)}
tube(2.26,1.50,-1.65,.13,.22,'#bb8a67',0,.10);for(let i=0;i<5;i++){const a=i*2.39;sphere(2.26+Math.cos(a)*.12,1.75+(i%2)*.10,-1.65+Math.sin(a)*.10,.08,.20,.06,'#8e9e71')}
// Desk and its visible legs, monitor and small tools.
box(-1.35,1.14,-.91,2.44,.14,1.12,'#b88c5d',3,.045);
for(const x of [-2.42,-.28])for(const z of [-1.34,-.51])box(x,.57,z,.11,1.06,.13,'#6d8175',0,.016);
box(-2.05,.89,-.91,.62,.35,.84,'#8e7155',3,.035);box(-2.05,.93,-.478,.56,.035,.02,'#a98560');
box(-1.26,1.24,-1.09,.55,.055,.34,'#33453e');box(-1.26,1.44,-1.20,.12,.40,.10,'#465b50');
box(-1.26,1.80,-1.16,1.29,.80,.095,'#283832',0,.045);box(-1.26,1.80,-1.098,1.16,.65,.025,'#a6b0a1',4,.021);
box(-1.53,1.81,-1.078,.50,.53,.012,'#e4d7bb',4,.008);box(-1.50,1.91,-1.066,.36,.25,.012,'#809780',4,.008);for(let i=0;i<4;i++)box(-.94,1.96-i*.112,-1.065,.25,.045,.009,i===0?'#ad9270':'#485e51',4,.005);
box(-1.21,1.245,-.65,.85,.042,.32,'#d5c9b4',0,.027);for(let i=0;i<3;i++)for(let j=0;j<10;j++)box(-1.59+j*.083,1.27,-.75+i*.095,.057,.014,.065,'#666c62',0,.006);
box(-.62,1.23,-.64,.17,.07,.29,'#c4b498',0,.064);
tube(-2.13,1.21,-.57,.14,.05,'#66513b');tube(-2.13,1.25,-.57,.025,.51,'#826243');tube(-2.05,1.76,-.57,.15,.25,'#c6a378',0,.08);
sphere(-2.05,1.755,-.57,.108,.021,.108,'#fae3b2',4);
tube(-.39,1.21,-1.18,.088,.16,'#bd8a67',0,.08);sphere(-.39,1.377,-1.18,.07,.012,.07,'#6b4c37',0);
// Rug and potted plant in the foreground; character stands with feet on the rug.
box(.91,.028,.76,2.34,.04,1.90,'#b7bfa5',2,.08);box(.91,.052,.76,2.17,.012,1.74,'#bec6ad',2,.055);
tube(2.27,.026,-.66,.25,.41,'#987456',0,.31);tube(2.27,.435,-.66,.255,.035,'#5b5140');for(let i=0;i<9;i++){const a=i*2.4,rr=.15+.05*(i%3);sphere(2.27+Math.cos(a)*rr,.63+(i%4)*.14,-.66+Math.sin(a)*rr,.13,.265,.1,i%2?'#7b925f':'#a2ac79')}
// Tiny stack of books in the left foreground.
box(-2.24,.078,.79,.51,.10,.39,'#9a735e',0,.012,.11);box(-2.23,.174,.79,.43,.08,.35,'#d4cbb1',0,.012,-.06);
function buffer(a,t){const q=gl.createBuffer();gl.bindBuffer(t,q);gl.bufferData(t,a,gl.STATIC_DRAW);return q}
const set=(arr,ids)=>({v:buffer(new Float32Array(arr),gl.ARRAY_BUFFER),i:buffer(new Uint32Array(ids),gl.ELEMENT_ARRAY_BUFFER),count:ids.length});
const world=set(points,indices);const worldTriangles=indices.length/3;
const raw=await fetch('assets/Ilya.glb').then(r=>{if(!r.ok)throw Error('GLB');return r.arrayBuffer()});const dv=new DataView(raw),jslen=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,jslen))),start=28+jslen;
const ap=[],ai=[];let actorNodes=0;
function reader(k){const a=j.accessors[k],b=j.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type],z={5121:1,5123:2,5125:4,5126:4}[a.componentType],stride=b.byteStride||n*z,off=start+(a.byteOffset||0)+(b.byteOffset||0);return {count:a.count,get(i,ch=0){const ix=off+i*stride+ch*z;return a.componentType===5126?dv.getFloat32(ix,true):a.componentType===5123?dv.getUint16(ix,true):a.componentType===5125?dv.getUint32(ix,true):dv.getUint8(ix)}}}
function walk(id){const n=j.nodes[id];if(n.mesh!=null){actorNodes++;for(const pr of j.meshes[n.mesh].primitives){const pos=reader(pr.attributes.POSITION),nn=reader(pr.attributes.NORMAL),col=pr.attributes.COLOR_0!=null?reader(pr.attributes.COLOR_0):null,idx=reader(pr.indices),pbr=j.materials[pr.material].pbrMetallicRoughness,base=pbr.baseColorFactor,part=n.name==='Sleeve R'?1:/^(Rolled cuff|Button|Hand|Thumb) R$/.test(n.name)?2:0,vo=ap.length/11;for(let i=0;i<pos.count;i++)ap.push(...[0,1,2].map(k=>pos.get(i,k)),...[0,1,2].map(k=>nn.get(i,k)),...[0,1,2].map(k=>base[k]*(col?col.get(i,k):1)),part,0);for(let i=0;i<idx.count;i++)ai.push(vo+idx.get(i))}}for(const child of n.children||[])walk(child)}for(const id of j.scenes[j.scene??0].nodes)walk(id);
const actor=set(ap,ai),actorTriangles=ai.length/3;
const U=k=>gl.getUniformLocation(program,k),A=k=>gl.getAttribLocation(program,k);let waveStart=null,raf=0,rot=0,targetRot=0,nowPose=[0,0],frames=0,ended=false,visible=true;
let loaded=false;const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function pose(now){if(waveStart===null||reduce.matches)return [0,0];const dt=now-waveStart;if(dt<0)return[0,0];if(dt>=2400){waveStart=null;btn.setAttribute('aria-pressed','false');return[0,0]}const t=ease(dt/460)*(1-ease((dt-1850)/550));return [t*1.53,t*(1.35+.24*Math.sin((dt-370)*Math.PI*2/560))]}
function draw(now){raf=0;if(ended)return;const rect=stage.getBoundingClientRect(),D=Math.min(devicePixelRatio,1.7),w=Math.max(1,Math.round(rect.width*D)),h=Math.max(1,Math.round(rect.height*D));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}rot+=(targetRot-rot)*.095;const back=norm([.26+rot,.29,1]),right=norm(cross([0,1,0],back)),up=cross(back,right),ratio=w/h,vy=Math.max(2.44,3.48/ratio);nowPose=pose(now);gl.viewport(0,0,w,h);gl.clearColor(.138,.192,.166,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(program);gl.uniformMatrix3fv(U('basis'),false,[...right,...up,...back]);gl.uniform3f(U('focus'),0,1.18,-.05);gl.uniform2f(U('extent'),vy*ratio,vy);gl.uniform2fv(U('pose'),nowPose);
function render(mesh,isActor){gl.uniform1f(U('actor'),isActor);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.v);for(const [key,num,off] of [['p',3,0],['n',3,12],['c',3,24],['part',1,36],['material',1,40]]){const a=A(key);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,num,gl.FLOAT,false,44,off)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.i);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0)}
render(world,0);render(actor,1);frames++;if(!loaded){loaded=true;room.classList.add('is-ready');btn.hidden=reduce.matches;room.dataset.geometry=String(actorTriangles+worldTriangles)}if(visible&&!reduce.matches&&(waveStart!==null||Math.abs(rot-targetRot)>.001))schedule()}
function schedule(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
function wave(){if(reduce.matches)return;waveStart=performance.now();btn.setAttribute('aria-pressed','true');schedule()}
btn.addEventListener('click',wave);stage.addEventListener('pointermove',e=>{if(reduce.matches||e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();targetRot=clamp(((e.clientX-r.left)/r.width-.5)*.12,-.06,.06);schedule()});stage.addEventListener('pointerleave',()=>{targetRot=0;schedule()});new ResizeObserver(schedule).observe(stage);new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)schedule()}).observe(stage);reduce.addEventListener('change',()=>{btn.hidden=reduce.matches;if(reduce.matches){waveStart=null;rot=targetRot=0;btn.setAttribute('aria-pressed','false')}schedule()});document.addEventListener('visibilitychange',schedule);canvas.addEventListener('webglcontextlost',()=>{ended=true;room.classList.remove('is-ready');btn.hidden=true;if(raf)cancelAnimationFrame(raf)});
if(new URLSearchParams(location.search).has('qa'))window.__roomQA=()=>({actorTriangles,actorNodes,worldTriangles,frames,wave:nowPose.slice(),active:waveStart!==null,armVertices:ap.filter((x,i)=>i%11===9&&x>0).length,glError:gl.getError(),width:canvas.width,height:canvas.height});
if(!reduce.matches)waveStart=performance.now()+360;requestAnimationFrame(draw);
})().catch(err=>{if(new URLSearchParams(location.search).has('qa'))window.__roomError=String(err?.stack||err);console.warn('3D room fallback',err?.message)});