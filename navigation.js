(() => {
 const nav=document.getElementById('navigation');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const marker=document.createElement('span');marker.className='nav-marker';marker.setAttribute('aria-hidden','true');nav.append(marker);
 let frame=0;
 function position(){
  frame=0;const active=nav.querySelector('[aria-current]');
  if(!active||getComputedStyle(nav).display==='none'){marker.hidden=true;return;}
  marker.hidden=false;const a=active.getBoundingClientRect(),b=nav.getBoundingClientRect();
  marker.style.width=a.width+'px';marker.style.transform=`translate(${a.left-b.left}px,${a.bottom-b.top+3}px)`;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(position);}
 new MutationObserver(schedule).observe(nav,{attributes:true,subtree:true,attributeFilter:['aria-current','class']});
 new ResizeObserver(schedule).observe(nav);
 nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  if(reduce.matches||document.documentElement.classList.contains('no-motion'))return;
  link.getAnimations().forEach(a=>a.cancel());
  link.animate([{transform:'translateY(0) scale(1)',backgroundColor:'transparent'},{transform:'translateY(-2px) scale(1.04)',backgroundColor:'rgba(255,255,255,.7)'},{transform:'translateY(0) scale(1)',backgroundColor:'transparent'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});
 }));
 document.fonts.ready.then(schedule);schedule();
})();
