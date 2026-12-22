// Comprehensive Playwright E2E and responsive viewport audit for PulmoWarn 1.0.
// Runs against an in-process Vite preview server (no wrapper process or network needed).
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CLEANUP_TIMEOUT_MS = 10000;
const VIEWPORTS = [
  [320, 568],
  [375, 812],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];

async function withTimeout(promise, timeoutMs, label) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function run() {
  let server;
  let browser;
  let testError;
  const consoleErrors = [];
  const pageErrors = [];
  const results = [];

  try {
    server = await preview({
      preview: {
        host: '127.0.0.1',
        port: PORT,
        strictPort: true,
        open: false,
      },
    });
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
    const page = await context.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(err.message));

    // 1. Homepage & branding
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const footerText = await page.locator('footer').textContent();
    assert.match(footerText, /PulmoWarn 1\.0/);
    assert.doesNotMatch(footerText, /PulmoWarn 2\.0/);
    results.push('Homepage loads with PulmoWarn 1.0 branding');

    // 2. 3D airway explorer modal
    await page.click('#model');
    await page.waitForSelector('dialog[open] #obj');
    await page.click('#change'); // Narrowed
    assert.equal(await page.getAttribute('#change', 'aria-pressed'), 'true');
    await page.click('#normal'); // Open
    assert.equal(await page.getAttribute('#normal', 'aria-pressed'), 'true');
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog[open]', { state: 'detached' });
    results.push('3D airway explorer modal opens, toggles Open/Narrowed, closes with Escape');

    // 3. Patch exploded model modal
    await page.click('#patch');
    await page.waitForSelector('dialog[open] #obj');
    await page.click('#normal'); // Assembled
    await page.click('#change'); // Layers
    await page.click('#close');
    await page.waitForSelector('dialog[open]', { state: 'detached' });
    results.push('Exploded wearable patch model toggles Assembled/Layers cleanly');

    // 4. Language switch (EN -> HI -> EN) and theme switch (dark -> light -> dark)
    await page.click('#lang');
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'hi');
    assert.match(await page.locator('h1').textContent(), /बदलाव सुनें/);
    await page.click('#lang');
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
    await page.click('#theme');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('light')), true);
    await page.click('#theme');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('light')), false);
    results.push('Hindi/English translation and dark/light theme toggles work');

    // 5. Pitch mode 10-slide navigation + Escape
    await page.click('#present');
    await page.waitForSelector('dialog.pitch[open]');
    assert.equal((await page.locator('#count').textContent()).trim(), '1 / 10');
    await page.click('#next');
    assert.equal((await page.locator('#count').textContent()).trim(), '2 / 10');
    await page.keyboard.press('ArrowRight');
    assert.equal((await page.locator('#count').textContent()).trim(), '3 / 10');
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog[open]', { state: 'detached' });
    results.push('Pitch mode opens, advances slides by button/keyboard, closes with Escape');

    // 6. Simulator: all 4 scenarios, 12-min gap, reset, speed, CSV download
    await page.click('nav a[href="#simulation"]');
    await page.waitForSelector('#scenarios');
    for (let i = 0; i < 4; i++) {
      await page.click(`[data-case="${i}"]`);
      assert.equal(await page.getAttribute(`[data-case="${i}"]`, 'aria-pressed'), 'true');
    }
    await page.click('[data-case="2"]'); // Rising CO2
    await page.click('#beats button:has-text("2:14 AM")');
    assert.match(await page.locator('#current').textContent(), /Acoustic alert/);
    await page.click('#beats button:has-text("2:26 AM")');
    assert.match(await page.locator('#current').textContent(), /Dual alert/);
    assert.match(await page.locator('#lead').textContent(), /12 min/);
    await page.click('[data-speed="4"]');
    assert.equal(await page.getAttribute('[data-speed="4"]', 'aria-pressed'), 'true');
    await page.click('#reset');
    assert.equal(await page.getAttribute('[data-speed="1"]', 'aria-pressed'), 'true');
    assert.equal((await page.locator('#time').textContent()).trim(), '2:00 AM');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#export')]);
    assert.match(dl.suggestedFilename(), /^PulmoWarn-synthetic-3\.csv$/);
    results.push('Simulator covers all 4 scenarios, 2:14->2:26 AM 12-min gap, reset, speed and CSV export');

    // 7. Live lab: sample audio playback + Web Serial unavailable message + mic denial fallback
    await page.click('nav a[href="#lab"]');
    await page.waitForSelector('[data-lab="1"]');
    await page.click('[data-lab="1"]'); // Sample audio
    await page.click('[data-clip="1"]'); // Low-frequency pattern
    await page.click('#start');
    await page.waitForTimeout(350);
    await page.click('#start'); // Stop
    results.push('Live lab sample audio starts and stops cleanly');

    await page.click('[data-lab="2"]'); // ESP32 via USB
    await page.evaluate(() => { Object.defineProperty(navigator, 'serial', { value: undefined, configurable: true }); });
    await page.click('#start');
    await page.waitForTimeout(150);
    assert.match(await page.locator('#info').textContent(), /Web Serial is unavailable|उपलब्ध नहीं/);
    results.push('Live lab reports unavailable Web Serial gracefully');

    // 8. Research impact calculator
    await page.click('nav a[href="#research"]');
    await page.waitForSelector('.impact input');
    const firstInput = page.locator('.impact input').first();
    await firstInput.fill('200');
    assert.match(await page.locator('#result').textContent(), /20\.0 fewer admissions/);
    await page.click('#resetImpact');
    assert.match(await page.locator('#result').textContent(), /10\.0 fewer admissions/);
    results.push('Research impact calculator recomputes and resets cleanly');

    // 9. Concept animation /video/
    await page.goto(`${BASE_URL}/video/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#player-shell');
    results.push('Concept animation page /video/ loads #player-shell');

    // 10. Responsive viewport overflow audit across all 9 viewports
    const overflowIssues = [];
    for (const [w, h] of VIEWPORTS) {
      await page.setViewportSize({ width: w, height: h });
      for (const route of ['#home', '#simulation', '#lab', '#research']) {
        await page.goto(`${BASE_URL}/${route}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(100);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (overflow > 2) overflowIssues.push(`${w}x${h} ${route}: +${overflow}px`);
      }
    }
    assert.equal(overflowIssues.length, 0, `Horizontal overflow found: ${overflowIssues.join(', ')}`);
    results.push(`All ${VIEWPORTS.length} viewports x 4 routes have zero horizontal overflow`);

    // 11. Standalone offline HTML verification
    const offlineUrl = pathToFileURL(resolve('public/PulmoWarn-Offline.html')).href;
    const offlineErrors = [];
    const offlinePage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    offlinePage.on('pageerror', e => offlineErrors.push(e.message));
    await offlinePage.goto(offlineUrl, { waitUntil: 'load' });
    assert.match(await offlinePage.locator('footer').textContent(), /PulmoWarn 1\.0/);
    assert.equal(offlineErrors.length, 0, `Offline HTML errors: ${offlineErrors.join('; ')}`);
    await offlinePage.close();
    results.push('Standalone PulmoWarn-Offline.html loads via file:// with zero errors');

    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);

    console.log('\nPASS: Playwright E2E Audit');
    for (const r of results) console.log('  ✓ ' + r);
  } catch (err) {
    testError = err;
    throw err;
  } finally {
    const cleanupErrors = [];
    if (browser) {
      try {
        await withTimeout(browser.close(), CLEANUP_TIMEOUT_MS, 'Browser close');
      } catch (err) {
        cleanupErrors.push(err);
      }
    }
    if (server) {
      try {
        server.httpServer?.closeAllConnections?.();
        await withTimeout(server.close(), CLEANUP_TIMEOUT_MS, 'Preview server close');
      } catch (err) {
        cleanupErrors.push(err);
      }
    }
    if (cleanupErrors.length > 0) {
      for (const err of cleanupErrors) {
        console.error('CLEANUP ERROR:', err);
      }
      if (!testError) {
        throw cleanupErrors[0];
      }
    }
  }
}

run().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
