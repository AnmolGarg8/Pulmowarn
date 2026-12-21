import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFileSync, existsSync, mkdirSync, statSync } from 'fs';
import { join, resolve, extname } from 'path';

const distDir = resolve('dist');
const shotDir = resolve('docs/screenshots');
mkdirSync(shotDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.srt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
};

const server = createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = join(distDir, urlPath === '/' ? 'index.html' : urlPath);
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html');
  }
  if (!existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
  res.end(readFileSync(filePath));
});

await new Promise(r => server.listen(0, '127.0.0.1', r));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const viewports = [
  { name: 'mobile-375x812', width: 375, height: 812 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
];

let failed = false;
let browser;

try {
  browser = await chromium.launch({
    headless: true,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  });

  // 1. Mobile + Tablet layout & console-error checks
  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => consoleErrors.push(err.message));

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    }));

    const shotPath = join(shotDir, `${vp.name}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });

    console.log(
      `[${vp.name}] scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}, overflow=${metrics.overflow}, consoleErrors=${consoleErrors.length}`
    );

    if (metrics.overflow) {
      failed = true;
      console.error(`  FAIL: Horizontal overflow detected at ${vp.name}!`);
    }
    if (consoleErrors.length > 0) {
      failed = true;
      console.error(`  FAIL: Console errors at ${vp.name}:`, consoleErrors);
    }

    await context.close();
  }

  // 2. Desktop test: Three.js is NOT loaded before scrolling to Solution, AND
  //    Live Mic delayed-chunk (1500ms) race-condition test
  const micCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    permissions: ['microphone'],
  });
  const micPage = await micCtx.newPage();
  const threeRequestedEarly = [];
  micPage.on('request', req => {
    if (req.url().includes('three.module-')) {
      threeRequestedEarly.push(req.url());
    }
  });

  await micPage.route('**/assets/liveMic-*.js', async route => {
    await new Promise(r => setTimeout(r, 1500));
    await route.continue();
  });

  await micPage.goto(baseUrl, { waitUntil: 'networkidle' });
  await micPage.waitForTimeout(400);

  if (threeRequestedEarly.length > 0) {
    failed = true;
    console.error('  FAIL: three.module-*.js was requested before scrolling to Solution:', threeRequestedEarly);
  } else {
    console.log('[lazy-three] OK: three.module-*.js was NOT requested on initial homepage load.');
  }

  await micPage.locator('#live-mic-section').scrollIntoViewIfNeeded();
  await micPage.waitForTimeout(300);
  await micPage.locator('#live-mic-toggle-btn').click();
  await micPage.waitForFunction(
    () => (document.getElementById('live-mic-status-text')?.textContent || '').includes('Listening live'),
    null,
    { timeout: 6000 }
  );
  const micStatus = (await micPage.locator('#live-mic-status-text').textContent())?.trim();
  console.log(`[live-mic-race] OK: status became "${micStatus}" after first click with 1500ms delayed chunk.`);

  await micCtx.close();
} catch (err) {
  failed = true;
  console.error('FAIL:', err);
} finally {
  if (browser) await browser.close();
  server.close();
}

if (failed) process.exit(1);
console.log('OK: All Playwright smoke checks passed (overflow, console errors, lazy Three.js, Live Mic race).');
