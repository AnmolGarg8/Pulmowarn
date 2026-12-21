'use strict';
function pitch(){
 let index=0,pos=0,running=false,last=performance.now(),timer;
 const cards=t([
 ['The question','Can we hear a change before CO₂ rises?','PulmoWarn pairs an acoustic bench test with a simulated CO₂ timeline.','lungs'],
 ['The setting','55.3 million','Estimated COPD cases in India in 2016. This is background for our research question. Source: The Lancet Global Health, 2018.','lungs'],
 ['The concept','A patch with two sensing channels','We propose listening for changes in sound and comparing them with carbon dioxide trends measured through the skin.','patch'],
 ['What works today','8 seconds','The ESP32 bench unit looks for eight seconds of qualifying sound. A match triggers an amber LED, an OLED message and two beeps in demo mode.','wave'],
 ['The simulation','Rajan falls asleep.','At 2:00 AM the example starts at 42 mmHg. At 2:11 AM the low-frequency share of the signal rises.','base'],
 ['Acoustic alert','2:14 AM','The scripted low-frequency pattern has persisted for three minutes. The first alert would be local to the wearer.','alert'],
 ['Dual alert','2:26 AM','In the rising CO₂ scenario the second alert now appears on the simulated caregiver screen. No message is sent.','dual'],
 ['The comparison','12 minutes','That is the gap between two scripted events. Actual lead time and accuracy have yet to be measured.','gap'],
 ['The limits','Sounds can be misleading.','Speech or background noise can match the pattern. We need labelled recordings, noise testing and clinical review before studying effectiveness.','wave'],
 ['Team Error Trackors · VIPS','Try the prototype.','Explore four simulated nights or inspect synthetic audio with the browser analyser. This research prototype is for demonstration only.','patch']
 ],[
 ['प्रश्न','क्या CO₂ बढ़ने से पहले आवाज़ बदलती है?','PulmoWarn ध्वनि परीक्षण और सिमुलेटेड CO₂ समयरेखा को एक साथ दिखाता है।','lungs'],
 ['संदर्भ','5.53 करोड़','वर्ष 2016 में भारत में COPD के अनुमानित मामले। स्रोत – द लैंसेट ग्लोबल हेल्थ, 2018।','lungs'],
 ['विचार','एक पैच, दो संकेत','वायुमार्ग की ध्वनि में बदलाव और त्वचा से मापे गए CO₂ के रुझान की तुलना का प्रस्ताव है।','patch'],
 ['वर्तमान प्रोटोटाइप','8 सेकंड','ESP32 पर आठ सेकंड की योग्य ध्वनि पर पीली LED, OLED संदेश और दो बीप आते हैं।','wave'],
 ['सिमुलेशन','राजन सो जाते हैं।','2:00 बजे मान 42 mmHg है। 2:11 पर कम आवृत्ति की ध्वनि बढ़ती है।','base'],
 ['ध्वनि अलर्ट','2:14 AM','तीन मिनट से ध्वनि बनी हुई है। पहला अलर्ट पैच पहनने वाले को मिलेगा।','alert'],
 ['दोहरा अलर्ट','2:26 AM','CO₂ बढ़ने पर दूसरा अलर्ट देखभालकर्ता की काल्पनिक स्क्रीन पर आता है। कोई संदेश नहीं भेजा जाता।','dual'],
 ['तुलना','12 मिनट','यह दो चुनी घटनाओं का अंतर है। वास्तविक समय और सटीकता का परीक्षण बाकी है।','gap'],
 ['सीमाएँ','शोर से भी अलर्ट आ सकता है।','प्रभाव की जाँच से पहले रिकॉर्डिंग, शोर परीक्षण और चिकित्सकीय समीक्षा की ज़रूरत है।','wave'],
 ['टीम Error Trackors · VIPS','प्रोटोटाइप आज़माएँ।','चार सिमुलेशन देखें या ब्राउज़र में ध्वनि का विश्लेषण करें। यह प्रोटोटाइप केवल प्रदर्शन के लिए है।','patch']
 ]);
 const key=e=>{
  if(e.key==='ArrowRight')go(index+1);if(e.key==='ArrowLeft')go(index-1);
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
 };
 popup(`<div class="deck"><div class="spread"><div class="brand"><img width="34" src="${asset('assets/logo.svg')}" alt="">PulmoWarn</div><div class="row"><span id="count" aria-live="polite"></span>${keyBtn('full','full',t('Fullscreen','पूर्ण स्क्रीन'))}</div></div>
 <div id="slide"></div><div><progress id="path" value="0" max="90"></progress>
 <div class="spread"><div class="row">${keyBtn('rewind','reset',t('Restart','फिर शुरू करें'))}<button id="auto" class="btn small"></button></div>
 <div class="row"><button class="btn small" id="prev">${t('Previous','पिछला')}</button><button class="btn small primary" id="next">${t('Next','अगला')}</button></div></div></div></div>`,'pitch',()=>{
  clearInterval(timer);removeEventListener('keydown',key);if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
 });
 function update(){
  $('auto').innerHTML=icon(running?'pause':'play',14)+(running?t('Pause','रोकें'):pos===0?t('90s tour','90 सेकंड'):pos>=90?t('Replay','फिर चलाएँ'):t('Resume','चलाएँ'));
  $('path').value=pos
 }
 function go(i,manual=true){
  i=clamp(i,0,9);index=i;if(manual)pos=i*9;
  const [tag,title,body,type]=cards[i];
  const right=['lungs','patch'].includes(type)?`<img class="art" src="${asset('assets/'+type+'.webp')}" alt="">`:type==='wave'?'<canvas id="pitchWave"></canvas>':`<div class="panel pad"><label>${icon('clock')}${t('Simulated timeline','काल्पनिक समयरेखा')}</label>${[0,11,14,26].map((m,k)=>`<div class="detail" style="opacity:${m>[11,14,26,26][i-4]?.35:1}"><b>${stamp(m)}</b><span style="color:${colorOf(k)}">${events()[k]}</span></div>`).join('')}</div>`;
  $('slide').innerHTML=`<div><div class="kicker">${tag}</div><h2 id="modalTitle">${title}</h2><p>${body}</p>${i===9?`<div class="actions">${link('simulation','play',t('Simulator','सिम्युलेटर'),'btn small primary')}${link('lab','mic',t('Live lab','लाइव लैब'),'btn small')}</div>`:''}</div><div>${right}</div>`;
  all('#slide a').forEach(a=>a.onclick=()=>{closePopup();if(a.hash===location.hash)render()});
  $('count').textContent=(i+1)+' / 10';$('prev').disabled=i===0;$('next').disabled=i===9;update()
 }
 function toggle(){if(pos>=90)go(0);running=!running;last=performance.now();update()}
 $('prev').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1);$('auto').onclick=toggle;$('rewind').onclick=()=>{running=false;go(0)};
 if(!document.documentElement.requestFullscreen||!document.fullscreenEnabled)$('full').hidden=true;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
 addEventListener('keydown',key);go(0);
 timer=setInterval(()=>{const now=performance.now();if(running&&!document.hidden){
  pos=Math.min(90,pos+(now-last)/1000);$('path').value=pos;const idx=Math.min(9,Math.floor(pos/9));if(idx!==index)go(idx,false);if(pos>=90){running=false;update()}
 }last=now;if($('pitchWave'))wave($('pitchWave'),motion?0:now/3400)},60)
}
