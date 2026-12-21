'use strict';
const caseNames=()=>t(['Stable sleep','Early clearance','Rising CO₂','Critical escalation'],['स्थिर नींद','शुरुआती सुधार','बढ़ता CO₂','गंभीर स्थिति']);
const events=()=>t(['Baseline','Sound change','Acoustic alert','Dual alert','Critical alert','Recovery','Stable','Unanswered alert'],['शुरुआत','ध्वनि बदली','ध्वनि अलर्ट','दोहरा अलर्ट','गंभीर अलर्ट','सुधार','स्थिर','अनुत्तरित अलर्ट']);
const eventInfo=()=>t(['Rajan is asleep. The simulation starts at a CO₂ baseline of 42 mmHg.','Low-frequency sound increases. The three-minute observation window begins.','The sound pattern has lasted three minutes. The patch would vibrate to alert Rajan.','Both signals are elevated. The caregiver would now receive a notification.','CO₂ is more than 30% above the scripted baseline. The simulated emergency timer starts.','The low-frequency signal falls. The sound alert clears in this scenario.','The signals are close to the starting levels. No active alert.','Five simulated minutes have passed without acknowledgement. The scenario ends with a mock escalation.'],['राजन सो रहे हैं। CO₂ का शुरुआती मान 42 mmHg है।','कम आवृत्ति की आवाज़ बढ़ी। तीन मिनट की निगरानी शुरू।','तीन मिनट से ध्वनि बनी है। पैच राजन को कंपन से जगाने का प्रयास करेगा।','दोनों संकेत बढ़े। देखभालकर्ता को संदेश मिल सकता है।','CO₂ शुरुआती मान से 30% से अधिक बढ़ा। आपात स्थिति का टाइमर शुरू।','कम आवृत्ति की ध्वनि घटी। अलर्ट हट गया।','संकेत प्रारंभिक मान के पास हैं। अलर्ट नहीं है।','पाँच मिनट में कोई उत्तर नहीं। यह केवल एक काल्पनिक आपात संदेश है।']);
const stamp=m=>(m>=60?'3':'2')+':'+String(Math.floor(m)%60).padStart(2,'0')+' AM';
const colorOf=e=>[2,3,4,7].includes(e)?({2:'#ffb533',3:'#ff8549',4:'#ff536d',7:'#ff536d'})[e]:'var(--green)';
function simulation(){
 let id=2, minute=0,playing=true,speed=1,prev=-1;
 main.innerHTML=`<div class="wrap page sim">
 <div class="spread topbar"><div><div class="kicker">${t('Synthetic data · No real alerts','काल्पनिक डेटा · वास्तविक अलर्ट नहीं')}</div><h2>${t('Overnight simulator','रात का सिमुलेशन')}</h2></div>
 <div class="row"><button class="btn small" id="anatomy">${icon('box')}${t('Airway model','वायुमार्ग मॉडल')}</button>${keyBtn('export','download',t('Download scenario CSV','CSV डाउनलोड करें'))}</div></div>
 <div class="choices" id="scenarios">${caseNames().map((n,i)=>`<button data-case="${i}"><i style="background:${colorOf([0,2,3,4][i])}"></i>${n}</button>`).join('')}</div>
 <div class="dash"><section class="panel pad">
 <div class="spread"><h3>${t('Signal timeline','संकेत समयरेखा')}</h3><span class="badge" id="time"></span></div>
 <div class="two graphStats"><div><label>${icon('wave')}${t('Acoustic energy','ध्वनि ऊर्जा')}</label><strong id="ratio"></strong> <small>%</small></div>
 <div><label>${icon('activity')}${t('CO₂ level','CO₂ स्तर')}</label><strong id="co"></strong> <small>mmHg</small></div></div>
 <canvas id="trend" aria-label="${t('Low-band energy and CO₂ over time','समय के साथ ध्वनि ऊर्जा और CO₂')}"></canvas>
 <div class="spread note"><span>2:00 AM</span><span id="end"></span></div>
 <input type="range" id="seek" aria-label="${t('Simulation time','सिमुलेशन का समय')}" min="0" step=".1" value="0">
 <div class="spread ctrl"><div class="row">${keyBtn('toggle','pause',t('Pause','रोकें'),'icon primary btn')}${keyBtn('reset','reset',t('Restart','फिर शुरू करें'))}</div>
 <div class="row speed">${[1,4,12].map(x=>`<button data-speed="${x}" aria-pressed="${x===1}">${x}×</button>`).join('')}</div></div>
 <p class="note" id="explain"></p></section>
 <section class="panel pad log"><label>${icon('layers')}${t("Rajan’s night · Event history","राजन की रात · घटनाएँ")}</label><div id="beats"></div>
 <div class="push"><label>${icon('bell')}${t('Caregiver preview','देखभालकर्ता को संदेश')}</label><p id="message"></p></div></section></div>
 <section class="panel pad" id="now"><div><h3 id="current" aria-live="polite"></h3><p id="story"></p></div><div id="lead"></div></section>
 <p class="note">${t('Scripted events with interpolated readings. Dashed curves show the rest of the scenario. At 1×, one second represents one minute. Energy is the 100–300 Hz share of 50–1,000 Hz sound power.','घटनाएँ पूर्वनिर्धारित हैं। बिंदीदार रेखाएँ आगे का क्रम दिखाती हैं। 1× पर एक सेकंड एक मिनट है। ऊर्जा 50–1,000 Hz में 100–300 Hz की हिस्सेदारी है।')}</p></div>`;
 const end=()=>cases[id].at(-1)[0];
 function chart(){
  const {ctx:c,w,h}=frame($('trend')),x=m=>32+m/end()*(w-70),y=(val,j)=>h-14-(h-28)*(j===0?val/100:(val-40)/25);
  const style=getComputedStyle(document.body),col=name=>style.getPropertyValue('--'+name).trim();
  c.fillStyle=col('dim');c.strokeStyle=col('border');c.font='12px Manrope, Arial';c.textBaseline='middle';
  for(let k=0;k<=5;k++){let v=y(k*20,0);c.textAlign='left';c.fillText(k*20,0,v);c.textAlign='right';c.fillText(40+k*5,w,v);c.beginPath();c.moveTo(x(0),v);c.lineTo(x(end()),v);c.stroke()}
  c.textAlign='left';
  const coord=(m,j)=>{const s=sample(id,m);return y(j?s.co:s.level,j)};
  ['green','blue'].forEach((key,j)=>{
   c.strokeStyle=c.fillStyle=col(key);c.lineWidth=2.5;
   for(let rest=0;rest<2;rest++){
    c.setLineDash(rest?[4,5]:[]);c.globalAlpha=rest?.55:1;c.beginPath();
    let a=rest?minute:0,b=rest?end():minute;
    for(let m=a;m<b;m+=.05)c.lineTo(x(m),coord(m,j));
    c.lineTo(x(b),coord(b,j));c.stroke()
   }
   c.globalAlpha=1;c.setLineDash([]);c.beginPath();c.arc(x(minute),coord(minute,j),5,0,Math.PI*2);c.fill()
  });
  c.strokeStyle=col('dim');c.lineWidth=1;c.beginPath();c.moveTo(x(minute),0);c.lineTo(x(minute),h);c.stroke()
 }
 function draw(){
  const s=sample(id,minute),e=s.event;
  $('co').textContent=s.co.toFixed(1);$('ratio').textContent=Math.round(s.level);$('time').textContent=stamp(minute);$('seek').value=minute;$('seek').setAttribute('aria-valuetext',stamp(minute));
  if(prev!==s.i){
   prev=s.i;all('#beats button').forEach((b,i)=>{b.classList.toggle('past',i<s.i);b.setAttribute('aria-pressed',i===s.i)});
   $('current').textContent=events()[e];$('story').textContent=eventInfo()[e];$('now').style.borderLeftColor=colorOf(e);
   $('message').textContent=({2:t('Local alert only. No caregiver message yet.','अभी केवल स्थानीय अलर्ट।'),3:t('Rajan · Both signals have risen. Caregiver alert simulated.','राजन · दोनों संकेत बढ़े हैं। काल्पनिक अलर्ट।'),4:t('Rajan · Critical alert. Waiting for a response.','राजन · गंभीर अलर्ट। उत्तर की प्रतीक्षा है।'),7:t('Mock emergency escalation. No call or SMS was sent.','काल्पनिक आपात अलर्ट। कोई कॉल या SMS नहीं भेजा गया।')})[e]||t('No active caregiver notifications.','कोई संदेश नहीं।');
   $('message').parentElement.style.borderColor=[3,4,7].includes(e)?colorOf(e):'';
  }
  chart()
 }
 function play(on){
  if(on&&minute>=end())minute=0;
  playing=on;$('toggle').innerHTML=icon(on?'pause':'play');$('toggle').ariaLabel=$('toggle').title=on?t('Pause','रोकें'):t('Play','चलाएँ');draw()
 }
 function select(index){
  id=index;minute=0;prev=-1;$('seek').max=end();$('end').textContent=stamp(end());
  all('[data-case]').forEach((b,i)=>b.setAttribute('aria-pressed',id===i));
  $('beats').innerHTML=cases[id].map(([m,,,e])=>`<button><i style="background:${colorOf(e)}"></i><small>${stamp(m)}</small>${events()[e]}</button>`).join('');
  all('#beats button').forEach((b,i)=>b.onclick=()=>{minute=cases[id][i][0];play(false)});
  $('lead').innerHTML=id>=2?`<strong>12 min</strong><br>${t('Simulated gap','काल्पनिक अंतर')}`:'';
  $('explain').textContent=id>=2?t('Acoustic alert at 2:14 AM · CO₂ alert at 2:26 AM','ध्वनि अलर्ट 2:14 AM · CO₂ अलर्ट 2:26 AM'):t('No CO₂ alert in this scenario.','इस स्थिति में CO₂ अलर्ट नहीं है।');play(true)
 }
 all('[data-case]').forEach((b,i)=>b.onclick=()=>select(i));$('toggle').onclick=()=>play(!playing);$('reset').onclick=()=>{minute=0;prev=-1;speed=1;all('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.speed==='1'));play(false)};
 $('seek').oninput=e=>{minute=+e.target.value;play(false)};
 all('[data-speed]').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;all('[data-speed]').forEach(c=>c.setAttribute('aria-pressed',c===b))});
 $('anatomy').onclick=()=>{play(false);model(false,[2,3,4,7].includes(sample(id,minute).event))};
 $('export').onclick=()=>download('PulmoWarn-synthetic-'+(id+1),[['synthetic_time','band_percent','co2_mmHg','event'],...cases[id].map(([m,a,c,e])=>[stamp(m),a,c,events()[e]])]);
 select(id);
 const lastTime={v:performance.now()};
 const timer=setInterval(()=>{let n=performance.now(),dt=(n-lastTime.v)/1000;lastTime.v=n;if(!playing||modal.open||document.hidden)return;
 minute=Math.min(end(),minute+Math.min(dt,.25)*speed);
 if(minute>=end())play(false);else draw()},65);
 const onKey=e=>{if(modal.open||e.target.matches('input,button,a'))return;if(e.code==='Space'){e.preventDefault();play(!playing)}};
 addEventListener('keydown',onKey);const obs=new ResizeObserver(chart);obs.observe($('trend'));$('theme').addEventListener('click',chart);
 dispose=()=>{clearInterval(timer);obs.disconnect();removeEventListener('keydown',onKey)}
}
