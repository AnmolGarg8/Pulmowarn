// Run the same classic browser script in a dedicated Node context.
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const target={exports:{}};
runInNewContext(readFileSync('public/core.js','utf8'),{module:target});
const {cases,sample,parseSerial,energy,impact}=target.exports;
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
for(const [i,points] of cases.entries()){
 test('Scenario '+i+' reproduces source beats and finite interpolations',()=>{
  for(const [m,a,c,e] of points){
   const v=sample(i,m);assert.equal(v.level,a);assert.equal(v.co,c);assert.equal(v.event,e);
  }
  for(let m=0;m<=points.at(-1)[0];m+=.1){
   const v=sample(i,m);assert.ok(v.level>=0&&v.level<=100&&v.co>=40&&v.co<65)
  }
  if(i>=2){assert.equal(sample(i,14).event,2);assert.equal(sample(i,26).event,3);assert.equal(points.find(p=>p[3]===3)[0]-points.find(p=>p[3]===2)[0],12)}
 })
}
test('V4.1 serial format and rejecting corrupt or non-data frames',()=>{
 const f='18000,demo,206,64,0.007,0.015,2.14,0.13,0.00000009,0.00000004,2.25,412.3,0.01,0.3,0,0.004,1,0.00000005,0.024,1,8000,AMBER,demo';
 assert.deepEqual({...parseSerial(f)},{ms:18000,rms:.007,ratio:2.25,hz:412.3,match:true,hold:8,state:'AMBER',mode:'demo'});
 assert.equal(parseSerial(f.replace('8000,AMBER','0,GREEN')).state,'GREEN');
 for(const s of ['# READY','bad','ms,label',f.replace('2.25','NaN'),f.replace('AMBER','ERROR')])assert.equal(parseSerial(s),null);
});
test('Spectral share from the two frequency regions and silence',()=>{
 const s=Array(101).fill(-Infinity);assert.equal(energy(s,10).ratio,0);s[15]=-25;assert.equal(energy(s,10).ratio,1);s[80]=-25;assert.equal(energy(s,10).ratio,.5)
});
test('Impact formula includes programme costs',()=>{assert.equal(impact(100,1,10,150000,5000).net,1e6);assert.equal(impact(10,0,0,1,10).net,-100)});
test('All demos use local data and licensed assets',()=>{
 for(const f of ['logo.svg','manrope.ttf','dev.ttf','OFL.txt','OFL-Dev.txt','lungs.webp','patch.webp','synthetic_normal_breath.wav','synthetic_rhonchi.wav','synthetic_speech_artefact.wav'])assert.ok(fs.statSync('public/assets/'+f).size>250);
});
test('Version consistency is locked to PulmoWarn 1.0 (1.0.0)',()=>{
 const pkg=JSON.parse(readFileSync('package.json','utf8'));
 const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
 assert.equal(pkg.version,'1.0.0');
 assert.equal(lock.version,'1.0.0');
 assert.equal(lock.packages[''].version,'1.0.0');
 const app=readFileSync('public/app.js','utf8');
 const sw=readFileSync('public/sw.js','utf8');
 const readme=readFileSync('README.md','utf8');
 const smoke=readFileSync('scripts/smoke.mjs','utf8');
 assert.match(app,/PulmoWarn 1\.0/);
 assert.doesNotMatch(app,/PulmoWarn 2\.0/);
 assert.match(sw,/pulmowarn-demo-v1\.0\.0/);
 assert.match(readme,/PulmoWarn 1\.0/);
 assert.doesNotMatch(readme,/PulmoWarn 2\.0/);
 assert.match(smoke,/PulmoWarn 1\.0/);
});
test('V4.1 serial parser rejects negative, short, and long frames',()=>{
 const base='18000,demo,206,64,0.007,0.015,2.14,0.13,0.00000009,0.00000004,2.25,412.3,0.01,0.3,0,0.004,1,0.00000005,0.024,1,8000,AMBER,demo';
 assert.equal(parseSerial(base.replace('0.007','-0.007')),null);
 assert.equal(parseSerial(base+',extra'),null);
 assert.equal(parseSerial(base.split(',').slice(0,22).join(',')),null);
 assert.equal(parseSerial('# ERROR I2S read failed'),null);
 assert.equal(parseSerial('# Keep room quiet'),null);
 assert.equal(parseSerial(''),null);
});
