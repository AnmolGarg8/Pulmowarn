// Verify the production output without relying on a network or browser installation.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
const read=file=>readFileSync(resolve('dist',file),'utf8');
const index=read('index.html');
const scripts=[...index.matchAll(/<script[^>]* src="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(scripts,['core','app','monitor','lab','model','pitch'].map(s=>'/'+s+'.js'));
for(const s of scripts)assert.ok(existsSync('dist'+s),s);
for(const f of ['app.js','core.js','monitor.js','lab.js','pitch.js','model.js','style.css','sw.js','LICENSE.txt','PulmoWarn-Offline.html','PulmoWarn-Source.zip']) {
 assert.deepEqual(readFileSync('public/'+f),readFileSync('dist/'+f),f);
}
assert.match(read('video/index.html'),/player-shell/);
assert.match(read('app.js'),/\/video\//);
assert.match(read('PulmoWarn-Offline.html'),/window.offlineAssets=/);
assert.match(read('lab.js'),/baudRate:115200/);
console.log('PulmoWarn 2.0 production files, script order, video, USB settings and offline bundle OK.');
