/* A static scene still opens without WebGL. This tiny layer is only for such visits;
   native links also work with JavaScript entirely disabled. */
(() => {
  const stage=document.querySelector('.night'), enter=stage?.querySelector('.enter');
  if(!stage||!enter)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let drag=null,dx=0,dy=0,exit=false,timer;
  const active=()=>!stage.classList.contains('ready')&&!reduce.matches&&!exit;
  const clip=(v,r)=>Math.max(-r,Math.min(r,v));
  function paint(x,y){dx=clip(x,13);dy=clip(y,8);stage.style.setProperty('--reserve-x',dx.toFixed(2)+'px');stage.style.setProperty('--reserve-y',dy.toFixed(2)+'px');stage.classList.add('reserve-moved')}
  stage.addEventListener('pointerdown',e=>{if(!active()||!e.isPrimary||e.target.closest('a,button')||e.pointerType==='mouse'&&e.button!==2)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy};try{stage.setPointerCapture(e.pointerId)}catch{}});
  stage.addEventListener('pointermove',e=>{if(active()&&drag?.id===e.pointerId)paint(drag.dx+(e.clientX-drag.x)*.075,drag.dy+(e.clientY-drag.y)*.055)});
  const end=e=>{if(drag?.id===e.pointerId)drag=null};['pointerup','pointercancel','lostpointercapture'].forEach(k=>stage.addEventListener(k,end));
  stage.addEventListener('contextmenu',e=>{if(active()&&e.button===2&&!e.target.closest('a,button'))e.preventDefault()});
  window.addEventListener('keydown',e=>{if(!active()||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;const delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-1.5],ArrowDown:[0,1.5]}[e.key];if(delta){paint(dx+delta[0],dy+delta[1]);e.preventDefault()}});
  enter.addEventListener('click',e=>{if(!active()||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;e.preventDefault();exit=true;stage.classList.add('reserve-exit');timer=setTimeout(()=>location.assign(enter.href),420)});
  window.addEventListener('pageshow',e=>{if(e.persisted){clearTimeout(timer);exit=false;drag=null;stage.classList.remove('reserve-exit')}});
})();
