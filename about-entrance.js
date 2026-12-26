/* Stage each element's entrance once, without jeopardizing static accessibility. */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const title=document.querySelector('.room-intro h1');
let i=0;
for(const el of title.querySelectorAll('.room-word')){const value=el.textContent;el.textContent='';for(const letter of value){const span=document.createElement('span');span.className='room-letter';span.textContent=letter;span.setAttribute('aria-hidden','true');span.style.setProperty('--room-delay',Math.min(i++*29+74,480)+'ms');el.append(span)}}
if(!('IntersectionObserver' in window))return;
const bio=document.querySelector('.room-bio'),items=[...bio.querySelectorAll('h2,p,.room-links a')];
const ob=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('room-detail-in');ob.unobserve(e.target)}},{threshold:.08});
items.forEach((e,i)=>{e.style.setProperty('--room-detail-delay',Math.min(i,4)*62+'ms');if(e.getBoundingClientRect().top>innerHeight-36){e.classList.add('room-detail');ob.observe(e)}});
})();