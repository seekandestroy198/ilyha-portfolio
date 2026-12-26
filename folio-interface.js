(()=>{'use strict';
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
const list=qa('.reveal');let done=new WeakSet, frame=0, wheelFrame=0, target=0, lastAt=0;
try{const ref=new URL(document.referrer);const src=ref.pathname.split('/').pop();const works=document.body.classList.contains('works-page');if(ref.origin===location.origin&&((works&&['','index.html'].includes(src))||(!works&&src==='portfolio.html')))document.body.classList.add('nav-entry')}catch{}
function resetMove(){cancelAnimationFrame(wheelFrame);wheelFrame=0}
function render(){frame=0;if(reduce.matches)return;const vh=window.innerHeight;
 for(const el of list){if(done.has(el))continue;const top=el.getBoundingClientRect().top;const phase=Math.max(0,Math.min(1,(vh-top-8)/Math.min(190,vh*.25)));el.style.setProperty('--phase',phase.toFixed(3));if(phase>=1)done.add(el)}
}
function tick(){if(!frame)frame=requestAnimationFrame(render)}
function preference(){resetMove();document.documentElement.classList.toggle('motion-on',!reduce.matches);if(!reduce.matches)render()}
preference();reduce.addEventListener('change',preference);addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick,{passive:true});
function glide(t){const dt=Math.min(48,Math.max(1,t-lastAt||16));lastAt=t;const d=target-scrollY;if(Math.abs(d)<1.5){scrollTo({top:target,behavior:'instant'});wheelFrame=0;return}const before=scrollY;scrollTo({top:before+d*(1-Math.exp(-dt/65)),behavior:'instant'});if(scrollY===before&&Math.abs(d)>2){scrollTo({top:before+Math.sign(d),behavior:'instant'})}wheelFrame=requestAnimationFrame(glide)}
// Interpolate clearly stepped mouse-wheel events only. Small/gestural deltas, touch,
// system shortcuts, nested scrolling surfaces, keyboard and reduced motion stay native.
addEventListener('wheel',e=>{if(e.defaultPrevented||!e.cancelable||reduce.matches||!fine.matches||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>1)return;
const stepped=e.deltaMode===1||e.deltaMode===0&&Math.abs(e.deltaY)>=96&&Number.isInteger(e.deltaY)&&[100,120].some(n=>Math.abs(e.deltaY)%n===0);
if(!stepped){resetMove();return}if(e.target instanceof Element){if(e.target.closest('dialog,[contenteditable="true"],textarea,select,input'))return;for(let p=e.target;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){if(p.scrollHeight>p.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(p).overflowY))return}}
const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);const d=e.deltaY*(e.deltaMode===1?16:1);const next=Math.max(0,Math.min(max,(wheelFrame?target:scrollY)+d));if(!wheelFrame&&Math.abs(next-scrollY)<.8)return;e.preventDefault();target=next;if(!wheelFrame){lastAt=performance.now();wheelFrame=requestAnimationFrame(glide)}},{passive:false});
for(const event of ['pointerdown','keydown','hashchange','blur','pagehide'])addEventListener(event,resetMove,{passive:true});
for(const el of qa('.ink-btn')){const tracked=el.closest('.case-row')||el;tracked.addEventListener('pointermove',ev=>{if(!fine.matches||reduce.matches)return;const r=tracked.getBoundingClientRect();const f=Math.max(0,Math.min(100,(ev.clientX-r.left)/r.width*100));el.style.setProperty('--pointer',f.toFixed(1)+'%')},{passive:true});tracked.addEventListener('pointerleave',()=>el.style.removeProperty('--pointer'),{passive:true})}
if(document.documentElement.classList.contains('moon-arrival'))requestAnimationFrame(()=>requestAnimationFrame(()=>{document.documentElement.classList.add('moon-clears');setTimeout(()=>document.documentElement.classList.remove('moon-arrival','moon-clears'),520)}));
})();