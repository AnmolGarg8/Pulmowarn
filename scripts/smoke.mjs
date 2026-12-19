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
  browser = await chromium.launch({ headless: true });

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore optional missing bench photo 404s (intentionally placeholder-guarded)
        if (text.includes('bench-photo-')) return;
        consoleErrors.push(text);
      }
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
      const offenders = await page.evaluate(() => {
        const vw = window.innerWidth;
        return [...document.querySelectorAll('*')]
          .map(el => ({ tag: el.tagName, id: el.id, cls: String(el.className).slice(0, 40), right: Math.round(el.getBoundingClientRect().right) }))
          .filter(x => x.right > vw + 1)
          .slice(0, 10);
      });
      console.error('  Top overflowing elements:', offenders);
    }

    if (consoleErrors.length > 0) {
      failed = true;
      console.error(`  FAIL: Console errors at ${vp.name}:`, consoleErrors);
    }

    await context.close();
  }
} finally {
  if (browser) await browser.close();
  server.close();
}

if (failed) {
  process.exit(1);
}
console.log('OK: Playwright smoke checks passed with 0 horizontal overflow and 0 console errors.');
