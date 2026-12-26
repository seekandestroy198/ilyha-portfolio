(()=>{'use strict';
const q=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s));
const rm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const cases={
'fulldome':['FullDome','Концепт · Промосайт','Купол задаёт масштаб сайта. На следующих экранах посетитель видит, как проходит показ и какие программы можно выбрать.','Первый экран, демонстрация купола, программа показов и мобильная версия.','fuldome-2-preview.webp','Звёздная проекция на главном экране FullDome'],
'big-walk':['Big Walk','Игровой гид','Путеводитель связывает маршрут с картой: игрок видит, куда идти дальше и что проверить по пути.','Обложка путеводителя, маршрут по миру и карта.','bigwalk-1-oblozhka-preview.webp','Обложка игрового путеводителя Big Walk'],
'linksnap':['LinkSnap','Веб-инструмент','Пользователь выбирает инструмент, создаёт короткую ссылку или конвертирует файл прямо в браузере.','Каталог инструментов, создание ссылки и конвертер изображений.','linksnap-1-oblozhka-preview.webp','Экран каталога инструментов LinkSnap'],
'dota-lab':['Dota Lab','Тренажёр','Интерфейс соединяет статистику героев и практику: после изучения таблиц можно сыграть драфт против бота.','Главная, статистика героев и драфт против бота.','dotalab-1-oblozhka-preview.webp','Главный экран тренажёра Dota Lab']};
let lenis=null,motion=null,cleanupLetters=()=>{},opener=null,intro=null,progressRows=[],drawn=[],raf=0,schedule=null,seen=false,panelMotion=null,panelNodes=[];
const dialog=q('#project-info'),revealedProjects=new Set();
function drawline(parent,where='bottom'){
  const e=document.createElement('span');e.className='edition-draw-line';e.dataset.edge=where;e.setAttribute('aria-hidden','true');parent.append(e);parent.classList.add('edition-line-host','edition-line-'+where);drawn.push({e,parent,where});return e
}
function mark(nodes){for(const e of nodes)e.classList.add('edition-anim');return nodes}
function clearNodes(nodes){for(const e of nodes){for(const prop of ['transform','translate','rotate','scale','opacity','clip-path'])e.style.removeProperty(prop);e.classList.remove('edition-anim')}}
function seq(tl,selector,vars,pos){const es=typeof selector==='string'?all(selector):selector;if(es.length)tl.fromTo(mark(es),{opacity:.55,y:12,clipPath:'inset(0% 0% 11% 0%)'},{opacity:1,y:0,clipPath:'inset(0% 0% 0% 0%)',duration:.52,stagger:.07,ease:'power3.out',...vars},pos);return es}
function splitTitle(title,tl,pos,stagger){
 const orig=title.textContent,w=document.createElement('span');w.setAttribute('aria-hidden','true');
 orig.split(' ').forEach((word,n)=>{if(n)w.append(document.createTextNode(' '));const el=document.createElement('span');el.className='letter-word';for(const ch of Array.from(word)){const c=document.createElement('span');c.className='letter';c.textContent=ch;el.append(c)}w.append(el)});
 const a=document.createElement('span');a.className='sr';a.textContent=orig;title.replaceChildren(a,w);
 const restore=()=>{if(w.parentNode===title)title.textContent=orig};const prior=cleanupLetters;cleanupLetters=()=>{prior();restore()};
 tl.fromTo(mark(all('.letter',w)),{yPercent:36,opacity:.08,clipPath:'inset(20% 0 12% 0)'},{yPercent:0,opacity:1,clipPath:'inset(0% 0 0% 0)',duration:.64,stagger,ease:'power3.out',onComplete:restore},pos)
}
function beginIntro(){
 const g=window.gsap,line=drawline(q('.mast')),nodes=[],tl=g.timeline({onComplete:()=>{cleanupLetters();cleanupLetters=()=>{};intro=null;clearNodes(nodes);removeLine(line)}});
 intro=tl;const s=(q,v,p)=>nodes.push(...seq(tl,q,v,p));
 s('.mast .brand,.mast nav>a,.mast .contact-top',{duration:.43,stagger:.067},0);
 tl.fromTo(line,{scaleX:0},{scaleX:1,duration:.64,ease:'power2.inOut'},.06);
 s('.spread .eyebrow',{duration:.42},.10);
 splitTitle(q('[data-letter]'),tl,.16,.019);
 s('.spread-intro',{duration:.56},.32);
 const crop=q('.dome-crop');nodes.push(crop);mark([crop]);
 tl.fromTo(crop,{clipPath:'inset(9% 0% 11% 9%)',opacity:.43},{clipPath:'inset(0% 0% 0% 0%)',opacity:1,duration:.85,ease:'power3.out'},.21);
 s('.feature-copy .format',{duration:.5},.38);
 splitTitle(q('.feature h2'),tl,.43,.031);
 s('.feature-lead',{duration:.56},.54);
 s('.feature-desc',{duration:.53},.65);
 s('.feature .actions>.solid,.feature .actions>.peek',{duration:.46,stagger:.10},.75);
 s('.feature .plus',{duration:.4,y:0},.91);
 s('.plate-note,.plate-ring',{duration:.5,stagger:.072},.60);
 return tl
}
function removeLine(e){const record=drawn.find(x=>x.e===e);if(!record)return;record.parent.classList.remove('edition-line-'+record.where);e.remove();if(!record.parent.querySelector('.edition-draw-line'))record.parent.classList.remove('edition-line-host');drawn=drawn.filter(x=>x!==record)}
// A stable, in-flow mask gives the slide a physical edge. The native content
// is visible until GSAP is ready; ordinary links and the themed canvas stay intact.
function makeProjectCurtain(stage){
 const el=q('.project-row',stage),cover=q('.cover-link',el),label=q('.format',el),title=q('h3',el),desc=q('.row-desc',el),buttons=all('.row-actions>a,.row-actions>button:not([hidden])',el);
 const group=[el,cover,label,title,desc,...buttons];
 const tl=window.gsap.timeline({paused:true,defaults:{ease:'power3.out'}});
 let state='waiting';
 const finish=()=>{if(state==='done')return;state='done';revealedProjects.add(el.id);tl.kill();clearNodes(group)};
 const play=()=>{if(state!=='waiting')return;state='playing';tl.play()};
 const text=(node,at)=>tl.fromTo(node,{y:9,opacity:0,clipPath:'inset(0% 0% 100% 0%)'},{y:0,opacity:1,clipPath:'inset(0% 0% 0% 0%)',duration:.43},at);
 try{
  mark(group);
  tl.fromTo(el,{xPercent:-101},{xPercent:0,duration:.72,ease:'power3.inOut'},0);
  tl.fromTo(cover,{opacity:0,clipPath:'inset(0% 100% 0% 0%)'},{opacity:1,clipPath:'inset(0% 0% 0% 0%)',duration:.58,ease:'power2.inOut'},.70);
  text(label,.77);text(title,.86);text(desc,.97);
  tl.fromTo(buttons,{y:6,opacity:0},{y:0,opacity:1,duration:.36,stagger:.065},1.07);
  tl.eventCallback('onComplete',finish);
 }catch(e){finish();throw e}
 return {el,stage,tl,group,lines:[],finish,play,get done(){return state==='done'}};
}
function buildScroll(){
 const g=window.gsap;
 for(const stage of all('.project-stage')){
  try{progressRows.push(makeProjectCurtain(stage))}catch{/* fail open: never trade a working case link for an effect */}
 }
 all('.selection-head,footer').forEach(el=>{
  const lines=el.matches('footer')?[drawline(el,'top')]:[];
  const group=[],tl=g.timeline({paused:true,defaults:{ease:'none'}});
  for(const line of lines)tl.fromTo(line,{scaleX:0},{scaleX:1,duration:.82},.02);
  const primary=el.matches('footer')?all('.brand,div>a,small',el):all('h2,p',el);
  primary.forEach((e,i)=>{const a=.06+i*.066;mark([e]);group.push(e);tl.fromTo(e,{y:13,opacity:.90,clipPath:'inset(0% 0% 10% 0%)'},{y:0,opacity:1,clipPath:'inset(0% 0% 0% 0%)',duration:.71},a)});
  if(!group.length&&!lines.length){tl.kill();return}
  tl.progress(0);progressRows.push({el,tl,group,lines,p:0});
 });
 const update=()=>{
  raf=0;const vh=window.innerHeight;
  for(const row of progressRows){
   if(row.done||row.p>=1)continue;
   const rect=(row.stage||row.el).getBoundingClientRect(),focused=row.el.contains(document.activeElement);
   if(row.stage){
    // Hash navigation, find-as-you-type focus and big scroll jumps must never
    // leave the user waiting for a control. Otherwise complete even at rest.
    if(revealedProjects.has(row.el.id)||focused||location.hash==='#'+row.el.id||rect.bottom<=0)row.finish();
    else if(rect.top<vh-Math.min(32,vh*.055))row.play();
    continue;
   }
   const reach=Math.min(vh*.42,Math.max(1,rect.height*.8));let now=Math.max(0,Math.min(1,(vh-rect.top)/reach));
   if(rect.bottom<0||focused)now=1;
   if(now>row.p){row.p=now;row.tl.progress(now);if(now===1){row.tl.kill();clearNodes(row.group);row.lines.forEach(removeLine)}}
  }
 };
 schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('hashchange',schedule);document.addEventListener('focusin',schedule);update();
}
function clearPanel(){panelMotion?.kill();panelMotion=null;if(window.gsap)window.gsap.killTweensOf(panelNodes);clearNodes(panelNodes);panelNodes=[]}
function revealPanel(){clearPanel();if(rm.matches||!window.gsap||!dialog?.open)return;
 const tl=window.gsap.timeline({onComplete:()=>{clearNodes(panelNodes);panelNodes=[];panelMotion=null}});panelMotion=tl;
 const image=q('.sheet-image',dialog);mark([image]);panelNodes.push(image);
 tl.fromTo(image,{clipPath:'inset(8% 12% 8% 0%)',opacity:.67},{clipPath:'inset(0% 0% 0% 0%)',opacity:1,duration:.55,ease:'power3.out'},.07);
 panelNodes.push(...seq(tl,'.sheet-head>span,#sheet-format,#sheet-name,#sheet-summary,.sheet-inner dt,.sheet-inner dd,#sheet-link',{duration:.38,stagger:.047,ease:'power3.out'},.14))
}
function handleAnchor(e){
  const a=e.target.closest?.('a[href^="#"]');if(!a||e.defaultPrevented||!lenis||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  const href=a.getAttribute('href'),target=document.getElementById(href.slice(1));if(!target||target===q('#content'))return;
  e.preventDefault();if(location.hash!==href)history.pushState(null,'',href);
  lenis.scrollTo(target,{offset:-20,duration:1.04,easing:t=>1-Math.pow(1-t,3),lerp:0,force:true,onComplete:()=>{if(!target.hasAttribute('tabindex')){target.setAttribute('tabindex','-1');target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true})}target.focus({preventScroll:true})}});
}
function start(replay=false){
  stop();
  if(rm.matches){seen=true;return}
  if(window.Lenis&&fine.matches){try{
    lenis=new window.Lenis({lerp:.07,autoRaf:true,smoothWheel:true,syncTouch:false,stopInertiaOnNavigate:true,virtualScroll:({event,deltaX,deltaY})=>{
      if(!event||event.type!=='wheel'||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||deltaX||event.target?.closest?.('[data-lenis-prevent]'))return false;
      const d=Math.abs(event.deltaY);return event.deltaMode!==0||(d>=60&&Number.isInteger(d));
    }});if(dialog?.open)lenis.stop();
  }catch{lenis=null}}
  if(!window.gsap)return;
  document.documentElement.classList.add('edition-motion');
  motion=window.gsap.context(()=>{
   if((!seen||replay)&&(!location.hash||['#works','#fulldome','#top'].includes(location.hash))&&!dialog?.open){beginIntro()}
   seen=true;buildScroll()
  });
}
function stop(){
  if(raf)cancelAnimationFrame(raf);raf=0;if(schedule){window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('hashchange',schedule);document.removeEventListener('focusin',schedule)}schedule=null;
  lenis?.destroy();lenis=null;
  const nodes=all('.edition-anim');clearPanel();
  intro?.kill();intro=null;progressRows.forEach(row=>{row.tl.kill();nodes.push(...row.group)});progressRows=[];
  motion?.revert();motion=null;
  if(window.gsap)window.gsap.killTweensOf(nodes);
  clearNodes(nodes)
  cleanupLetters();cleanupLetters=()=>{};drawn.slice().forEach(x=>removeLine(x.e));document.documentElement.classList.remove('edition-motion')
}
document.addEventListener('click',handleAnchor);
document.addEventListener('focusin',e=>{
 const card=e.target.closest?.('.project-stage');if(card)progressRows.find(row=>row.stage===card)?.finish();
 if(intro&&e.target.closest?.('.mast,.spread,.feature'))intro.progress(1)
});
if(dialog&&typeof dialog.showModal==='function'){
 all('[data-details]').forEach(b=>{b.hidden=false;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','project-info');b.setAttribute('aria-label','Кратко о проекте '+cases[b.closest('[data-project]').dataset.project][0]);b.addEventListener('click',()=>{const id=b.closest('[data-project]').dataset.project,d=cases[id];if(!d)return;dialog.dataset.project=id;opener=b;q('#sheet-name').textContent=d[0];q('#sheet-format').textContent=d[1];q('#sheet-summary').textContent=d[2];q('#sheet-inside').textContent=d[3];q('.sheet-image').src='assets/'+d[4];q('.sheet-image').alt=d[5];q('#sheet-link').href='case-'+id+'.html';dialog.showModal();document.documentElement.classList.add('sheet-up');lenis?.stop();dialog.scrollTop=0;q('.close',dialog).focus({preventScroll:true});revealPanel()})});
 q('.close',dialog).addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()});
 dialog.addEventListener('close',()=>{clearPanel();document.documentElement.classList.remove('sheet-up');lenis?.start();opener?.focus({preventScroll:true});opener=null});
}
start();rm.addEventListener('change',()=>start());fine.addEventListener('change',()=>start());
window.addEventListener('pagehide',stop);window.addEventListener('pageshow',e=>{if(e.persisted)start()});
})();