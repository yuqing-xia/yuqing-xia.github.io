// Concert arrangement. All score times are seconds. Incoming takes stay intact.
const scale12={pipa:[62,66,69],konghou:[57,62,66],flute:[69,71,74],bili:[59,62,64],fangxiang:[74,78,81],drum:[41,45,50]}
const hz12=n=>440*Math.pow(2,(n-69)/12)
const styles12={
 ethereal:{roots:[38,35,31,33],arp:[0,1.5,2.5,3.5],vol:.86,wet:.24},
 joy:{roots:[38,33,35,31],arp:[0,.5,1.5,2,2.5,3.5],vol:1,wet:.13},
 solemn:{roots:[38,31,35,33],arp:[0,2,3],vol:1.07,wet:.18},
 mystery:{roots:[35,33,31,35],arp:[0,1,2.5],vol:.77,wet:.29}
}
const chords12={38:[50,57,62,66,69],35:[47,54,59,62,66],31:[43,50,57,59,62],33:[45,52,57,62,64]}
function arrange12(ids,source,bpm,mood,free){
 const beat=60/bpm,style=styles12[mood],lanes={},score=[]
 const offsets={pipa:0,konghou:2,flute:4,bili:8,drum:0,fangxiang:6}
 const pan={pipa:-.24,konghou:.37,flute:.11,bili:-.15,drum:0,fangxiang:-.42}
 const gains={pipa:.157,konghou:.125,flute:.107,bili:.092,drum:.17,fangxiang:.067}
 let last=0
 for(const id of ids){
  const notes=source[id].events,first=notes[0]?.t||0
  let prev=-1,slot=-1
  const list=lanes[id]=[]
  for(let j=0;j<notes.length;j++){
   const e=notes[j],wind=id==='flute'||id==='bili'
   let rel=(e.t-first)/beat,grid=Math.round(rel*2)/2
   if(!free&&grid===slot&&e.t-prev<.105)continue
   let pos=free?e.t/beat:2+offsets[id]+.85*grid+.15*rel
   const t=free?e.t:Math.max(pos*beat,(list.at(-1)?.t??-1)+(wind?.22:.115))
   let focus=(Math.floor((t/beat-2)/4)%4+4)%4
   const leads=[['pipa','konghou'],['flute','fangxiang'],['bili','konghou'],['pipa','flute']][focus]
   const volume=free?1:(id==='drum'?.83:leads.includes(id)||!ids.some(x=>leads.includes(x))?1:.49)
   let velocity=(j%4===0?1:.84)*volume
   if(id==='drum')velocity*=.62+e.note*.23
   const event={id,t,note:e.note,n:scale12[id][e.note],gain:gains[id]*velocity,pan:pan[id]}
   if(wind&&list.length)list.at(-1).limit=t-list.at(-1).t+.04
   list.push(event);score.push(event);last=Math.max(last,t);prev=e.t;slot=grid
  }
 }
 const bars=Math.max(4,Math.ceil((last/beat+1)/4)),end=bars*4*beat
 function add(id,t,n,gain,pan=0,len){score.push({id,t:t*beat,n,gain,pan,limit:len})}
 for(let b=0;b<bars;b++){
  let k=style.roots[b%4],ch=chords12[k],t=b*4
  if(b===bars-1&&mood!=='mystery'){k=33;ch=chords12[k]}
  add('bass',t,k,.119*style.vol,0,beat*3.9)
  for(let i of [1,3])add('silk',t+.025*i,ch[i],.034*style.vol,i===1?-.48:.48,beat*4.25)
  const pattern=b%2?[0,2,1,3,2,4]:[0,1,3,2,4,2]
  style.arp.forEach((v,j)=>add('harp',t+v,ch[pattern[j]],(j===0?.072:.053)*style.vol,j%2?.32:-.32))
  if(mood==='joy'||mood==='solemn'){
   for(let v of (mood==='joy'?[0,1.5,2,3.5]:[0,2]))add('drum',t+v,38,v===0?.087:.042)
  }
 }
 const root=mood==='mystery'?35:38
 add('bass',bars*4,root,.11,0,2.1)
 ;[root+12,root+19,root+24].forEach((n,i)=>add('harp',bars*4+i*.12,n,.083,(i-1)*.34))
 return {score,lanes,duration:end+2.5,wet:style.wet,beat}
}
const sampleCache12=new Map()
function tone12(id,n,sr){
 const key=id+'-'+n+'-'+sr
 if(sampleCache12.has(key))return sampleCache12.get(key)
 const dur=({pipa:1.08,konghou:2.1,harp:2.3,flute:.85,bili:.7,drum:.48,fangxiang:1.6,bass:3.4,silk:3.4})[id]
 const out=new Float32Array(Math.ceil(sr*dur)),w=2*Math.PI*hz12(n)
 let seed=711+n,breath=0
 for(let i=0;i<out.length;i++){
  let t=i/sr,p=w*t,v=0
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  let noise=seed/2147483648-1;breath+=.26*(noise-breath)
  if(id==='drum'){
   v=Math.sin(w*(t+.048*(1-Math.exp(-34*t))))*Math.exp(-11*t)+.29*Math.sin(1.57*p)*Math.exp(-28*t)+.22*breath*Math.exp(-52*t)
  }else if(id==='flute'||id==='bili'){
   const reed=id==='bili';p+=Math.sin(t*32)*.095*Math.min(1,t*6)-.19*Math.exp(-36*t)
   v=(Math.sin(p)+.11*Math.sin(2*p)+(reed?.21:.035)*Math.sin(3*p)+.04*breath)*(1-Math.exp(-t*34))*Math.exp(-t*1.8)*Math.min(1,(dur-t)*5)
  }else if(id==='fangxiang'){
   v=Math.sin(p)*Math.exp(-4*t)+.21*Math.sin(p*2.71)*Math.exp(-10*t)+.064*Math.sin(p*4.12)*Math.exp(-19*t)
  }else if(id==='bass'){
   v=(Math.sin(p)+.25*Math.sin(2*p)+.08*Math.sin(3*p))*(1-Math.exp(-t*37))*Math.exp(-1.24*t)
  }else if(id==='silk'){
   v=(.46*Math.sin(.998*p)+.46*Math.sin(1.002*p)+.14*Math.sin(2*p))*Math.min(1,t*3.3)*Math.exp(-.48*t)*Math.min(1,(dur-t)*2)
  }else{
   let pluck=id==='pipa',k=pluck?5.8:2.6
   v=(.78*Math.sin(p)+.22*Math.sin(1.002*p))*Math.exp(-k*t)+(.28*Math.sin(2*p)+.13*Math.sin(3.001*p))*Math.exp(-k*2.1*t)
   if(pluck)v+=(.12*Math.sin(p*4.02)+.22*breath)*Math.exp(-35*t)
  }
  out[i]=v*Math.min(1,t*450,(dur-t)*45)
 }
 sampleCache12.set(key,out);return out
}
function render12(plan,sr=44100,seconds=plan.duration){
 const len=Math.ceil(sr*seconds),L=new Float32Array(len),R=new Float32Array(len)
 for(let {id,n,t,pan,gain,limit} of plan.score){
  let at=Math.round(t*sr);if(at>=len)continue
  const a=tone12(id,n,sr),size=Math.min(a.length,len-at,Math.round((limit||8)*sr))
  let gl=gain*Math.sqrt(1-pan),gr=gain*Math.sqrt(1+pan),release=sr*Math.min(.19,size/sr*.24)
  for(let i=0;i<size;i++){let y=a[i]*Math.min(1,(size-i)/release);L[at+i]+=gl*y;R[at+i]+=gr*y}
 }
 let peak=0,dl=Math.floor(sr*.181),dr=Math.floor(sr*.233),l=0,r=0
 for(let i=0;i<len;i++){
  l+=.21*((R[i-dl]||0)-l);r+=.22*((L[i-dr]||0)-r)
  let fade=Math.min(1,(len-i)/(.46*sr))
  L[i]=Math.tanh(1.55*(L[i]+plan.wet*l))*fade
  R[i]=Math.tanh(1.55*(R[i]+plan.wet*r))*fade
  peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))
 }
 const norm=Math.min(2.1,.87/Math.max(.001,peak))
 for(let i=0;i<len;i++){L[i]*=norm;R[i]*=norm}
 return {length:len,numberOfChannels:2,sampleRate:sr,getChannelData:i=>i?R:L}
}
