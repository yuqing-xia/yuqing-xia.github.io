const prefersStill11=matchMedia('(prefers-reduced-motion: reduce)')
function ensemble11(){
 const stage=$('orchestra7')
 stage.replaceChildren();stage.dataset.count=selected.length
 selected.forEach((id,i)=>{
 const ix=order.indexOf(id),el=document.createElement('figure'),cap=document.createElement('figcaption'),b=document.createElement('button')
 el.style.setProperty('--c',(ix%3)*50+'%');el.style.setProperty('--r',Math.floor(ix/3)*100+'%')
 b.className='dancer';b.title='点一下，让'+instruments[id].name+'乐师跳起来'
 b.setAttribute('aria-label',b.title)
 b.innerHTML='<span class="performer"></span><i>✦</i><i>♪</i><i>✧</i>'
 cap.textContent=instruments[id].name
 b.onclick=()=>{
 if(audio7.paused)playTone(id,(i+1)%3,false)
 if(prefersStill11.matches)return
 const p=b.firstChild
 p.getAnimations().forEach(a=>a.cancel())
 let action=p.animate([{transform:'translateY(0)'},{offset:.1,transform:'translateY(2%) rotate(-4deg)'},{offset:.48,transform:'translateY(-25%) rotate(10deg)'},{offset:.85,transform:'translateY(-4%) rotate(-3deg)'},{transform:'translateY(0)'}],{duration:550,easing:'ease-out'})
 el.classList.add('up11')
 action.onfinish=()=>{if(audio7.paused)el.classList.remove('up11')}
 sparkle11(b,i)
 }
 el.append(b,cap);stage.append(el)
 })
}
function sparkle11(b,i){
 if(prefersStill11.matches)return
 b.querySelectorAll('i').forEach((p,j)=>{
 let x=(j===0?-1:1)*(i%2?-1:1)
 p.getAnimations().forEach(a=>a.cancel())
 p.animate([{opacity:0,transform:'translate(0,0)'},{opacity:1,offset:.21},{opacity:0,transform:'translate('+x*(j===2?1.45:3.1)+'em,-'+(j===2?4.1:2.7)+'em) rotate('+x*35+'deg)'}],{duration:440+95*j,easing:'ease-out'})
 })
}
function dance11(el,i,events,l,t){
 const b=el.firstChild,p=b.firstChild,beat=60/Number($('bpm').value),duration=Math.min(.56,.89*beat)
 const dt=l?t-events[l-1].t:Infinity
 const hit=dt<duration&&dt>=0
 const moving=!audio7.paused&&!prefersStill11.matches
 if(hit&&last7[i]!==l&&moving)sparkle11(b,i)
 last7[i]=l
 el.classList.toggle('lit7',hit&&!audio7.paused)
 if(!moving){
 p.style.transform='';b.style.removeProperty('--ground')
 el.classList.toggle('up11',i%3===1)
 for(const part of b.querySelectorAll('i'))for(const a of part.getAnimations())a.cancel()
 return
 }
 const phase=t/beat,local=phase+i*.46
 const wave=local%2
 const leap=hit?dt/duration:Math.min(1,wave/.88)
 const arc=4*leap*(1-leap),side=(i%2?1:-1)*(Math.floor(phase/4)%2?-1:1)
 const power=hit?18+events[l-1].note*3:10
 const y=power*arc+1.2*Math.sin(local*Math.PI*2)
 const dx=side*arc*(hit?4.3:2.6)
 const rot=3*Math.sin(Math.PI*local)+side*arc*(hit?8:4)
 p.style.transform='translate('+dx.toFixed(2)+'%,'+(-y).toFixed(2)+'%) rotate('+rot.toFixed(2)+'deg)'
 b.style.setProperty('--ground',1-arc*.4)
 el.classList.toggle('up11',arc>.44)
}
