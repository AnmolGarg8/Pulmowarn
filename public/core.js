'use strict';
// Samples from Anmol Garg's PulmoWarn scenario beats. The added 02:11 event
// marks the start of the scripted 3-minute window in the escalation cases.
// Format [minute after 02:00, low-band %, CO2 mmHg, event code].
const cases = [
 [[0,12,42,0],[30,14,42.2,6],[60,13,41.9,6]],
 [[0,14,42,0],[11,44,42.3,1],[14,58,42.5,2],[18,22,42.2,5],[30,12,42,6]],
 [[0,12,42,0],[11,44,43,1],[14,58,43.5,2],[26,72,50.2,3],[35,28,45,5]],
 [[0,12,42,0],[11,45,43,1],[14,60,43.8,2],[26,74,50.5,3],[47,88,60.8,4],[52,90,63.5,7]]
];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function sample(id,min){
 const list=cases[id], i=list.findLastIndex(x=>x[0]<=min), a=list[Math.max(0,i)], b=list[i+1]||a;
 const progress=clamp((min-a[0])/(b[0]-a[0]||1),0,1);
 return {level:b[3]===1||b[3]===5?a[1]:a[1]+(b[1]-a[1])*progress,co:a[2]+(b[2]-a[2])*progress,event:a[3],i};
}
function parseSerial(line) {
 const d=line.trim().split(',');
 if(d.length!==23||!/^\d+$/.test(d[0])||!['AMBER','GREEN'].includes(d[21])||!['demo','log'].includes(d[22]))return null;
 if(d.slice(2,21).some(n=>!n.trim()||!Number.isFinite(+n)||+n<0))return null;
 return {ms:+d[0],rms:+d[4],ratio:+d[10],hz:+d[11],match:d[19]==='1',hold:+d[20]/1000,state:d[21],mode:d[22]};
}
function energy(spectrum,binHz) {
 let total=0,band=0,peak=0,hz=0;
 for(let i=Math.ceil(50/binHz);i*binHz<=1000&&i<spectrum.length;i++){
   const pow=10**(spectrum[i]/10);
   if(i*binHz>=100&&i*binHz<=300)band+=pow;
   if(pow>peak){peak=pow;hz=i*binHz}
   total+=pow;
 }
 return {ratio:total?band/total:0,hz:Math.round(hz)}
}
function impact(n,rate,reduction,cost,device){
 const avoided=n*rate*reduction/100, gross=avoided*cost, net=gross-n*device;
 return {avoided,gross,net}
}
if(typeof module!=='undefined')module.exports={cases,sample,parseSerial,energy,impact};
