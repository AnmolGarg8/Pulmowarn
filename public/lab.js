'use strict';
function lab(){
 let src=0,session=null,rows=[],total=0,trace=[],bars=[],elapsed=0,mode='idle';
 const sources=t(['Microphone','Sample audio','ESP32 via USB'],['माइक्रोफ़ोन','नमूना ध्वनि','ESP32 USB']);
 const sampleName=t(['Baseline breath','Low-frequency pattern','Speech artefact'],['सामान्य श्वास','कम आवृत्ति पैटर्न','बोलने की ध्वनि']);
 const wavs=['normal_breath','rhonchi','speech_artefact'];
 main.innerHTML=`<div class="wrap page lab"><div class="kicker">${t('Acoustic bench test','ध्वनि परीक्षण')}</div>
 <h2>${t('Live lab','लाइव लैब')}</h2><p class="lead">${t('Inspect a sound pattern with your mic, a synthetic clip or the V4.1 board. No CO₂ sensor is connected.','माइक, काल्पनिक क्लिप या V4.1 बोर्ड से ध्वनि जाँचें। कोई CO₂ सेंसर नहीं जुड़ा है।')}</p>
 <div class="choices">${sources.map((n,i)=>`<button data-lab="${i}">${icon(['mic','sound','chip'][i])}${n}</button>`).join('')}</div>
 <div class="dash"><section class="panel pad"><div class="spread"><h3 id="plotTitle"></h3><span class="badge" id="live"></span></div>
 <canvas id="scope"></canvas><div class="spread note" id="axes"></div>
 <div class="graphStats two"><div><label id="l1"></label><strong id="v1">—</strong></div><div><label id="l2"></label><strong id="v2">—</strong></div></div>
 <div class="spread"><label id="progressLabel"></label><b id="progressTime">0 s</b></div><progress max="8" value="0" id="progress"></progress>
 <div class="spread"><div id="detect" aria-live="polite"></div><button class="btn small" id="csv" disabled>${icon('download')}${t('Export CSV','CSV लें')}</button></div>
 </section><section class="panel pad controls"><h3 id="deviceTitle"></h3><div id="options"></div><p id="guide"></p>
 <button class="btn primary" id="start"></button><div id="info" role="status"></div>
 <button class="btn quiet" id="fallback">${t('Use sample audio','नमूना चलाएँ')}</button></section></div>
 <p class="note">${icon('lock',16)} ${t('Audio stays in this tab. No recording or uploads. CSV files contain numeric features and states. Switching sources clears the session.','ध्वनि इस टैब में रहती है। न रिकॉर्डिंग, न अपलोड। CSV में आँकड़े हैं। स्रोत बदलने पर डेटा हटेगा।')}</p>
 <details class="panel pad"><summary>${t('How are these readings calculated?','मान कैसे निकलते हैं?')}</summary>
 <p>${t('The browser uses a 4,096-point FFT. A share of at least 35% in the 100–300 Hz band relative to 50–1,000 Hz, above a quiet-room gate for eight seconds, highlights an example pattern. The browser test is separate from the board algorithm. Speech and humming may also match.','ब्राउज़र 4,096-बिंदु FFT से 50–1,000 Hz में 100–300 Hz की ऊर्जा मापता है। शोर सीमा के ऊपर 35% या अधिक हिस्सा आठ सेकंड रहने पर पैटर्न दिखता है। आवाज़ भी ऐसा कर सकती है।')}</p>
 <p>${t('V4.1 reports the ratio of mean power in 100–300 Hz to 400–1,000 Hz. It also checks clipping, RMS, spectral flatness and centroid. The USB view reads its reported hold and LED state without sending commands. Neither test identifies sputum or disease.','V4.1 में 100–300 Hz और 400–1,000 Hz की औसत शक्ति का अनुपात आता है। USB दृश्य बोर्ड से डेटा पढ़ता है, कोई कमांड नहीं भेजता। दोनों परीक्षण बलगम या रोग की पुष्टि नहीं करते।')}</p></details></div>`;
 let clip=1;
 function status(s){$('info').textContent=s}
 function ui(){
  const on=!!session;
  $('start').innerHTML=icon(on?'stop':['mic','play','chip'][src])+(on?(src===2?t('Disconnect','डिस्कनेक्ट'):t('Stop','रोकें')):[t('Start microphone','माइक चालू करें'),t('Play sample','नमूना चलाएँ'),t('Connect ESP32','ESP32 जोड़ें')][src]);
  $('live').textContent=mode==='active'?[t('Live mic','लाइव माइक'),t('Synthetic','काल्पनिक'),t('USB data','USB डेटा')][src]:on?t('Waiting','प्रतीक्षा'):rows.length?t('Stopped','रुका'):t('Standby','तैयार');
  $('csv').disabled=!rows.length;all('[data-clip]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.clip===clip))
 }
 function graph(){
  const {ctx:c,w,h}=frame($('scope'));let col=getComputedStyle(document.body);
  c.lineWidth=1;c.strokeStyle=col.getPropertyValue('--border');
  for(let i=0;i<=10;i++){c.beginPath();c.moveTo(w*i/10,0);c.lineTo(w*i/10,h);c.stroke()}
  for(let i=0;i<=4;i++){c.beginPath();c.moveTo(0,h*i/4);c.lineTo(w,h*i/4);c.stroke()}
  const green=col.getPropertyValue('--green').trim();
  if(src!==2){
    c.fillStyle=green+'15';c.fillRect(w*.1,0,w*.2,h);c.fillStyle=green;c.font='12px Manrope';c.fillText('100–300 Hz',w*.1+4,19);
    bars.forEach((b,i)=>{c.fillStyle=i/bars.length>=.1&&i/bars.length<=.3?green:col.getPropertyValue('--blue');c.fillRect(i*w/bars.length,h-b*h,w/bars.length*.7,b*h)})}
  else{c.beginPath();c.lineWidth=2;c.strokeStyle=green;trace.forEach((r,i)=>c.lineTo(w*(1-(trace.length-1-i)/160),h*(1-clamp(r*8,0,1))));c.stroke()}
 }
 function reset(){
  total=0;rows=[];elapsed=0;trace=[];bars=[];mode='idle';$('progress').value=0;$('progressTime').textContent='0 / 8 s';
  $('detect').textContent=t('No data yet','डेटा नहीं');$('v1').textContent=$('v2').textContent='—';$('v1').style.opacity=$('v2').style.opacity='';status('');graph();ui()
 }
 async function halt(s=session){
  if(!s)return;
  if(s===session){session=null;mode='idle';ui();$('detect').textContent=t('Session stopped','सत्र रुका')}
  clearInterval(s.timer);s.stream?.getTracks().forEach(track=>track.stop());if(s.audio){s.audio.pause();s.audio.removeAttribute('src');s.audio.load()}s.ctx?.close().catch(()=>{});
  try{await s.reader?.cancel()}catch{}
  try{s.reader?.releaseLock()}catch{}
  try{await s.port?.close()}catch{}
 }
 function select(idx){
  halt();src=idx;all('[data-lab]').forEach((b,i)=>b.setAttribute('aria-pressed',i===src));$('deviceTitle').textContent=sources[src];
  $('plotTitle').textContent=src===2?t('Signal level · RMS','ध्वनि स्तर · RMS'):t('Frequency spectrum','आवृत्ति स्पेक्ट्रम');
  $('axes').innerHTML=src===2?'<span>−160 frames</span><span>RMS · 0–0.125</span>':'<span>0 Hz</span><span>500 Hz</span><span>1 kHz</span>';
  $('l1').textContent=src===2?t('Band ratio','बैंड अनुपात'):t('Low-band energy','कम आवृत्ति ऊर्जा');
  $('l2').textContent=src===2?t('Spectral centroid','स्पेक्ट्रल केंद्र'):t('Peak frequency','मुख्य आवृत्ति');
  $('progressLabel').textContent=src===2?t('Board hold','बोर्ड टाइमर'):t('Pattern duration','पैटर्न का समय');
  $('options').innerHTML=src===1?sampleName.map((n,i)=>`<button data-clip="${i}">${icon('wave')} ${n}</button>`).join(''):'';
  $('guide').textContent=[t('Allow mic access and stay quiet for 3 seconds to measure room noise. Then hum a steady low note. Watch the highlighted frequency band.','माइक चालू कर 3 सेकंड शांत रहें। फिर धीमे सुर में गुनगुनाएँ। रंगीन बैंड देखें।'),t('These synthetic clips from the original project loop until stopped. Start at low volume. The detector analyses the audio directly.','मूल परियोजना की काल्पनिक क्लिप दोहराई जाती हैं। आवाज़ कम रखें। विश्लेषण सीधे क्लिप पर होता है।'),t('Use desktop Chrome or Edge. Connect the V4.1 board by USB, close Arduino Serial Monitor and select the port. Allow 10 seconds of quiet if the board restarts. Reads 115200 baud.','डेस्कटॉप Chrome या Edge में V4.1 को USB से जोड़ें। Arduino Serial Monitor बंद कर पोर्ट चुनें। रीस्टार्ट होने पर 10 सेकंड शांत रहें। 115200 बॉड।')][src];
  $('fallback').hidden=src===1;
  all('[data-clip]').forEach((b,i)=>b.onclick=()=>{const on=!!session;halt();clip=i;reset();if(on)start()});reset()
 }
 function record(r){rows.push(r);if(rows.length>18000)rows.splice(0,500);if(mode!=='active'){mode='active';ui()}}
 function values(a,hz,hold,label){
  $('v1').style.opacity=$('v2').style.opacity='';$('v1').textContent=a;$('v2').textContent=hz+' Hz';$('progress').value=hold;$('progressTime').textContent=(Math.floor(hold*10)/10).toFixed(1)+' / 8 s';
  if($('detect').textContent!==label)$('detect').textContent=label;$('detect').style.color=hold>=8?'#f9aa37':'var(--green)';graph()
 }
 async function audio(s){
  const ctx=s.ctx=new AudioContext();await ctx.resume();if(session!==s)return;
  const an=ctx.createAnalyser();an.fftSize=4096;an.smoothingTimeConstant=.28;
  if(!src){
   const stream=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}});
   if(session!==s){stream.getTracks().forEach(tr=>tr.stop());return}
   s.stream=stream;ctx.createMediaStreamSource(stream).connect(an);stream.getAudioTracks()[0].onended=()=>{if(s===session){halt();status(t('Mic disconnected.','माइक डिस्कनेक्ट।'))}}
  }else{
   const a=s.audio=new Audio(asset('assets/synthetic_'+wavs[clip]+'.wav'));a.loop=true;
   const gain=ctx.createGain();gain.gain.value=.25;ctx.createMediaElementSource(a).connect(an);an.connect(gain);gain.connect(ctx.destination);await a.play()
  }
  if(session!==s)return;
  const binHz=ctx.sampleRate/an.fftSize, power=new Float32Array(an.frequencyBinCount),data=new Float32Array(an.fftSize);
  let prev=performance.now(),birth=prev,floor=.0004,room=[];
  s.timer=setInterval(()=>{
   const now=performance.now(),dt=(now-prev)/1000;prev=now;elapsed=(now-birth)/1000;
   an.getFloatFrequencyData(power);an.getFloatTimeDomainData(data);
   const rms=Math.sqrt(data.reduce((a,b)=>a+b*b,0)/data.length),metric=energy(power,binHz);
   bars=Array.from(power.slice(0,Math.ceil(1000/binHz)),v=>clamp((v+100)/100,0,1));
   if(!src&&elapsed<3){room.push(rms);status(t('Measuring room noise…','शोर मापा जा रहा है…'));$('detect').textContent=t('Calibrating room noise…','शोर जाँच जारी…');graph();return}
   if(room.length){floor=Math.max(.0004,1.8*room.sort((a,b)=>a-b)[Math.floor(room.length*.85)]);room=[];status(t('Room check complete. Hum a steady low note.','जाँच पूरी। धीमे सुर में गुनगुनाएँ।'))}
   const hit=rms>floor&&metric.ratio>=.35;
   total=hit&&dt<.4?Math.min(8,total+dt):0;
   record([Math.round(elapsed*1000),rms.toFixed(6),metric.ratio.toFixed(4),metric.hz,total.toFixed(2),total>=8?'match':'monitor']);
   values((metric.ratio*100).toFixed(1)+'%',metric.hz,total,total>=8?t('Pattern matched','पैटर्न मिला'):hit?t('Timing pattern','समय मापन'):t('Listening','सुन रहा है'))
  },80)
 }
 async function serial(s){
  if(!navigator.serial)throw Object.assign(new Error('Web Serial unavailable'),{name:'NotSupportedError'});
  const port=await navigator.serial.requestPort();if(session!==s)return;s.port=port;await port.open({baudRate:115200});
  if(session!==s){await port.close();return}
  s.opened=true;
  const reader=s.reader=port.readable.getReader(),dec=new TextDecoder();let buffer='',last=Date.now();
  status(t('Port open. Waiting for V4.1 data…','V4.1 डेटा की प्रतीक्षा…'));
  s.timer=setInterval(()=>{if(Date.now()-last>3500&&mode==='active'){mode='waiting';ui();$('v1').style.opacity=$('v2').style.opacity='.45';$('detect').textContent=t('Signal interrupted (stale)','संकेत रुका (पुराना डेटा)');status(t('No new frames. Check USB and the mic.','USB और माइक जाँचें।'))}},750);
  while(session===s){
   const {value,done}=await reader.read();if(s!==session)return;if(done)break;buffer+=dec.decode(value,{stream:true});
   let lines=buffer.split(/\r?\n/);buffer=lines.pop().slice(-1024);
   for(const line of lines){
    if(line.startsWith('# ERROR')||line.startsWith('# WARNING'))status(line.slice(2));
    if(line.startsWith('# Keep room'))status(t('Board calibration · Keep quiet for 10 seconds.','बोर्ड जाँच · 10 सेकंड शांत रहें।'));
    const d=parseSerial(line);if(!d)continue;
    if(mode!=='active')status(t('Receiving V4.1 frames. Read-only connection.','V4.1 डेटा आ रहा है। केवल रीड मोड।'));
    last=Date.now();trace.push(d.rms);if(trace.length>160)trace.shift();
    record([d.ms,d.rms,d.ratio,d.hz,d.hold,d.state,d.mode]);
    values(d.ratio.toFixed(2)+'×',Math.round(d.hz),d.hold,(d.mode==='log'?'LOG · ':'')+d.state+(d.match?' · '+t('Match','मिलान'):''))
   }
  }
  if(session===s){halt();status(t('Port closed.','पोर्ट बंद।'))}
 }
 async function start(){
  if(session){halt();status('');return}
  reset();const s=session={};ui();
  try{if(src===2)await serial(s);else await audio(s)}catch(e){
   if(session!==s)return;halt(s);
   const msg=src===2?(e?.name==='NotSupportedError'?t('Web Serial is unavailable in this browser. Use desktop Chrome/Edge or try Sample audio.','इस ब्राउज़र में Web Serial उपलब्ध नहीं है। Chrome/Edge या नमूना ध्वनि चुनें।'):s.opened?t('USB disconnected. Reconnect the cable and click Connect ESP32.','USB डिस्कनेक्ट हो गया। केबल फिर से जोड़ें।'):t('No serial connection. Check browser support, port permission and that Serial Monitor is closed.','पोर्ट नहीं जुड़ा। अनुमति जाँचें और Serial Monitor बंद करें।')):src===0?(e?.name==='NotAllowedError'||e?.name==='PermissionDeniedError'?t('Microphone permission denied. Allow mic access in browser settings or use Sample audio.','माइक की अनुमति नहीं मिली। अनुमति दें या नमूना ध्वनि चुनें।'):t('Microphone unavailable. Allow access or select Sample audio.','माइक उपलब्ध नहीं। अनुमति दें या नमूना चुनें।')):t('Audio unavailable. Reopen the demo in a browser tab and try again.','क्लिप उपलब्ध नहीं। ब्राउज़र में दुबारा खोलें।');
   status(msg)
  }
 }
 $('start').onclick=start;$('fallback').onclick=()=>select(1);
 $('csv').onclick=()=>download('PulmoWarn-'+['mic','synthetic-'+wavs[clip],'esp32'][src],[src===2?['board_ms','rms','low_high_ratio','centroid_hz','hold_s','state','mode']:['elapsed_ms','rms','energy_share','peak_hz','hold_s','state'],...rows]);
 all('[data-lab]').forEach((b,i)=>b.onclick=()=>select(i));
 const obs=new ResizeObserver(graph);obs.observe($('scope'));select(0);$('theme').addEventListener('click',graph);
 const stop=()=>{halt();status('')};addEventListener('pagehide',stop);$('present').onclick=()=>{stop();pitch()};
 dispose=()=>{halt();obs.disconnect();removeEventListener('pagehide',stop)}
}
