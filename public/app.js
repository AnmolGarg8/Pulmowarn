'use strict';
const $=id=>document.getElementById(id), one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const main=$('main'), modal=$('overlay'), repo='https://github.com/AnmolGarg8/Pulmowarn';
const icons={
 play:'M6 4v16l14-8z',pause:'M6 4h4v16H6z M14 4h4v16h-4z',stop:'M5 5h14v14H5z',
 monitor:'M3 4h18v12H3z M8 21l4-5 4 5M8 8h8M8 11h5', mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
 box:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5M12 12v10',menu:'M3 6h18M3 12h18M3 18h18',
 wave:'M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4',
 activity:'M2 12h5l3-9 4 18 3-9h5',shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
 close:'M5 5l14 14M5 19 19 5',reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',sun:'M12 2v2M12 20v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0',
 moon:'M21 13a9 9 0 1 1-10-11 8 8 0 0 0 10 11z',download:'M4 16v5h16v-5M12 3v12M7 10l5 5 5-5',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0M12 2v1',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6', clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 plus:'M12 5v14M5 12h14',lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3M12 14v3',book:'M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15'
};
const icon=(k,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','pause','stop'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;
let hi=false,light=false,route,dispose=()=>{},disposeModal=()=>{},motion=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{hi=localStorage.lang==='hi';light=localStorage.theme==='light'}catch{}
const t=(a,b)=>hi?b:a;
const link=(hash,ico,label,cls='btn')=>`<a class="${cls}" href="#${hash}">${ico?icon(ico):''}${label}</a>`;
const keyBtn=(id,ico,label,cls='icon')=>`<button id="${id}" title="${label}" aria-label="${label}" class="${cls}">${icon(ico)}</button>`;
const brand=()=>`<a href="#home" class="brand"><img src="${asset('assets/logo.svg')}" alt="" width="40" height="40">PulmoWarn</a>`;
const warning=()=>t('Research prototype only. Do not use for diagnosis or patient care.','केवल शोध का प्रोटोटाइप। निदान या मरीज़ की देखभाल के लिए इसका उपयोग न करें।');
function palette(){
 document.documentElement.classList.toggle('light',light);
 $('theme').innerHTML=icon(light?'moon':'sun',20);
 $('theme').title=$('theme').ariaLabel=t('Toggle color theme','रंग बदलें');
}
function header(){
 const tabs={home:t('Overview','परिचय'),simulation:t('Simulator','सिम्युलेटर'),lab:t('Live lab','लाइव लैब'),research:t('Research','शोध')};
 one('header').innerHTML=`<div class="wrap navbar">${brand()}<nav id="navigation">${Object.entries(tabs).map(([key,label])=>`<a href="#${key}" ${key===route?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
 <div class="tools"><button id="lang" aria-label="${t('हिंदी में देखें','View in English')}">${icon('globe',17)} ${t('EN','हिं')}</button>
 ${keyBtn('theme','sun','Theme')}<button class="btn small" id="present" aria-label="${t('Pitch mode','प्रस्तुति')}">${icon('monitor',18)}<span>${t('Pitch mode','प्रस्तुति')}</span></button>
 ${keyBtn('menu','menu',t('Menu','मेनू'))}</div></div>`;
 $('menu').onclick=()=>{$('menu').setAttribute('aria-expanded',$('navigation').classList.toggle('open'))};
 $('lang').onclick=()=>{hi=!hi;try{localStorage.lang=hi?'hi':'en'}catch{}render()};
 $('theme').onclick=()=>{light=!light;try{localStorage.theme=light?'light':'dark'}catch{}palette()};
 palette();$('present').onclick=()=>pitch();
 one('footer').innerHTML=`<div class="wrap foot"><div><b>PulmoWarn 1.0</b> · Team Error Trackors · VIPS, New Delhi<br>${warning()}</div><div class="row" id="downloads"><a href="PulmoWarn-Offline.html" download="PulmoWarn-Offline.html">${icon('download',16)} ${t('Offline demo','ऑफ़लाइन डेमो')}</a><a href="PulmoWarn-Source.zip" download="PulmoWarn-Source.zip">${t('Standalone source ZIP','सोर्स ZIP')}</a><a target="_blank" rel="noopener" href="${repo}">GitHub</a><a href="${asset('LICENSE.txt')}" target="_blank">MIT</a><a href="mailto:anmol.garg@vips.edu">${t('Contact','संपर्क')}</a></div></div>`;
}
function popup(html,cls='',cleanup=()=>{}){
 if(modal.open)closePopup();
 modal.className=cls;modal.innerHTML=keyBtn('close','close',t('Close','बंद करें'))+html;
 disposeModal=cleanup;$('close').onclick=closePopup;modal.showModal();
}
function closePopup(){disposeModal();disposeModal=()=>{};modal.close();modal.innerHTML=''}
modal.oncancel=e=>{e.preventDefault();closePopup()};
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePopup()}});
function download(name,rows){
 const cell=v=>{const s=String(v??'');return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s};
 const blob=new Blob([rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.download=name+'.csv';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function frame(canvas){
 const d=Math.min(devicePixelRatio,2),w=canvas.clientWidth,h=canvas.clientHeight;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const ctx=canvas.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);return {ctx,w,h}
}
function wave(canvas,time,co=false,strength=1){
 const {ctx:c,w,h}=frame(canvas);if(!w)return;
 const color=co?(light?'#2761c1':'#70a8ff'):(light?'#008673':'#46e9c5');
 c.strokeStyle=color;c.lineWidth=co?2:1.35;c.beginPath();
 for(let x=0;x<w;x+=.8){
  const z=x/w*4.1-time;
  const noise=(Math.sin(z*90)+.7*Math.sin(z*156)+.35*Math.sin(z*42)+.5*Math.sin(z*220))/2.2;
  let amp=co?(.63*Math.sin(z*5.5)+.21*Math.sin(z*11.0-.8)+.05*Math.cos(z*19))*.38:noise*(.10+.9*Math.pow(.5+.5*Math.sin(z*6.28),3))*.48*strength;
  const y=h*.51-amp*h;c.lineTo(x,y)
 }c.stroke();c.lineTo(w,h);c.lineTo(0,h);const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,color+'44');grad.addColorStop(1,color+'00');c.fillStyle=grad;if(co)c.fill();
}
function asset(path){return window.offlineAssets?.[path]||path}
function home(){
 main.innerHTML=`<section class="landing"><div class="wrap">
 <div class="hero"><div class="intro"><div class="kicker">${t('Respiratory monitoring','श्वसन मॉनिटरिंग')}</div>
 <h1>${t('Hear the change.','बदलाव सुनें।')}<br><em>${t('See it sooner.','पहले पहचानें।')}</em></h1>
 <p>${t('PulmoWarn explores how airway sounds could reveal changes in breathing before CO₂ levels rise.','PulmoWarn का उद्देश्य समझना है कि क्या CO₂ बढ़ने से पहले वायुमार्ग की ध्वनि से साँस में बदलाव पता चल सकता है।')}</p>
 <div class="actions">${link('simulation','play',t('Run simulation','सिमुलेशन चलाएँ'),'btn primary')}${link('lab','mic',t('Try live mic','माइक आज़माएँ'))}</div>
 </div>
 <div class="visual"><img class="lungs" src="${asset('assets/lungs.webp')}" alt="${t('Illustration of the lungs and branching airways','फेफड़ों और वायुमार्ग का चित्र')}" fetchpriority="high">
 <button class="modelLink" id="model">${icon('box',17)}${t('Explore in 3D','3D में देखें')}</button>
 </div></div>
 <section class="telemetry panel" aria-label="${t('Simulated telemetry','सिम्युलेटेड डेटा')}">
 <div class="stripTitle"><span class="dot"></span><span>${t('Signal preview','संकेत पूर्वावलोकन')}</span><span class="badge">${t('Simulated','सिम्युलेटेड')}</span>${keyBtn('pauseHome',motion?'play':'pause',t('Toggle animation','एनीमेशन रोकें या चलाएँ'))}</div>
 <div class="stats"><div class="metric"><div><label>${icon('wave')}${t('Acoustic energy','ध्वनि ऊर्जा')}</label><strong id="acVal">12</strong> <small>%</small></div><canvas id="acWave"></canvas></div>
 <div class="metric"><div><label>${icon('activity')}${t('CO₂ level','CO₂ स्तर')}</label><strong id="coVal">42.0</strong> <small>mmHg</small></div><canvas id="coWave"></canvas></div>
 <div class="metric"><div><label>${icon('bell')}${t('Alert status','अलर्ट स्थिति')}</label><strong class="mint">${t('Stable','स्थिर')}</strong></div><span class="statusIcon">${icon('shield',32)}</span></div></div></section></div></section>
 <section class="wrap feature"><div class="device"><img src="${asset('assets/patch.webp')}" alt="${t('Design concept of a wearable acoustic patch','पैच का प्रस्तावित डिज़ाइन')}"><small>${t('Wearable concept · Design illustration','प्रस्तावित पैच का चित्र')}</small></div>
 <div><div class="kicker">${t('Inside PulmoWarn','PulmoWarn की तकनीक')}</div><h2>${t('Two signals, one timeline.','दो संकेत, एक समयरेखा।')}</h2>
 <p>${t('The ESP32 bench prototype listens for a sustained sound pattern. The proposed patch would combine that signal with a second sensor to track CO₂ through the skin.','ESP32 प्रोटोटाइप लगातार आने वाले ध्वनि पैटर्न को पहचानता है। प्रस्तावित पैच में त्वचा से CO₂ मापने का सेंसर भी होगा।')}</p>
 <div class="detail"><b>${t('Acoustic channel','ध्वनि चैनल')}</b><span>${t('Bench prototype','बेंच प्रोटोटाइप')}</span></div><div class="detail"><b>${t('Transcutaneous CO₂','त्वचा से CO₂ मापन')}</b><span>${t('Simulation only','केवल सिमुलेशन')}</span></div>
 <div class="actions"><button class="btn" id="patch">${icon('layers')}${t('Explore patch','पैच देखें')}</button>${link('research','book',t('Research','शोध'),'btn quiet')}</div>
 </div></section>`;
 $('model').onclick=()=>model(false);$('patch').onclick=()=>model(true);
 let active=!motion,time=0;
 $('pauseHome').setAttribute('aria-pressed',!active);
 $('pauseHome').onclick=()=>{active=!active;$('pauseHome').innerHTML=icon(active?'pause':'play');$('pauseHome').ariaLabel=$('pauseHome').title=active?t('Pause animation','एनीमेशन रोकें'):t('Play animation','एनीमेशन चलाएँ');$('pauseHome').setAttribute('aria-pressed',!active)};
 function draw(){wave($('acWave'),time);wave($('coWave'),time*.4,true);$('acVal').textContent=12+Math.round(Math.sin(time*2));$('coVal').textContent=(42+.2*Math.sin(time)).toFixed(1)}
 draw();document.fonts.ready.then(()=>{if(route==='home')draw()});
 const timer=setInterval(()=>{if(active&&scrollY<innerHeight&&!document.hidden&&!modal.open){time+=.012;draw()}},50);window.addEventListener('resize',draw);dispose=()=>{clearInterval(timer);window.removeEventListener('resize',draw)}
}
function research(){
 main.innerHTML=`<div class="wrap page"><div class="kicker">${t('Research & evidence','शोध एवं प्रमाण')}</div>
 <h2>${t('What we can show today','आज का प्रोटोटाइप')}</h2>
 <p class="lead">${warning()}</p>
 <div class="two"><section class="panel pad"><h3>${t('Bench prototype','बेंच प्रोटोटाइप')}</h3><p>${t('An ESP32 and INMP441 microphone measure audio features. The V4.1 sketch checks signal level, frequency distribution and clipping. Eight seconds of qualifying audio can trigger an amber LED, OLED message and two beeps.','ESP32 और INMP441 माइक ध्वनि के गुण मापते हैं। V4.1 स्केच में आठ सेकंड का पैटर्न मिलने पर पीली बत्ती, OLED संदेश और दो बीप आ सकते हैं।')}</p>
 <p>${t('A matched sound does not confirm mucus, airway obstruction or illness. Voices and room noise can also trigger the detector.','ध्वनि मिलने से बलगम या बीमारी की पुष्टि नहीं होती। आवाज़ या शोर भी अलर्ट दे सकते हैं।')}</p>${link('lab','chip',t('Open live lab','लाइव लैब खोलें'))}</section>
 <section class="panel pad"><h3>${t('Scripted comparison','सिमुलेशन में तुलना')}</h3><p>${t('In the two escalation scenarios, an acoustic change starts at 2:11 AM. The sound alert follows at 2:14 AM and the scripted CO₂ alert at 2:26 AM. The 12-minute difference comes from these chosen timestamps.','दो परिदृश्यों में 2:11 पर ध्वनि बदलती है। 2:14 पर ध्वनि और 2:26 पर CO₂ अलर्ट आता है। 12 मिनट का अंतर चुने हुए समय से बनता है।')}</p><p>${t('Clinical lead time, accuracy, wearable comfort and effects on hospital admissions remain untested. CO₂ values and caregiver messages are simulated.','चिकित्सकीय सटीकता, चेतावनी का समय और अस्पताल में भर्ती पर असर अज्ञात हैं। CO₂ और संदेश काल्पनिक हैं।')}</p>${link('simulation','play',t('Compare signals','संकेतों की तुलना'))}</section></div>
 <section class="panel pad impact"><div><div class="kicker">${t('Hypothetical impact','काल्पनिक प्रभाव')}</div><h3>${t('Explore the cost assumptions','लागत का अनुमान')}</h3><p>${t('Adjust the inputs to see how the model changes. Every value is illustrative. No reduction has been demonstrated.','मान बदलकर परिणाम देखें। सभी आँकड़े उदाहरण हैं। भर्ती में कोई कमी प्रमाणित नहीं है।')}</p><div id="result" aria-live="polite"></div></div>
 <div>${[t('Participants','प्रतिभागी'),t('Admissions per person per year','प्रति व्यक्ति वार्षिक भर्ती'),t('Assumed reduction (%)','अनुमानित कमी (%)'),t('Cost per admission (₹)','प्रति भर्ती लागत (₹)'),t('Annual device cost per person (₹)','प्रति व्यक्ति वार्षिक लागत (₹)')].map((q,i)=>`<label class="detail">${q}<input type="number" value="${[100,1,10,150000,5000][i]}" min="0" max="${[10000000,365,100,10000000,10000000][i]}" step="${i===0?1:'any'}"></label>`).join('')}<button class="btn small" id="resetImpact">${t('Reset inputs','मान रीसेट करें')}</button></div></section>
 <section class="reading"><h3>${t('Next steps','अगले कदम')}</h3><p>${t('Test repeatability against noise and speech, compare the acoustic rules with labelled recordings, then seek clinical collaborators and ethics review before any human study. The wearable and integrated CO₂ sensing remain design goals.','पहले शोर और आवाज़ के साथ परीक्षण, फिर लेबल वाली रिकॉर्डिंग पर तुलना और मानव अध्ययन से पहले नैतिक समीक्षा और चिकित्सा सहयोग आवश्यक हैं। पैच और CO₂ सेंसर अभी प्रस्तावित हैं।')}</p>
 <h3>${t('Background reading','संदर्भ')}</h3>
 ${[['The burden of chronic respiratory diseases in India','The Lancet Global Health · 2018','https://pubmed.ncbi.nlm.nih.gov/30219316/'],['Respiratory sounds. Advances beyond the stethoscope.','Pasterkamp et al. · 1997','https://pubmed.ncbi.nlm.nih.gov/9310022/'],['PulmoWarn · Original project, synthetic audio and scenarios','Anmol Garg · MIT',repo], [t('Original concept animation','मूल एनीमेशन'),'EN / हिंदी · 4:05','/video/']].map(([name,by,url])=>`<a class="detail" href="${url}" rel="noopener" target="_blank"><b>${name}</b><span>${by}</span></a>`).join('')}
 <p>${t('These sources provide context. They do not validate this prototype.','ये स्रोत पृष्ठभूमि बताते हैं। इनमें इस प्रोटोटाइप का सत्यापन नहीं है।')}</p></section></div>`;
 const inputs=all('.impact input');
 function calc(){
  if(inputs.some(i=>!i.value||!i.validity.valid)){$('result').textContent=t('Enter valid values within the displayed limits.','कृपया सही मान भरें।');return}
  const {net,avoided,gross}=impact(...inputs.map(i=>+i.value));
  const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
  $('result').innerHTML=`<strong class="mint">${money(net)}</strong><br>${t('Modelled annual net savings','काल्पनिक वार्षिक शुद्ध बचत')}<p>${avoided.toFixed(1)} ${t('fewer admissions','कम भर्ती')} · ${money(gross)} ${t('gross savings before device costs','उपकरण की लागत से पहले बचत')}</p>`
 }
 inputs.forEach(i=>i.oninput=calc);$('resetImpact').onclick=()=>{inputs.forEach(i=>i.value=i.defaultValue);calc()};calc()
}
function render(){
 if(modal.open)closePopup();dispose();dispose=()=>{};document.documentElement.lang=hi?'hi':'en';
 const key=location.hash.slice(1),pages={home,simulation,lab,research};
 route=Object.hasOwn(pages,key)?key:'home';header();if(window.offlineAssets){all('#downloads [download]').forEach(a=>a.remove());one('#downloads a[href^="data:"]')?.setAttribute('download','LICENSE.txt')}pages[route]();scrollTo(0,0);main.focus({preventScroll:true});if(key==='pitch')pitch()
}
window.addEventListener('hashchange',render);
window.addEventListener('DOMContentLoaded',render);
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('navigation')?.classList.remove('open')});
if(!window.offlineAssets&&'serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

