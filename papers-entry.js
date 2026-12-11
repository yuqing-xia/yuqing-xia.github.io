(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduce.matches)return;
 const zh=document.documentElement.lang.startsWith('zh');
 const page=window.PAGE_ENTRY || {zh:'学术成果',en:'Publications'}; const pageTitle=page[zh?'zh':'en'];
 const overlay=document.createElement('div');overlay.className='papers-entry';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',(zh?'进入':'Entering ')+pageTitle);
 const brand=document.createElement('p');brand.className='entry-signature';brand.textContent='Yuqing Xia.';overlay.append(brand);
 const label=document.createElement('p');label.textContent=pageTitle;
 const number=document.createElement('div');number.className='papers-entry-number';number.textContent='1';number.setAttribute('aria-hidden','true');
 const line=document.createElement('div');line.className='papers-entry-line';const bar=document.createElement('span');line.append(bar);
 const hint=document.createElement('p');hint.className='papers-entry-hint';hint.textContent=(zh?'正在进入':'Entering ')+pageTitle;
 const panel=document.createElement('div');panel.className='entry-composition';panel.append(label,number,line,hint);overlay.append(panel);
 const targets=[document.querySelector('.papers-nav'),document.querySelector('main')];targets.forEach(n=>n.inert=true);
 document.body.append(overlay);document.body.classList.add('papers-entering');overlay.tabIndex=-1;overlay.focus({preventScroll:true});
 let done=false,frame=0,timer=0,safety=0;
 function finish(instant=false){if(done)return;done=true;cancelAnimationFrame(frame);clearTimeout(timer);clearTimeout(safety);number.textContent='100';bar.style.transform='scaleX(1)';targets.forEach(n=>n.inert=false);document.body.classList.remove('papers-entering');document.removeEventListener('keydown',onKey);reduce.removeEventListener('change',onReduce);window.removeEventListener('pagehide',onHide);if(instant){overlay.remove();}else{overlay.classList.add('finished');setTimeout(()=>overlay.remove(),1100);}const heading=document.querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true});}
 function onKey(e){if(e.key==='Escape'){finish(true);return;}if(e.key==='Tab'){e.preventDefault();overlay.focus();}}
 function onReduce(e){if(e.matches)finish(true);}function onHide(){finish(true);}
 document.addEventListener('keydown',onKey);reduce.addEventListener('change',onReduce);window.addEventListener('pagehide',onHide);
 const start=performance.now();
 function step(now){if(done)return;const t=Math.min((now-start)/3000,1);const n=Math.min(100,1+Math.floor(99*(1-Math.pow(1-t,1.4))));number.textContent=String(n);bar.style.transform=`scaleX(${n/100})`;if(t===1)timer=setTimeout(()=>finish(),220);else frame=requestAnimationFrame(step);}
 safety=setTimeout(()=>finish(true),5500);frame=requestAnimationFrame(step);
})();
