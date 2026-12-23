
(function(){
const $=id=>document.getElementById(id);
const instruments={
 pipa:{name:"曲项琵琶",type:"弹拨",keys:["A","S","D"],glyph:"琵",freq:[392,494,587],wave:"triangle",hint:"模拟持琴：左手扶琴颈，右手做拨弦或扫弦动作。原型中点击音垫 / 按 A、S、D 触发不同弦音。"},
 konghou:{name:"竖箜篌",type:"弹拨",keys:["A","S","D"],glyph:"箜",freq:[440,554,659],wave:"sine",hint:"模拟双手交替拨弦。原型中三个音垫代表不同弦组，点击或按 A、S、D 触发。"},
 flute:{name:"横笛",type:"吹奏",keys:["A","S","D"],glyph:"笛",freq:[523,587,698],wave:"sine",hint:"模拟双手持笛、按孔变化音高。原型用 A、S、D 切换三个音高；正式版可加入持笛姿态与手指识别。"},
 bili:{name:"筚篥",type:"吹奏",keys:["A","S","D"],glyph:"篳",freq:[440,523,659],wave:"sawtooth",hint:"模拟持管吹奏与按孔变化。点击音垫触发短音；正式版需结合历史乐器复原资料确定演奏动作。"},
 drum:{name:"腰鼓",type:"击打",keys:["A","S","D"],glyph:"鼓",freq:[110,145,180],wave:"triangle",hint:"模拟双手交替击打鼓面。三个音垫代表不同力度 / 鼓点；按 A、S、D 可触发。"},
 fangxiang:{name:"方响",type:"击打",keys:["A","S","D"],glyph:"磬",freq:[659,784,988],wave:"sine",hint:"模拟敲击不同音位。三个音垫对应不同音高；正式版可进一步设计敲击位置识别。"}
};
let selected=[],tracks={},activeIndex=0,recording=false,recordStart=0,recordTimer=null,audioCtx=null,masterBuffer=null,masterUrl=null,masterBlob=null,masterDuration=0,qrReady=false;
const order=["pipa","konghou","flute","bili","drum","fangxiang"];
function toast(s){const t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function host(s){$("hostText").textContent=s;window.wujiezaiMascotReact?.(s)}
function speak(s){if(!("speechSynthesis" in window)){toast("当前浏览器不支持语音朗读");return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(s);u.lang="zh-CN";u.rate=.95;u.pitch=1.12;speechSynthesis.speak(u)}
function step(n){["p1","p2","p3","p4"].forEach((id,i)=>$(id).classList.toggle("active",i<n))}
function show(id){stopDemo10();document.body.dataset.page=id;silence6();if(id==="mix")hint12();document.body.classList.toggle("choosing",id==="select");["select","play","mix","finish"].forEach(x=>$(x).classList.toggle("hidden",x!==id));if(id==="select")step(1);if(id==="play")step(2);if(id==="mix")step(3);if(id==="finish")step(4);window.wujiezaiMascotReact?.(id);window.scrollTo(0,0);route10(id);if(id==="mix")$("cameraStopBtn").click()}
$("speakBtn").onclick=()=>speak($("hostText").textContent);
$("replayIntroBtn").onclick=()=>{let s="嗨！我是无界仔，今天由我担任天乐团主持人。你将从敦煌壁画乐器中选择三到六件，学习演奏方式，录下自己的节奏，再与生成式伴奏合成一段音乐。最后打开纪念卡，扫码就能听到你的合奏。准备好了吗？";host(s);speak(s)};
$("beginBtn").onclick=()=>{host("欢迎来到敦煌天乐团！我是今天的主持人无界仔。先用一分钟了解规则：选三到六件乐器，逐条录制，再生成合奏。你只需要一台笔记本电脑。");$("rules").scrollIntoView({behavior:"smooth"})};
$("toSelectBtn").onclick=()=>{show("select");host("第一步，挑选你的乐器伙伴。六件乐器来自敦煌乐舞图像中的典型器类方向：琵琶、箜篌、横笛、筚篥、腰鼓和方响。请选三到六件，组成你的专属乐团。")};
$("instrumentGrid").addEventListener("click",e=>{let b=e.target.closest(".instrument");if(!b)return;let id=b.dataset.id;if(selected.includes(id))selected=selected.filter(x=>x!==id);else if(selected.length<6)selected.push(id);else toast("最多选择六件乐器");b.classList.toggle("selected",selected.includes(id));$("selectedCount").textContent=`已选 ${selected.length} / 6`;$("toPlayBtn").disabled=selected.length<3;});
$("toPlayBtn").onclick=()=>{if(selected.length<3)return;selected.forEach(id=>tracks[id]??={events:[],duration:0,done:false});activeIndex=Math.max(0,selected.findIndex(x=>!tracks[x].done));renderTracks();loadTrack();show("play");host("点开始录制，再点音垫或按 A、S、D。录好后点停止保存。")};
function currentId(){return selected[activeIndex]}
function loadTrack(){silence6();view6()}
function renderTracks(){lineup6()}
function getCtx(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume();return audioCtx}
<%score.js%>
let arrangement12=null
function synth(ctx,dest,id,note,t,vol){
 const sample=tone12(id,scale12[id][note],ctx.sampleRate),b=ctx.createBuffer(1,sample.length,ctx.sampleRate)
 b.copyToChannel(sample,0)
 const source=ctx.createBufferSource(),g=ctx.createGain()
 source.buffer=b;g.gain.value=vol*(id==='drum'?.7+note*.32:id==='fangxiang'?.64:1)
 source.connect(g);g.connect(dest);source.start(t)
}
function playTone(id,note,record=true){
 let c=getCtx();synth(c,c.destination,id,note,c.currentTime,.15);
 if(record&&recording)tracks[id].events.push({t:(performance.now()-recordStart)/1000,note,freq:instruments[id].freq[note]})
}
const q6=id=>document.getElementById(id)
let backup6=null,loop6=null,epoch6=0;
function art6(id){
 const el=document.createElement('span');el.className='sprite6';el.style.cssText=document.querySelector('.instrument[data-id="'+id+'"]').style.cssText;el.title=instruments[id].name;return el
}
function lineup6(){
 const list=$('trackList');list.replaceChildren();$('band').replaceChildren()
 selected.forEach((id,i)=>{let s=document.createElement('button');s.type='button';s.title=instruments[id].name+(tracks[id].done?' · 已录好':' · 待录制');s.setAttribute('aria-label',s.title);s.setAttribute('aria-pressed',i===activeIndex);s.disabled=recording||!!run8;s.onclick=()=>{if(recording||run8)return;activeIndex=i;loadTrack();$('trackList').children[i].focus({preventScroll:true})};s.className=(activeIndex===i?'active ':'')+(tracks[id].done?'ready':'');s.append(art6(id));list.append(s);$('band').append(art6(id))})
}
function view6(){
 let id=currentId(),tr=tracks[id],done=tr.done&&!recording
 $('play').classList.toggle('recording',recording);$('play').classList.toggle('saved10',done)
 $('edit10').hidden=!done;$('cancel10').hidden=!recording;$('delete10').hidden=!done;$('guide8').hidden=recording;$('recordBtn').hidden=recording;$('stopBtn').hidden=!recording;$('again6').hidden=$('nextTrackBtn').hidden=!done
 $('recordBtn').textContent=done?'重录':'●  开始录制';$('recordBtn').disabled=recording
 $('recordBtn').classList.toggle('primary',!done)
 $('nextTrackBtn').textContent=selected.every(x=>tracks[x].done)?'去合奏  →':'下一件  →'
 $('recordTimer').textContent=done?'已保存  ·  '+tr.duration.toFixed(1)+' 秒':'第 '+(activeIndex+1)+' / '+selected.length+' 轨'
 $('trackHint').textContent=done?'点上方乐器可切换音轨':recording?'正在录制，奏完点击保存':'点乐器或按 A、S、D 试奏'
 $('activeInstrumentName').textContent=instruments[id].name
 $('hero6').style.cssText=art6(id).style.cssText
 $('solo').setAttribute('aria-label','演奏'+instruments[id].name)
 document.querySelectorAll('.pad small').forEach((el,i)=>el.textContent=(id==='drum'?['轻击','中击','重击']:['低音','中音','高音'])[i])
 lineup6()
}
function flash6(n){
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const el=$('hero6')
 el.getAnimations().forEach(a=>a.cancel())
 if(!reduced)el.animate([{transform:'scale(1)'},{transform:'scale(1.065) rotate('+((n-1)*5)+'deg)'},{transform:'scale(1)'}],{duration:285})
 for(let j=0;j<(reduced?1:5);j++){
 let p=document.createElement('i');p.textContent=j?'✦':'♪';p.style.left=(20+n*28)+'%';p.style.top='43%';$('solo').append(p)
 p.animate([{opacity:1},{opacity:0,transform:reduced?'none':'translate('+((j-2)*32)+'px,-'+(65+Math.random()*90)+'px) scale(.5)'}],{duration:740}).onfinish=()=>p.remove()
 }
}
function silence6(){clearTimeout(loop6);epoch6++;$('again6').textContent='▷ 回听'}
$('solo').onclick=e=>{let r=$('solo').getBoundingClientRect();trigger(e.detail?Math.max(0,Math.min(2,Math.floor(3*(e.clientX-r.left)/r.width))):1)}
$('again6').onclick=()=>{
 if($('again6').textContent==='停止回听'){silence6();return}
 let id=currentId(),tr=tracks[id],index=0,start=performance.now(),key=++epoch6
 $('again6').textContent='停止回听'
 function step6(){
 if(key!==epoch6)return
 let elapsed=(performance.now()-start)/1000
 while(index<tr.events.length&&tr.events[index].t<=elapsed){trigger(tr.events[index++].note)}
 if(elapsed>tr.duration){silence6();return}
 loop6=setTimeout(step6,12)
 }
 step6()
}

const patterns8={pipa:'01210120',konghou:'02120121',flute:'12102010',bili:'00121210',drum:'20012011',fangxiang:'02101210'}
let run8=null,raf8=0
const beat8=.625, pads8=[...document.querySelectorAll('.pad')]
function clear8(){
 cancelAnimationFrame(raf8)
 pads8.forEach(b=>b.classList.remove('cue8'))
 for(const el of $('phrase8').children)el.classList.remove('current')
}
function exit8(){
 clear8();run8=null
 $('play').classList.remove('guided')
 $('session8').hidden=$('phrase8').hidden=true
 view6()
}
function mode8(stage,tip,status){
 const r=run8
 r.stage=stage;r.index=-1
 $('trackHint').textContent=tip;$('status8').textContent=status
 $('repeat8').hidden=$('go8').hidden=!['review','ready','pause'].includes(stage)
 $('repeat8').textContent=stage==='review'?'再试一次':'再听一次'
 $('go8').textContent=stage==='review'?'使用这段  →':'开始跟拍'
}
function row8(){
 $('phrase8').replaceChildren(...run8.notes.map(n=>{let el=document.createElement('span');el.textContent='ASD'[n];return el}))
}
function begin8(demo){
 clear8();row8()
 const r=run8;r.ctx=getCtx();r.events=[];r.answers=Array(8).fill(null);r.score=0;r.start=r.ctx.currentTime+(demo?.13:3*beat8+.08)
 mode8(demo?'demo':'count',demo?'先听我演奏这八拍':'准备跟拍',demo?'看亮起的音符，听完轮到你':'跟着亮起的键弹奏')
 r.index=-99;tick8()
}
function mark8(i,ok){
 const r=run8;r.answers[i]=ok
 if(ok)r.score++
 $('phrase8').children[i].classList.add(ok?'right':'wrong')
}
function tap8(n){
 let r=run8
 if(!r||!['count','take'].includes(r.stage))return
 let t=r.ctx.currentTime-r.start
 if(t<-.14||t>=beat8*8)return
 let i=Math.round(t/beat8)
 r.events.push({note:n,t:Math.max(0,t),freq:instruments[currentId()].freq[n]})
 let good=false
 if(i>=0&&i<8&&Math.abs(t-i*beat8)<=.30&&r.answers[i]===null){
 good=r.notes[i]===n;mark8(i,good)
 }
 $('status8').textContent=(good?'跟上了！':'继续下一拍')+'　'+r.score+' / 8'
}
function cue8(i){
 let r=run8,n=r.notes[i]
 clear8();$('phrase8').children[i].classList.add('current');pads8[n].classList.add('cue8')
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('mentor8').animate([{transform:'translateY(0)'},{transform:'translateY(-13%) rotate(9deg)'},{transform:'translateY(0)'}],{duration:340})
 if(r.stage==='demo'){playTone(currentId(),n,false);flash6(n)}
}
function pulse8(){
 const c=run8.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain()
 o.frequency.value=980;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.07)
}
function tick8(){
 const r=run8;if(!r)return
 let dt=r.ctx.currentTime-r.start,k=Math.floor(dt/beat8)
 if(k>=8){
 clear8()
 if(r.stage==='demo'){mode8('ready','轮到你啦！','倒数三拍后，按 A、S、D 或点下方音键');return}
 for(let i=0;i<8;i++)if(r.answers[i]===null)mark8(i,false)
 mode8('review',r.score===8?'八拍全中！':'跟上了 '+r.score+' / 8 拍',r.events.length?'使用这段会保存你实际弹出的音符':'还没弹出音符，再试一次吧')
 $('go8').hidden=!r.events.length
 return
 }
 if(k!==r.index){
 if(r.stage==="count"&&k<0&&k>=-3){$('trackHint').textContent='准备　'+(-k);pulse8()}
 if(k>=0){
 if(r.stage==='count')mode8('take','跟着金色音符弹奏','第 1 拍开始了')
 cue8(k)
 if(r.stage==='take')pulse8()
 }
 r.index=k
 }
 if(r.stage==='take')for(let i=0;i<8;i++)if(dt-i*beat8>.30&&r.answers[i]===null)mark8(i,false)
 raf8=requestAnimationFrame(tick8)
}
$('guide8').onclick=()=>{
 if(recording||run8)return
 silence6();$('cameraStopBtn').click();$('play').querySelector('details').open=false
 run8={notes:[...patterns8[currentId()]].map(Number)}
 lineup6();$('play').classList.add('guided');$('session8').hidden=$('phrase8').hidden=false;begin8(true)
}
$('exit8').onclick=exit8
$('repeat8').onclick=()=>begin8(run8.stage!=='review')
$('go8').onclick=()=>{
 if(run8.stage!=='review'){begin8(false);return}
 if(!run8.events.length)return
 tracks[currentId()]={duration:beat8*8,events:run8.events,done:true}
 backup6=null;exit8();toast('这一轨已保存，可以回听了')
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&run8&&['demo','count','take'].includes(run8.stage)){
 clear8();mode8('pause','已暂停，原录音还在','准备好后重新开始这一轮')
 }
})


function trigger(note){if(document.querySelector("dialog[open]")||document.hidden)return;if($("play").classList.contains("hidden"))return;if(run8){if(!["take","count","ready"].includes(run8.stage))return;tap8(note)}flash6(note);let id=currentId();if(!id)return;window.wujiezaiMascotReact?.("play");playTone(id,note,true);let pad=document.querySelector(`.pad[data-note="${note}"]`);if(pad){pad.classList.add("hit");setTimeout(()=>pad.classList.remove("hit"),120)}}
document.querySelectorAll(".pad").forEach(p=>p.addEventListener("click",()=>trigger(Number(p.dataset.note))));
document.addEventListener("keydown",e=>{if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches("input,select,textarea"))return;let k=e.key.toUpperCase(),map={A:0,S:1,D:2,J:0,K:1,L:2};if(k in map&&!$("play").classList.contains("hidden"))trigger(map[k]);});
$("recordBtn").onclick=()=>{let id=currentId();if(recording)return;silence6();backup6=tracks[id].done?tracks[id]:null;tracks[id]={done:false,events:[],duration:0};recording=true;view6();recordStart=performance.now();tracks[id].events=[];$("recordBtn").disabled=true;$("stopBtn").disabled=false;host(`开始录制${instruments[id].name}！你可以自由发挥，也可以跟着节拍演奏。每一次触发都会被记录下来。`);let tick=()=>{if(!recording)return;let sec=Math.floor((performance.now()-recordStart)/1000);$("recordTimer").textContent=`REC ● ${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`};tick();recordTimer=setInterval(tick,200)};
$("stopBtn").onclick=()=>{let id=currentId();if(!recording)return;recording=false;clearInterval(recordTimer);if(!tracks[id].events.length){if(backup6)tracks[id]=backup6;loadTrack();toast(backup6?"没有新音符，已保留上一遍":"还没听到音符，再录一次吧！");return}tracks[id].duration=(performance.now()-recordStart)/1000;tracks[id].done=true;$("recordTimer").textContent=`SAVED · ${tracks[id].duration.toFixed(1)}s`;$("recordBtn").disabled=true;$("stopBtn").disabled=true;$("nextTrackBtn").disabled=false;renderTracks();host(`${instruments[id].name}录制完成！这一轨已经保存。点击下一件乐器继续，等所有乐器都录好，我们就可以合奏啦。`);view6();backup6=null};
$("nextTrackBtn").onclick=()=>{if(!selected.every(x=>tracks[x].done)){activeIndex=(activeIndex+1)%selected.length;while(tracks[currentId()].done)activeIndex=(activeIndex+1)%selected.length;loadTrack();renderTracks();host(`现在轮到${instruments[currentId()].name}。换一种动作和节奏试试看！`)}else{show("mix");host("所有乐器都录制完成了！现在选一种情绪和速度，我会为你的演奏生成一条伴奏轨，再把它们融合成完整的敦煌乐曲。")}};
function plan12(){
 return arrange12(selected,tracks,Number($('bpm').value),$('mood').value,$('feel').value==='free')
}
async function makeWav(){
 await new Promise(res=>setTimeout(res,35))
 arrangement12=plan12()
 const buf=render12(arrangement12),dur=arrangement12.duration
 masterBuffer=buf;masterDuration=dur;masterBlob=bufferToWav(buf);if(masterUrl)URL.revokeObjectURL(masterUrl);masterUrl=URL.createObjectURL(masterBlob);$("player").src=masterUrl;$("previewBtn").disabled=false;$("downloadBtn").disabled=false;$("downloadAgainBtn").disabled=false;$("mixStatus").textContent=`合奏已生成：${dur.toFixed(1)} 秒 · ${selected.length} 条用户演奏轨 + 1 条程序化伴奏轨。可试听或下载 WAV。`;toast("合奏生成完成！");
}
function bufferToWav(buffer){let n=buffer.length,ch=buffer.numberOfChannels,sr=buffer.sampleRate,bytes=44+n*ch*2,ab=new ArrayBuffer(bytes),v=new DataView(ab),pos=0;function str(s){for(let i=0;i<s.length;i++)v.setUint8(pos++,s.charCodeAt(i))}str("RIFF");v.setUint32(pos,36+n*ch*2,true);pos+=4;str("WAVE");str("fmt ");v.setUint32(pos,16,true);pos+=4;v.setUint16(pos,1,true);pos+=2;v.setUint16(pos,ch,true);pos+=2;v.setUint32(pos,sr,true);pos+=4;v.setUint32(pos,sr*ch*2,true);pos+=4;v.setUint16(pos,ch*2,true);pos+=2;v.setUint16(pos,16,true);pos+=2;str("data");v.setUint32(pos,n*ch*2,true);pos+=4;let channels=[];for(let c=0;c<ch;c++)channels.push(buffer.getChannelData(c));for(let i=0;i<n;i++)for(let c=0;c<ch;c++){let s=Math.max(-1,Math.min(1,channels[c][i]));v.setInt16(pos,s<0?s*32768:s*32767,true);pos+=2}return new Blob([ab],{type:"audio/wav"})}
function downloadWav(){if(!masterBlob)return;let a=document.createElement("a");a.href=masterUrl;a.download=name7()+".wav";a.click()}
$("composeBtn").onclick=async()=>{if(!selected.every(x=>tracks[x].done)){toast("请先完成所有乐器轨道");return}$("mood").disabled=$("bpm").disabled=$("composeBtn").disabled=true;$("mixStatus").textContent="正在融合演奏轨道与伴奏…";try{await makeWav();$("resultTitle").textContent="我的敦煌天乐团";$("resultMeta").textContent=`${selected.map(x=>instruments[x].name).join(" · ")} ｜ ${masterDuration.toFixed(1)} 秒 ｜ ${$("mood").selectedOptions[0].text}`;$("cardName").textContent=selected.map(x=>instruments[x].name).join(" · ");$("cardDetail").textContent=`演奏时长 ${masterDuration.toFixed(1)} 秒 · 无界仔陪你，让千年天乐再次奏响。`;show("finish");finish7();host("你的敦煌乐曲已经完成！打开纪念卡，分享你的合奏。")}catch(err){console.error(err);$("mixStatus").textContent="生成失败，请尝试减少录制时长后重试。"}finally{$("mood").disabled=$("bpm").disabled=$("composeBtn").disabled=false}};
$("previewBtn").onclick=()=>{if(!masterUrl)return;let a=new Audio(masterUrl);a.play()};
$("downloadBtn").onclick=downloadWav;$("downloadAgainBtn").onclick=downloadWav;
$("makeQrBtn").onclick=()=>{let url=$("musicUrl").value.trim();if(/^https?:\/\//i.test(url)){try{url=new URL(url).href}catch{return toast("请检查链接")}}if(url.length>2000)return toast("请换用短链接");if(!/^https?:\/\/\S+/i.test(url)){toast("请粘贴有效的 http 或 https 音乐分享链接");return}if(typeof QRCode==="undefined"){$("qrStatus").textContent="二维码组件加载失败，请检查网络后刷新页面。";return}$("qrBox").innerHTML="";$("cardQr").innerHTML="";new QRCode($("qrBox"),{text:url,width:144,height:144,colorDark:"#20140e",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});new QRCode($("cardQr"),{text:url,width:888,height:888,colorDark:"#20140e",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});$("qrStatus").textContent="二维码已生成。请使用手机测试扫码是否能打开音乐，再打印纪念卡。";qrReady=true;toast("二维码已生成并放入纪念卡！")};
window.wujiezaiInstrumentTrigger = n=>{if(!run8)trigger(n)};
window.wujiezaiGetActiveInstrumentType = ()=>instruments[currentId()]?.type || "";
window.wujiezaiGetActiveInstrumentName = ()=>instruments[currentId()]?.name || "";
$("restartBtn").onclick=()=>{if(recording){recording=false;clearInterval(recordTimer)}selected=[];tracks={};activeIndex=0;masterBlob=null;masterBuffer=null;arrangement12=null;masterUrl=null;qrReady=false;$("instrumentGrid").querySelectorAll(".instrument").forEach(x=>x.classList.remove("selected"));$("selectedCount").textContent="已选 0 / 6";$("toPlayBtn").disabled=true;$("qrBox").innerHTML='<span style="font-size:12px;color:#6c5a49;text-align:center">粘贴音乐分享链接<br>生成二维码</span>';$("cardQr").innerHTML='<span style="font-size:10px;color:#777;text-align:center">二维码<br>待生成</span>';$("musicUrl").value="";$("mixStatus").textContent="等待生成。生成的伴奏为本地算法示范，并非真实云端 AI 模型输出。";$("previewBtn").disabled=true;$("downloadBtn").disabled=true;$("downloadAgainBtn").disabled=true;show("rules");host("欢迎回来！我们可以重新挑选乐器，组建另一支全新的敦煌乐团。")};

for(let i=0;i<64;i++){let el=document.createElement('i'),s=1+Math.random()*2;el.style.cssText='width:'+s+'px;height:'+s+'px;left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*14+'s';$('dust').append(el)}
setTimeout(()=>$('talk').style.animation='none',3100);const audio7=$('player'),title7=$('title7'),studio7=$('studio7'),seek7=$('seek7'),wave7=$('wave7')
let peaks7=[],frame7=0,last7=[],artReady7
function time7(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function name7(){return title7.value.trim()||'我的敦煌天乐团'}
function size7(){title7.style.width=Math.min(76,Math.max(5,Array.from(title7.value).length*1.15+1)*Math.min(innerHeight*.064,74)/innerWidth*100)+'vw';if(innerHeight<500)title7.style.width='70vw'}
title7.oninput=size7;title7.onblur=()=>{title7.value=name7();size7()};title7.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)title7.blur()}
$('edit7').onclick=()=>{title7.focus();title7.select()}
window.addEventListener('resize',size7)
<%dance.js%>
function refresh7(){
 const t=audio7.currentTime||0,ratio=t/masterDuration||0
 $('now7').textContent=time7(t);seek7.value=t
 let c=wave7.getContext('2d');c.clearRect(0,0,1400,120);c.lineWidth=7;c.lineCap='round'
 peaks7.forEach((v,i)=>{let x=7+i*14;c.strokeStyle=i/100<ratio?'#ffd376':'#ffeac498';c.beginPath();c.moveTo(x,60-v);c.lineTo(x,60+v);c.stroke()})
 c.fillStyle='#fff8df';c.fillRect(ratio*1396,0,4,120)
 selected.forEach((id,i)=>{
 let el=$('orchestra7').children[i];if(!el)return
 let ev=arrangement12.lanes[id],l=0,r=ev.length
 while(l<r){let m=(l+r)>>1;if(ev[m].t<=t)l=m+1;else r=m}
 dance11(el,i,ev,l,t)
 })
}
function tick7(){refresh7();if(!audio7.paused)frame7=requestAnimationFrame(tick7)}
audio7.onplay=()=>{for(const p of document.querySelectorAll(".performer"))p.getAnimations().forEach(a=>a.cancel());cancelAnimationFrame(frame7);$('listen7').textContent='Ⅱ';$('listen7').setAttribute('aria-label','暂停合奏');tick7()}
audio7.onpause=()=>{cancelAnimationFrame(frame7);$('listen7').textContent='▶';$('listen7').setAttribute('aria-label','播放合奏');refresh7()}
$('listen7').onclick=()=>{if(audio7.paused)audio7.play().catch(()=>toast('暂时无法播放，请下载 WAV 试听'));else {audio7.pause();refresh7()}}
$('loop7').onclick=()=>{$('loop7').setAttribute('aria-pressed',audio7.loop=!audio7.loop)}
seek7.oninput=()=>{audio7.currentTime=Number(seek7.value);refresh7()}
function resetQr7(){qrReady=false;$('cardQr').replaceChildren();$('qrStatus').textContent=''}
function finish7(){
 if(!title7.dataset.named)title7.value=({ethereal:'月下飞天',joy:'春风入关',solemn:'千佛回响',mystery:'沙海星河'})[$('mood').value]
 title7.dataset.named='yes';size7()
 $('meta7').textContent=$('mood').selectedOptions[0].text+'　/　'+$('bpm').value+' BPM'
 ensemble11()
 let a=masterBuffer.getChannelData(0);peaks7=[];last7=[]
 for(let i=0;i<100;i++){let p=0;for(let j=Math.floor(i*a.length/100);j<Math.floor((i+1)*a.length/100);j++)p=Math.max(p,Math.abs(a[j]));peaks7.push(3+Math.min(51,Math.sqrt(p)*69))}
 $('end7').textContent=time7(masterDuration);seek7.max=masterDuration;refresh7();resetQr7();$('musicUrl').value='';$('qr7').open=false
}
function release7(){audio7.pause();audio7.removeAttribute('src');audio7.load();if(masterUrl)URL.revokeObjectURL(masterUrl);masterUrl=null}
$('remix7').onclick=()=>{release7();show('mix')}
$('restartBtn').addEventListener('click',()=>{release7();delete title7.dataset.named;audio7.loop=false;$('loop7').setAttribute('aria-pressed','false')},true)
function asset7(el,pseudo){
 let img=new Image();img.src=getComputedStyle(el,pseudo).backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'');return img.decode().then(()=>img)
}
async function paint7(){
 artReady7=artReady7||Promise.all([asset7($('sky'),null),asset7(document.querySelector('#instrumentGrid .glyph'),'::before')])
 let [bg,sheet]=await artReady7
 let c=$('printCard').getContext('2d');c.drawImage(bg,0,0,1800,1050)
 let grad=c.createLinearGradient(0,0,0,1050)
 grad.addColorStop(0,'#031e2722');grad.addColorStop(.55,'#031d2b4d');grad.addColorStop(1,'#031c26ed');c.fillStyle=grad;c.fillRect(0,0,1800,1050)
 c.strokeStyle='#f4ca83';c.lineWidth=3;c.strokeRect(30,30,1740,990);c.lineWidth=1;c.strokeRect(40,40,1720,970)
 function words(txt,x,y,size,color='#ffe4a4',w=1450){
 c.save();c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px KaiTi,STKaiti,serif';c.shadowColor='#001518';c.shadowBlur=14;c.fillText(txt,x,y,w);c.restore()
 }
 words('✦   敦  煌  天  乐  团   ✦',900,122,36)
 words(name7(),900,265,112,'#ffe8b5',1000)
 words($('meta7').textContent+'　/　'+masterDuration.toFixed(1)+' 秒',900,338,32,'#fff2d4')
 let n=selected.length,space=Math.min(335,1430/n),size=space*.94
 selected.forEach((id,i)=>{
 let j=order.indexOf(id),x=900+(i-(n-1)/2)*space,y=548+(i%2?32:-19)
 c.save();c.shadowColor='#061722cc';c.shadowBlur=26;c.shadowOffsetY=10
 c.drawImage(sheet,j%3*512+4,Math.floor(j/3)*512,504,512,x-size/2,y-size/2,size,size);c.restore()
 })
 let cx=qrReady?765:900
 words(selected.map(id=>instruments[id].name).join('　·　'),cx,848,43,'#fff2d4',1250)
 c.fillStyle='#ffda94';peaks7.forEach((v,i)=>{let h=5+v*1.08;c.fillRect(cx-497+i*10,933-h/2,5,h)})
 if(qrReady){let code=$('cardQr').querySelector('canvas');c.imageSmoothingEnabled=false;c.fillStyle='#fff';c.fillRect(1452,706,298,298);c.drawImage(code,1474,728,254,254);c.imageSmoothingEnabled=true;words('扫码聆听',1601,1030,21)}
}
$('open7').onclick=async()=>{try{
  const link = scoreLink();
  const field = $('musicUrl');
  if (!field.value || field.value.includes('#v1-')) {
    resetQr7();
    field.value = link || '';
    if (link) $('makeQrBtn').click();
    if (!qrReady) {
      $('qr7').open = true;
      $('qrStatus').textContent = '这段演奏较长，请下载 WAV 并填写公开分享链接。';
    }
  }
  await paint7();studio7.showModal()}catch(err){console.error(err);artReady7=null;toast('纪念卡素材加载失败，请重试')}}
$('close7').onclick=()=>studio7.close()
$('musicUrl').oninput=()=>{resetQr7();paint7()}
$('makeQrBtn').addEventListener('click',()=>{if(qrReady)paint7()})
$('printBtn').onclick=()=>window.print()
$('png7').onclick=()=>{$('printCard').toBlob(b=>{if(!b)return toast('图片生成失败');let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name7()+'-敦煌天乐团.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})}


const info=$('hint5'),baseHint=info.textContent;
for(const item of document.querySelectorAll('.instrument')){
 const describe=()=>info.textContent=item.querySelector('b').textContent+' · '+item.querySelector('small').textContent
 item.onpointerenter=item.onfocus=describe
 item.onpointerleave=item.onblur=()=>info.textContent=baseHint
 item.onclick=()=>{describe();item.setAttribute('aria-pressed',String(!item.classList.contains('selected')))}
}
$('restartBtn').addEventListener('click',()=>{info.textContent=baseHint;document.querySelectorAll('.instrument').forEach(b=>b.setAttribute('aria-pressed','false'))})
const hello=$('line').textContent;
function enterGame(){window.speechSynthesis?.cancel();document.body.classList.add('playing');show('select');host('点一下就能试听。选 3 到 6 件乐器，组建你的天乐团！')}
$('skip').onclick=enterGame;
$('advance').onclick=()=>{if($('line').textContent!==hello)return enterGame();window.speechSynthesis?.cancel();$('line').textContent='先选 3 到 6 件乐器，逐件录下旋律。最后一起合奏，把音乐带回家！';$('advance').textContent='去选乐器　→';$('pet').click()}
$('voice').onclick=()=>speak($('line').textContent)
$('pet').onclick=()=>{window.wujiezaiMascotReact?.('wave');$('pet').animate([{rotate:'0deg'},{rotate:'-14deg',translate:'0 -10px'},{rotate:'10deg'},{rotate:'0deg'}],{duration:600});playTone('konghou',1,false)}
$('instrumentGrid').addEventListener('click',e=>{let b=e.target.closest('.instrument');if(b?.classList.contains('selected'))playTone(b.dataset.id,0,false)})
$('restartBtn').addEventListener('click',()=>{document.body.classList.remove('playing');$('advance').textContent='怎么玩　→';$('line').textContent=hello;$('nextTrackBtn').textContent='下一件乐器 →';$('player').removeAttribute('src');$('player').load();$('qrStatus').textContent=''})

$('edit10').onclick=()=>{
 silence6();set10('trackTitle10','编辑 · '+instruments[currentId()].name);$('editTrack10').showModal()
}
for(let [btn,id] of [['redo10','recordBtn'],['rhythm10','guide8'],['trash10','delete10'],['quitEdit10',null]]){
 $(btn).onclick=()=>{$('editTrack10').close();if(id)$(id).click()}
}
$('studio7').addEventListener('close',()=>{$('open7').focus()})
const chapters=['select','play','mix','finish']
const currentPage=()=>document.body.dataset.page
const set10=(id,txt)=>$(id).textContent=txt
function route10(id){
 const i=chapters.indexOf(id)
 if(id!=='play'){window.stopCamera10?.();$('play').querySelector('details').open=false}
 document.querySelectorAll('#path10 button').forEach((b,j)=>{
   b.disabled=j>=i
   b.classList.toggle('past',j<i)
   if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 })
 set10('back10','返回')
 $('back10').hidden=i===0
 $('reset10').hidden=id!=='finish'
 if(i>=0){
 let section=$(id)
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)section.animate([{opacity:.1,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'})
 section.tabIndex=-1;section.focus({preventScroll:true})
 }
}
function go10(to){
 const i=chapters.indexOf(currentPage())
 if(to>=i||to<0||$('composeBtn').disabled)return
 if(recording){toast('先保存或取消这次录制');return}
 if(run8)exit8()
 if(i===3)release7()
 if(to===1){activeIndex=Math.max(0,Math.min(activeIndex,selected.length-1));loadTrack()}
 if(to===0){set10('hint5','可以重新选择，已录的旋律会保留');set10('toPlayBtn','继续演奏　→')}
 show(chapters[to])
}
$('back10').onclick=()=>go10(chapters.indexOf(currentPage())-1)
document.querySelectorAll('#path10 button').forEach((b,j)=>b.onclick=()=>go10(j))
$('screen10').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('可按 F11 进入全屏')}}
document.addEventListener('fullscreenchange',()=>{$('screen10').title=document.fullscreenElement?'退出全屏':'进入全屏';$('screen10').setAttribute('aria-label',$('screen10').title)})
$('cancel10').onclick=()=>{
 if(!recording)return
 recording=false;clearInterval(recordTimer)
 tracks[currentId()]=backup6||{events:[],duration:0,done:false}
 backup6=null;loadTrack();toast('本次录制已取消')
}
$('reset10').onclick=()=>{audio7.pause();$('confirm10').showModal()}
$('keep10').onclick=()=>$('confirm10').close()
$('start10').onclick=()=>{
 $('confirm10').close();$('restartBtn').click()
 set10('toPlayBtn','开始演奏　→');$('bpm').value='96';$('mood').value='ethereal';$('feel').value='arrange';paintOptions10()
 $('play').querySelector('details').open=false;window.stopCamera10?.()
}
$('delete10').onclick=()=>{
 silence6();set10('deleteText10','删除「'+instruments[currentId()].name+'」的录音？')
 $('erase10').showModal()
}
$('keepTrack10').onclick=()=>$('erase10').close()
$('remove10').onclick=()=>{
 $('erase10').close();tracks[currentId()]={done:false,duration:0,events:[]};loadTrack()
}
function paintOptions10(){
 for(const id of ['mood','bpm','feel']){
 const group=$(id+'10')
 for(const b of group.children)b.setAttribute('aria-pressed',String(b.value===$(id).value))
 }
}
let audition10
function hint12(){
 $('mixStatus').textContent=$('feel').value==='free'?'保留每次按键的时间，速度只改变伴奏':'自动对齐节拍，让乐器轮流进入'
}
function stopDemo10(){
 if(audition10){audition10.stop();audition10=null}
 $('hear12').textContent='▷　试听合奏'
}
function preview10(){
 stopDemo10();hint12()
 if($('composeBtn').disabled)return
 const ctx=getCtx(),plan=plan12(),sample=render12(plan,32000,Math.min(12,plan.duration)),b=ctx.createBuffer(2,sample.length,32000)
 for(let i=0;i<2;i++)b.copyToChannel(sample.getChannelData(i),i)
 const src=ctx.createBufferSource()
 src.buffer=b;src.connect(ctx.destination);audition10=src
 $('hear12').textContent='Ⅱ　停止试听'
 src.onended=()=>{src.disconnect();if(audition10===src){audition10=null;$('hear12').textContent='▷　试听合奏'}}
 src.start()
}
$('hear12').onclick=()=>audition10?stopDemo10():preview10()
for(const id of ['mood','bpm','feel']){
 const group=$(id+'10')
 for(const op of $(id).options){
 let b=document.createElement('button');b.value=op.value;b.textContent=id!=='bpm'?op.text.split(' · ')[0]:op.text.split(' · ')[1];b.title=op.text
 if(id==='bpm'){let small=document.createElement('small');small.textContent=op.value+' BPM';b.append(small)}
 b.onclick=()=>{if($('composeBtn').disabled)return;$(id).value=op.value;paintOptions10();preview10()}
 group.append(b)
 }
}
paintOptions10()
$('composeBtn').addEventListener('click',stopDemo10,true)
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]')||currentPage()!=='play')return
 if(run8)exit8()
 else if($('play').querySelector('details').open)$('play').querySelector('details').open=false
 else silence6()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){window.stopCamera10?.();audio7.pause();silence6();stopDemo10();window.speechSynthesis?.cancel();if(recording)$('stopBtn').click()}
})


<%share.js%>
})();
