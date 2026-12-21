'use strict';
// Project a parametric 3D point surface and branching segments onto a 2D canvas.
// All vertices are generated locally. This also works without WebGL.
function model(patch=false,narrow=false){
 let angle=patch?-.6:-.15,tilt=patch?-.46:0,spin=!motion,drag=null,spread=true;
 const title=patch?t('Patch concept','प्रस्तावित पैच'):t('Airway explorer','वायुमार्ग मॉडल');
 popup(`<div class="explore"><div><canvas tabindex="0" role="img" aria-label="${title}" id="obj"></canvas></div>
 <section><div class="kicker">${t('3D illustration','3D चित्र')}</div><h2 id="modalTitle">${title}</h2>
 <p>${t('Drag to rotate or use the arrow keys.','घुमाने के लिए खींचें या दिशा कुंजियाँ दबाएँ।')}</p><div class="row">
 <button id="spin" class="btn small"></button>${keyBtn('recenter','reset',t('Reset view','फिर से देखें'))}</div>
 <div class="choices"><button id="normal"></button><button id="change"></button></div><p id="modelCopy"></p>
 <small>${t('Simplified design study. No patient data.','सरल उदाहरण। कोई मरीज़ डेटा नहीं।')}</small></section></div>`,'viewer',()=>cancelAnimationFrame(request));
 const obj=$('obj');let points=[],branches=[],request;
 function prepare(){
  points=[];branches=[];
  if(patch){
   for(let layer=-1;layer<=1;layer++){
    const gap=spread?.52:.15,wide=[1.13,.86,1][layer+1],dep=layer===0?.36:.43;
    for(let i=0;i<82;i++)for(let j=0;j<100;j++){
     const u=i/81,v=(j+i*.38196)/100*Math.PI*2,s=Math.sqrt(u);
     const x=wide*s*Math.sign(Math.cos(v))*Math.abs(Math.cos(v))**.62,z=s*dep*Math.sin(v);
     const lit=layer===-1&&Math.abs(x)<.23&&z>.21&&z<.25;
     const chip=layer===0&&(Math.floor(x*12)%3===0||Math.floor(z*20)%4===0);
     points.push([x,layer*gap-(layer===-1?.16:.06)*Math.sqrt(1-s*s),z,lit?4:chip?3:layer+1])
    }
   }
   return
  }
  for(let side of [-1,1]){
   for(let i=0;i<100;i++)for(let j=0;j<125;j++){
    const f=i/100,v=j/125*2*Math.PI, r=Math.sqrt(1-(2*f-1)**2)*(.32+.21*f);
    let x=side*(.348+.26*f+r*Math.cos(v)),y=-.77+1.64*f+.16*Math.cos(v)*f*f,z=.85*r*Math.sin(v);
    if(side===1&&y>-.05&&Math.cos(v)<0)x+=.16*Math.sin(f*Math.PI)*Math.min(1,(y+.05)*4)*(-Math.cos(v));
    points.push([x,y,z,j%5===0?1:0])
   }
   function tree(x,y,z,a,len,n,az){
    let X=x+Math.sin(a)*len,Y=y+Math.cos(a)*len,Z=z+Math.sin(az)*len*.48;
    if (n<6){
     const f=clamp((Y+.77)/1.65,.025,.94),r=.89*Math.sqrt(1-(2*f-1)**2)*(.32+.21*f);
     const center=.348+.26*f;
     X=side*clamp(side*X,center-.58*r,center+.79*r);
     Z=clamp(Z,-.42*r,.42*r);
    }
    branches.push([x,y,z,X,Y,Z,n]);
    if(n>0&&Y<.7&&Math.abs(X)<.91){
     tree(X,Y,Z,a*.93+.55,len*.7,n-1,az+.71);tree(X,Y,Z,a*.93-.55,len*.73,n-1,az-1)
    }
   }
   tree(0,-.37,0,side*.98,.41,6,0);
   tree(side*.32,-.15,0,side*2.62,.18,4,0)
  }
  branches.push([0,-1.03,0,0,-.37,0,8])
 }
 function refresh(){
  const mode=patch?spread:narrow;
  $('spin').innerHTML=icon(spin?'pause':'play',15)+(spin?t('Pause rotation','घुमाना रोकें'):t('Rotate','घुमाएँ'));
  $('normal').textContent=patch?t('Assembled','बंद'):t('Open','खुला');$('change').textContent=patch?t('Layers','परतें'):t('Narrowed','संकुचित');
  $('normal').setAttribute('aria-pressed',!mode);$('change').setAttribute('aria-pressed',mode);
  $('modelCopy').textContent=patch?(spread?t('The proposed housing, sensor board and adhesive backing are shown apart. The working bench unit is a separate ESP32 assembly.','प्रस्तावित आवरण, सेंसर बोर्ड और चिपकने वाली परत अलग दिखती हैं। असली बोर्ड अलग ESP32 मॉडल है।'):t('This is the proposed wearable shape. Fit, battery life and sensor contact still need testing.','यह प्रस्तावित आकार है। फिट, बैटरी और सेंसर की जाँच बाकी है।')):narrow?t('Amber branches illustrate reduced airway space. The measured sound cannot determine the location or degree of narrowing.','पीली शाखाएँ कम जगह दिखाती हैं। ध्वनि से स्थान या संकुचन की मात्रा पता नहीं चलती।'):t('The trachea divides into two main bronchi. The prototype examines sound near the airway without imaging the lungs.','श्वासनली दो मुख्य शाखाओं में बँटती है। प्रोटोटाइप केवल आवाज़ मापता है, चित्र नहीं लेता।')
 }
 const set=v=>{if(patch)spread=v;else narrow=v;prepare();refresh()};
 $('normal').onclick=()=>set(false);$('change').onclick=()=>set(true);$('spin').onclick=()=>{spin=!spin;refresh()};$('recenter').onclick=()=>{angle=patch?-.6:0;tilt=patch?-.46:0;spin=false;refresh()};
 obj.onpointerdown=e=>{obj.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];spin=false;refresh()};
 obj.onpointermove=e=>{if(drag){angle+=(e.clientX-drag[0])*.012;tilt=clamp(tilt+(e.clientY-drag[1])*.009,-1.2,1.2);drag=[e.clientX,e.clientY]}};
 obj.onlostpointercapture=()=>drag=null;
 obj.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();spin=false;angle+=e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0;tilt+=e.key==='ArrowDown'?.1:e.key==='ArrowUp'?-.1:0;refresh()}};
 prepare();refresh();
 let last=0;
 function loop(now){
  request=requestAnimationFrame(loop);if(now-last<40)return;
  if(spin)angle+=.00029*Math.min(70,now-last);last=now;
  const {ctx:c,w,h}=frame(obj),size=Math.min(w,h)*.395,breath=patch||motion?1:1+Math.sin(now*.0016)*.025;
  const sa=Math.sin(angle),ca=Math.cos(angle),sb=Math.sin(tilt),cb=Math.cos(tilt);
  const project=(x,y,z)=>{
    const X=x*ca-z*sa,Z=x*sa+z*ca,k=size*4/(4+.55*(Z*cb-y*sb));return [w/2+X*k*breath,h/2+(y*cb+Z*sb)*k]
  };
  c.globalCompositeOperation='lighter';
  const palette=patch?['#c9ffff80','#05c4b253','#aae2ef59','#ffcd768a','#05ffbc']:['#15dfd042','#54ffed88'];
  for(const [x,y,z,color] of points){const [a,b]=project(x,y,z);c.fillStyle=palette[color];c.fillRect(a,b,1.35,1.35)}
  c.lineCap='round';
  for(const [x,y,z,X,Y,Z,n] of branches){
   const hot=narrow&&n>=4&&n<=6;c.strokeStyle=hot?'#ff8c28':'#8fffea';c.lineWidth=Math.max(.75,n*n*size*.00145)*(hot?.46:1);
   c.beginPath();c.moveTo(...project(x,y,z));c.lineTo(...project(X,Y,Z));c.stroke()
  }
  c.globalCompositeOperation='source-over'
 }
 request=requestAnimationFrame(loop)
}
