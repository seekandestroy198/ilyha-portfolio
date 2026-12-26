'use strict';
(function(){
  const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
  const pad=n=>String(n).padStart(2,'0'), still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show=(el,dir=1)=>{if(!el||!el.animate)return;el.getAnimations().forEach(a=>a.cancel());if(still())return;el.animate([{opacity:.78,transform:'translateX('+dir*8+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:210,easing:'cubic-bezier(.2,.7,.25,1)'});};
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches)document.querySelector('[data-cover]')?.getAnimations().forEach(a=>a.cancel())});
  const source=q('#project-data');
  if(source){
    const projects=JSON.parse(source.textContent),viewer=q('#viewer'),picks=qa('[data-pick]'),media=q('.stage-media'),thumbs=q('[data-thumbs]'),img=q('[data-cover]');
    let idx=0,frame=0,lastSwipe=0,start=null; const picture=n=>'assets/'+n+'.png';
    function thumbList(p){
      const f=document.createDocumentFragment();p.frames.forEach(([file,label],i)=>{const b=document.createElement('button'),im=document.createElement('img');b.type='button';b.className='thumb';b.dataset.frame=i;b.setAttribute('aria-label','Экран '+(i+1)+': '+label);b.setAttribute('aria-pressed',String(i===frame));im.src=picture(file);im.alt='';im.width=100;im.height=75;im.loading='lazy';b.append(im);f.append(b)});thumbs.replaceChildren(f);
    }
    function render(i,k,change,dir=1,rebuild=false){
      const projectChanged=idx!==i,shotChanged=frame!==k,p=projects[i];idx=i;frame=k;
      const shot=p.frames[frame];
      q('[data-num]').textContent=p.n;q('[data-title]').textContent=p.title;q('[data-kind]').textContent=p.small;
      q('[data-frame-num]').textContent=pad(frame+1);q('[data-total]').textContent=pad(p.frames.length);q('[data-caption]').textContent=shot[1];
      img.src=picture(shot[0]);img.alt=p.title+': '+shot[2];
      qa('[data-case]').forEach(a=>a.href='case-'+p.slug+'.html');media.setAttribute('aria-label','Открыть кейс '+p.title);
      picks.forEach((a,j)=>j===idx?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
      if(projectChanged||rebuild)thumbList(p);else qa('[data-frame]',thumbs).forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.frame)===frame)));
      if(change&&(projectChanged||shotChanged)){show(img,dir);q('#announce').textContent=p.title+'. Экран '+(frame+1)+' из '+p.frames.length+': '+shot[1]+'.'}
    }
    function write(i,k,dir,replace=false){const key='#'+projects[i].slug+(k?'/'+(k+1):'');if(location.hash!==key){try{history[replace?'replaceState':'pushState'](null,'',key)}catch{location.hash=key}}render(i,k,true,dir)}
    function restore(initial=false){const [slug,raw]=location.hash.slice(1).split('/'),i=projects.findIndex(p=>p.slug===slug);if(i<0){if(!location.hash)render(0,0,!initial,-1,initial);return}const k=Math.max(0,Math.min(projects[i].frames.length-1,Number(raw||1)-1));render(i,Number.isInteger(k)?k:0,!initial,1,initial)}
    picks.forEach((a,i)=>a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;e.preventDefault();write(i,0,i>=idx?1:-1)}));
    const step=d=>write((idx+d+projects.length)%projects.length,0,d);
    qa('[data-step]').forEach(b=>b.addEventListener('click',()=>step(Number(b.dataset.step))));
    thumbs.addEventListener('click',e=>{const b=e.target.closest('[data-frame]');if(!b)return;const k=Number(b.dataset.frame);write(idx,k,k>=frame?1:-1,true)});
    viewer.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();if(e.target.closest('[data-frame]')){const k=(frame+d+projects[idx].frames.length)%projects[idx].frames.length;write(idx,k,d,true);q('[data-frame="'+k+'"]',thumbs).focus()}else{step(d)}});
    media.addEventListener('touchstart',e=>{const t=e.touches[0];start=e.touches.length===1?[t.clientX,t.clientY]:null},{passive:true});media.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],x=t.clientX-start[0],y=t.clientY-start[1];start=null;if(Math.abs(x)>55&&Math.abs(x)>2*Math.abs(y)){lastSwipe=performance.now();step(x<0?1:-1)}},{passive:true});media.addEventListener('touchcancel',()=>start=null);media.addEventListener('click',e=>{if(lastSwipe&&performance.now()-lastSwipe<450)e.preventDefault()});
    addEventListener('popstate',()=>restore());addEventListener('hashchange',()=>restore());restore(true);document.documentElement.classList.add('interactive');
  }
  const dlg=q('.lightbox');
  if(dlg&&typeof dlg.showModal==='function'){
    const links=qa('[data-zoom]'),image=q('.light-image',dlg),close=q('.light-close',dlg);let idx=0,opener=null;
    const load=i=>{idx=(i+links.length)%links.length;const link=links[idx];image.src=link.href;image.alt=q('img',link).alt;q('.light-title',dlg).textContent=link.getAttribute('aria-label').replace(/^Увеличить: /,'');q('.light-count',dlg).textContent=pad(idx+1)+' / '+pad(links.length)};
    links.forEach((a,i)=>a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;e.preventDefault();opener=a;load(i);dlg.showModal();close.focus({preventScroll:true})}));
    close.addEventListener('click',()=>dlg.close());dlg.addEventListener('close',()=>opener?.focus({preventScroll:true}));qa('[data-light]',dlg).forEach(b=>b.addEventListener('click',()=>load(idx+Number(b.dataset.light))));
    dlg.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();load(idx+d)}});dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()});
  }
})();