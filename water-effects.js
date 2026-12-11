(() => {
const hero=document.getElementById('home');if(!hero)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const layer=document.createElement('div');layer.className='water-atmosphere';layer.setAttribute('aria-hidden','true');
for(let i=0;i<2;i++){const light=document.createElement('div');light.className='water-caustic water-caustic-'+i;layer.append(light);}
const ripples=document.createElement('div');ripples.className='water-ripples';ripples.setAttribute('aria-hidden','true');hero.prepend(layer);hero.append(ripples);
let last=0,lastMove=0,previous=null;const active=new Set();
function clear(){for(const ripple of active)ripple.remove();active.clear();}
function emitRipple(event,subtle=false){
 if(reduced.matches||document.hidden||(!subtle&&event.detail===0)||event.target.closest('a,button,input,select,textarea,h1,h2,h3,p,li,img,.art-caption')||window.getSelection()?.toString())return;
 const now=performance.now();if(subtle){if(now-lastMove<520)return;lastMove=now;}else{if(now-last<180)return;last=now;}
 if(active.size>=4){const first=active.values().next().value;first.remove();active.delete(first);}
 const box=hero.getBoundingClientRect();const ripple=document.createElement('span');ripple.className=subtle?'water-ripple ice-trace':'water-ripple ice-click';ripple.style.left=(event.clientX-box.left)+'px';ripple.style.top=(event.clientY-box.top)+'px';
 for(let i=0;i<(subtle?2:3);i++){const ring=document.createElement('i');ring.style.animationDelay=(i*160)+'ms';ripple.append(ring);}
 active.add(ripple);ripples.append(ripple);setTimeout(()=>{ripple.remove();active.delete(ripple);},2600);
}
hero.addEventListener('click',event=>emitRipple(event));
hero.addEventListener('pointermove',event=>{if(event.pointerType!=='mouse')return;const point={x:event.clientX,y:event.clientY};if(previous&&Math.hypot(point.x-previous.x,point.y-previous.y)<35)return;previous=point;emitRipple(event,true);},{passive:true});
hero.addEventListener('pointerleave',()=>{previous=null;});
reduced.addEventListener('change',clear);document.addEventListener('visibilitychange',()=>{layer.classList.toggle('water-paused',document.hidden);ripples.classList.toggle('water-paused',document.hidden);if(document.hidden)clear();});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{layer.classList.toggle('water-offscreen',!entries[0].isIntersecting);},{threshold:0}).observe(hero);
})();
