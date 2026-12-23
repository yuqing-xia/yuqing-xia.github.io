
(()=>{
const frames=["<%media3.webp%>","<%media4.webp%>","<%media5.webp%>","<%media6.webp%>","<%media7.webp%>","<%media8.webp%>"],pics=[...document.querySelectorAll('.w9')],cache=frames.map(src=>{let a=new Image();a.src=src;return a})
let seq=[0,1,2,3,4,5,4,3,2,1],timer
const paint=i=>pics.forEach(p=>p.src=frames[i])
function wave(times=2){
 clearInterval(timer)
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){paint(1);return}
 let n=0;paint(0)
 timer=setInterval(()=>{n++;paint(seq[n%10]);if(n>=times*10){clearInterval(timer);paint(1)}},61)
}
window.wujiezaiMascotReact=(m)=>{if(m==='wave'||m==='success')wave()}
document.querySelector('#guide8').addEventListener('click',()=>wave(2))
document.querySelector('#restartBtn').addEventListener('click',()=>setTimeout(wave,1930))
paint(1);setTimeout(wave,1930)
})()
