
(function(){
  const btn=document.getElementById('cameraBtn');
  const stopBtn=document.getElementById('cameraStopBtn');
  const video=document.getElementById('handVideo');
  const status=document.getElementById('cameraStatus');
  const panel=document.getElementById('cameraControl');
  if(!btn||!video)return;
  let stream=null, hands=null, raf=null, lastPinch=[false,false,false], lastWristY=null, lastHit=0, busy=false, stopped=false;
  const say=(s)=>{status.textContent=s};
  function loadScript(url){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(new Error('脚本加载失败'));document.head.appendChild(s);});}
  let generation=0;async function start(){const turn=++generation;
    if(!navigator.mediaDevices?.getUserMedia){say('当前浏览器不支持摄像头访问。请用最新版 Chrome / Edge，并通过 localhost 或 HTTPS 打开网页。');return;}
    btn.disabled=true;say('正在请求摄像头权限…');
    try{
      if(!window.Hands){
        await loadScript('./hands/hands.js');
      }
      if(turn!==generation)return;let pending=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
      if(turn!==generation){pending.getTracks().forEach(t=>t.stop());return}stream=pending;video.srcObject=stream;await video.play();if(turn!==generation)return;
      hands=new Hands({locateFile:(file)=>'./hands/'+file});
      hands.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:.62,minTrackingConfidence:.55});
      hands.onResults(onResults);
      panel.classList.add('live');stopBtn.disabled=false;btn.textContent='摄像头已开启';
      say('识别中：琵琶 / 箜篌 / 笛类用拇指捏合触发；腰鼓 / 方响用手掌快速下挥触发。请让双手保持在镜头范围内。');
      stopped=false;
      async function loop(){if(stopped)return;if(video.readyState>=2&&!busy){busy=true;try{await hands.send({image:video});}catch(e){}busy=false;}raf=requestAnimationFrame(loop);}
      loop();
    }catch(e){
      if(turn!==generation)return;stop();btn.disabled=false;btn.textContent='◎ 开启摄像头';
      say('未能连接摄像头。请检查网络和权限，或直接按 A、S、D 演奏。');
    }
  }
  function onResults(results){if(stopped||document.hidden||document.querySelector("dialog[open]"))return;
    const lm=results.multiHandLandmarks||[];
    if(!lm.length){lastPinch=[false,false,false];lastWristY=null;return;}
    const now=performance.now();
    const type=window.wujiezaiGetActiveInstrumentType?.()||'';
    // Use first detected hand. Distances are normalized by palm size to reduce camera-distance sensitivity.
    const p=lm[0], wrist=p[0], palm=p[9];
    const palmSize=Math.max(.001,Math.hypot(wrist.x-palm.x,wrist.y-palm.y));
    const pairs=[[4,8],[4,12],[4,16]];
    if(type==='击打'){
      const y=wrist.y;
      if(lastWristY!==null && y-lastWristY>.055 && now-lastHit>360){
        window.wujiezaiInstrumentTrigger?.(Math.floor(Math.random()*3));
        lastHit=now;
      }
      lastWristY=y;
    }else{
      pairs.forEach((pair,i)=>{
        const a=p[pair[0]],b=p[pair[1]];
        const d=Math.hypot(a.x-b.x,a.y-b.y)/palmSize;
        const pinched=d<.34;
        if(pinched&&!lastPinch[i]&&now-lastHit>180){
          window.wujiezaiInstrumentTrigger?.(i);
          lastHit=now;
        }
        lastPinch[i]=pinched;
      });
    }
  }
  function stop(){generation++;lastPinch=[false,false,false];lastWristY=null;
    stopped=true;if(raf)cancelAnimationFrame(raf);
    if(stream)stream.getTracks().forEach(t=>t.stop());
    stream=null;video.srcObject=null;panel.classList.remove('live');
    btn.disabled=false;btn.textContent='◎ 开启摄像头';stopBtn.disabled=true;
    say('摄像头已关闭。你仍可使用鼠标音垫或键盘 A / S / D 演奏。');
  }
  window.stopCamera10=stop;btn.addEventListener('click',start);stopBtn.addEventListener('click',stop);
  window.addEventListener('beforeunload',stop);
})();
