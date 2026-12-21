// Regenerate public/PulmoWarn-Offline.html and public/PulmoWarn-Source.zip
// from the current PulmoWarn 1.0 source files.
import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync, cpSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';

const root = resolve('.');
const pub = join(root, 'public');

const MIME = {
  svg: 'image/svg+xml',
  ttf: 'font/ttf',
  webp: 'image/webp',
  wav: 'audio/wav',
  txt: 'text/plain;charset=utf-8',
};

function toDataUri(relPath) {
  const full = join(pub, relPath);
  const ext = relPath.split('.').pop().toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  const b64 = readFileSync(full).toString('base64');
  return `data:${mime};base64,${b64}`;
}

function buildOfflineHtml() {
  const cssRaw = readFileSync(join(pub, 'style.css'), 'utf8');
  const manropeUri = toDataUri('assets/manrope.ttf');
  const devUri = toDataUri('assets/dev.ttf');
  const cssInlined = cssRaw
    .replace('url(assets/manrope.ttf)', `url(${manropeUri})`)
    .replace('url(assets/dev.ttf)', `url(${devUri})`);

  const offlineAssets = {
    'assets/logo.svg': toDataUri('assets/logo.svg'),
    'assets/lungs.webp': toDataUri('assets/lungs.webp'),
    'assets/patch.webp': toDataUri('assets/patch.webp'),
    'assets/synthetic_normal_breath.wav': toDataUri('assets/synthetic_normal_breath.wav'),
    'assets/synthetic_rhonchi.wav': toDataUri('assets/synthetic_rhonchi.wav'),
    'assets/synthetic_speech_artefact.wav': toDataUri('assets/synthetic_speech_artefact.wav'),
    'LICENSE.txt': toDataUri('LICENSE.txt'),
  };

  const scripts = ['core.js', 'app.js', 'monitor.js', 'lab.js', 'model.js', 'pitch.js']
    .map(name => {
      let src = readFileSync(join(pub, name), 'utf8');
      // In standalone offline HTML, point /video/ to the hosted concept animation.
      if (name === 'app.js') {
        src = src.replace("'/video/'", "'https://pulmocare-flame.vercel.app/video/'");
      }
      return `<script>${src}</script>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#06111b">
<meta name="description" content="PulmoWarn 1.0 standalone offline demo — Team Error Trackors (VIPS, New Delhi).">
<title>PulmoWarn · Respiratory monitoring (Offline)</title>
<link rel="icon" href="${offlineAssets['assets/logo.svg']}">
<style>${cssInlined}</style>
<script>window.offlineAssets=${JSON.stringify(offlineAssets)};</script>
</head><body>
<header></header><main id="main" tabindex="-1"></main><footer></footer>
<dialog id="overlay" aria-labelledby="modalTitle"></dialog>
${scripts}
</body></html>`;

  const outPath = join(pub, 'PulmoWarn-Offline.html');
  writeFileSync(outPath, html, 'utf8');
  console.log(`Generated ${outPath} (${(Buffer.byteLength(html, 'utf8') / 1024 / 1024).toFixed(2)} MB)`);
}

function buildSourceZip() {
  const stage = join(tmpdir(), 'pulmowarn-source-stage-' + process.pid);
  const outZip = join(pub, 'PulmoWarn-Source.zip');
  if (existsSync(stage)) rmSync(stage, { recursive: true, force: true });
  mkdirSync(stage, { recursive: true });

  const entries = [
    'index.html',
    'package.json',
    'package-lock.json',
    'vite.config.js',
    'vercel.json',
    'LICENSE',
    'README.md',
    'public/app.js',
    'public/core.js',
    'public/lab.js',
    'public/model.js',
    'public/monitor.js',
    'public/pitch.js',
    'public/style.css',
    'public/sw.js',
    'public/LICENSE.txt',
    'public/assets',
    'scripts/demo-tests.cjs',
    'scripts/smoke.mjs',
    'scripts/check-links.mjs',
    'scripts/build-downloads.mjs',
  ];

  for (const rel of entries) {
    const src = join(root, rel);
    const dst = join(stage, rel);
    if (!existsSync(src)) continue;
    cpSync(src, dst, { recursive: true });
  }

  if (existsSync(outZip)) rmSync(outZip, { force: true });

  if (process.platform === 'win32') {
    execFileSync('powershell.exe', [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${stage}\\*' -DestinationPath '${outZip}' -Force`,
    ], { stdio: 'inherit' });
  } else {
    execFileSync('zip', ['-r', '-q', outZip, '.'], { cwd: stage, stdio: 'inherit' });
  }

  rmSync(stage, { recursive: true, force: true });
  console.log(`Generated ${outZip}`);
}

buildOfflineHtml();
buildSourceZip();
