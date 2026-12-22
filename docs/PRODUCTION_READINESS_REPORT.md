# PulmoWarn 1.0 — Production Readiness & QA Report

**Date:** 2026-12-22 (updated after CI hang fix)  
**Project:** PulmoWarn (Version `1.0.0`)  
**Event:** Hack for Social Cause 2027 · Team Error Trackors (`HSC|DL|00087`)  
**Repository:** https://github.com/AnmolGarg8/Pulmowarn  
**Live Deployment:** https://pulmocare-flame.vercel.app/  
**Firmware Version Note:** The physical bench prototype runs separate **PulmoWarn V4.1** firmware (independent of the website version `1.0.0`).

---

## 1. Executive Verdict

**Verdict: READY FOR HACKATHON DEMONSTRATION (with documented hardware & clinical-scope boundaries).**

All automated unit tests (`35/35` Vitest + `10/10` Node checks = **`45/45`**), production build, smoke checks, link checks (`15/15`, 0 broken), security audit (`0` vulnerabilities after compatible `npm audit fix`), and Playwright E2E checks (`12/12` passing, including `9` viewports × `4` routes = `36` responsive checks with zero horizontal overflow, zero console errors, and standalone offline `file://` verification) passed locally on 2026-12-21.

Physical ESP32 V4.1 USB hardware testing was **not** executed during this automated audit because no board was attached. See Section 7 for the manual pre-demo bench checklist.

---

## 2. Actual Issues Discovered

| Severity | Area | Issue Found |
| --- | --- | --- |
| High | Version Consistency | `package.json` (`2.0.0`), `package-lock.json` (`2.0.0`), `public/app.js` footer (`PulmoWarn 2.0`), `public/sw.js` (`pulmowarn-demo-v2-github1`), `scripts/smoke.mjs`, `README.md`, `PulmoWarn-Offline.html`, and `PulmoWarn-Source.zip` referenced `2.0` instead of official `1.0`. |
| High | Security Advisories | `npm audit` reported 4 vulnerabilities (`3` high, `1` critical): `nanoid <=3.3.17`, `postcss <=8.5.22`, `source-map-js 1.0.0–1.2.1`, and `vite 8.0.0–8.1.6`. |
| Medium | Service Worker Staleness | `public/sw.js` served cached HTML/JS/CSS cache-first, risking outdated code after new Vercel deployments. |
| Medium | Live Lab Error Handling | `public/lab.js` did not guard `if (!navigator.serial)` before `requestPort()`, did not distinguish mic `NotAllowedError` from missing hardware, did not distinguish mid-session USB disconnect from initial port-open failure, and did not call `s.audio.load()` on stop. |
| Medium | Stale Sensor Visibility | When USB frames paused (>3.5 s), `#v1` and `#v2` stayed at full opacity next to `Signal interrupted`. During the 3 s mic room check, `#detect` remained `No data yet`. |
| Medium | Scientific Citation | `docs/references.md` attributed Lancet Global Health 2018 (`10.1016/S2214-109X(18)30409-1`, PMID `30219316`) to `Sinha, D. N., et al.` instead of `India State-Level Disease Burden Initiative CRD Collaborators`. |
| Medium | AI Disclosure | `docs/AI_USE_DISCLOSURE.md` omitted ChatGPT/Codex contributions (redesigned UI, generated concept imagery, README/docs), omitted Google Antigravity audit edits, and included an unverified `~30%` estimate and signature block. |
| Medium | Firmware Documentation | `firmware/PulmoWarn_ESP32/README.md` lacked a clear boundary separating the archived ESP32-S3 starter sketch from the active ESP32 Dev Module V4.1 firmware and lacked the 23-field CSV format spec and synthetic test fixture. |
| Low | CSV Export Escaping | `download()` in `public/app.js` joined raw strings with commas without RFC 4180 quoting. |
| Low | Accessibility & Metadata | Missing `aria-pressed`/`aria-label` updates on `#pauseHome`, missing `aria-live="polite"` on pitch slide counter `#count`, missing Open Graph / Twitter Card / canonical tags in `index.html`, and unguarded `one('#downloads a[href^="data:"]')` in offline mode. |
| Low | Simulator Reset & Chart Padding | `#reset` in `public/monitor.js` did not explicitly reset `prev = -1`; right Y-axis labels were placed at `w - 22` without `textAlign='right'`. |
| Low | Vite 8 Config Warning | `vite.config.js` used `__dirname` instead of `import.meta.dirname`. |

---

## 3. Files Modified & Added

- `package.json`, `package-lock.json` — version locked to `1.0.0`; added `downloads` and `e2e` scripts; updated vulnerable devDependencies via compatible `npm audit fix`.
- `index.html` — added Open Graph, Twitter Card, canonical URL, and updated description metadata.
- `vite.config.js` — replaced `__dirname` with `import.meta.dirname`.
- `public/app.js` — `PulmoWarn 1.0` footer, RFC 4180 CSV escaping, `#pauseHome` ARIA updates, guarded offline `LICENSE.txt` selector.
- `public/monitor.js` — explicit `prev = -1` on `#reset`, right-aligned right Y-axis labels (`w - 70` plot width) for narrow viewports.
- `public/lab.js` — `!navigator.serial` guard, mic permission-denied message, mid-session USB disconnect message, `s.audio.load()` cleanup on halt, `Calibrating room noise…` state, dimmed stale readings (`opacity: 0.45`) with `(stale)` indicator.
- `public/pitch.js` — `aria-live="polite"` on `#count`.
- `public/sw.js` — cache ID updated to `pulmowarn-demo-v1.0.0`; network-first strategy for app shell (HTML/JS/CSS) with cache fallback offline, cache-first with Range support for static media assets.
- `public/PulmoWarn-Offline.html` & `public/PulmoWarn-Source.zip` — regenerated from current PulmoWarn 1.0 source via `scripts/build-downloads.mjs`.
- `scripts/build-downloads.mjs` *(new)* — reproducible generator for standalone offline HTML and source ZIP snapshots.
- `scripts/e2e.mjs` *(updated)* — replaced `npx vite preview` subprocess spawn with Vite's in-process `preview()` API, added bounded cleanup timeouts (`10 s`) for both `browser.close()` and `server.close()` (calling `httpServer.closeAllConnections()` first), and proper cleanup error reporting so Node exits naturally with code `0` on both Windows and Linux.
- `.github/workflows/ci.yml` *(updated)* — added `timeout-minutes: 15`, installed Playwright Chromium with `--with-deps chromium`, and separated `npm run smoke`, `npm run check:links`, and `npm run e2e` into independent steps.
- `scripts/smoke.mjs` — updated output message to `PulmoWarn 1.0`.
- `scripts/demo-tests.cjs` — added version-consistency test and extended V4.1 serial parser rejection tests (8 → 10 tests).
- `.github/workflows/ci.yml` — configured `timeout-minutes: 15`, `npx playwright install --with-deps chromium`, and separate steps for smoke, link checks, and E2E.
- `README.md` — aligned to `PulmoWarn 1.0`, documented `scripts/build-downloads.mjs`.
- `docs/references.md` — corrected citation #1 author group and added PMID `30219316`.
- `docs/AI_USE_DISCLOSURE.md` — accurately lists ChatGPT/Codex, Google Antigravity, NotebookLM, and Claude without fabricated percentages or signatures.
- `firmware/PulmoWarn_ESP32/README.md` — distinguished legacy ESP32-S3 starter sketch from active ESP32 Dev Module V4.1 firmware; added 23-field CSV spec and synthetic test fixture.
- `docs/PRODUCTION_READINESS_REPORT.md` *(new)* — this report.

---

## 4. Automated Verification Results

| Check | Command | Result |
| --- | --- | --- |
| Dependency install | `npm ci` | PASS (67 packages, 0 vulnerabilities after `npm audit fix`) |
| Security audit | `npm audit` | PASS (`found 0 vulnerabilities`) |
| Unit tests | `vitest run` | PASS (`4` test files, `35/35` tests) |
| Web demo checks | `node --test scripts/demo-tests.cjs` | PASS (`10/10` tests) |
| Production build | `npm run build` | PASS (`dist/` built cleanly in `988 ms`, no Vite config warnings) |
| Production smoke | `npm run smoke` | PASS (`PulmoWarn 1.0 production files, script order, video, USB settings and offline bundle OK.`) |
| Internal links | `npm run check:links` | PASS (`15` internal `href`/`src` links across `3` HTML files, `0` broken) |
| Playwright E2E | `npm run e2e` | PASS (`12/12` checks, `0` console errors, `0` page errors, `0` horizontal overflow across `36` viewport/route pairs, natural exit code `0`, `PORT_4179_CLEAN=true`) |

### Playwright E2E Checks Passed

1. Homepage loads with `PulmoWarn 1.0` branding (no `2.0`).
2. 3D airway explorer modal opens, toggles `Open`/`Narrowed`, closes with `Escape`.
3. Exploded wearable patch model toggles `Assembled`/`Layers` cleanly.
4. Hindi/English translation and dark/light theme toggles work.
5. Pitch mode opens, advances slides by button and keyboard, closes with `Escape`.
6. Simulator covers all 4 scenarios, `2:14 AM` → `2:26 AM` `12 min` simulated gap, reset (speed resets to `1×`, clock resets to `2:00 AM`), and CSV export (`PulmoWarn-synthetic-3.csv`).
7. Live lab sample audio starts and stops cleanly.
8. Live lab reports unavailable Web Serial gracefully.
9. Research impact calculator recomputes (`20.0 fewer admissions`) and resets (`10.0 fewer admissions`).
10. Concept animation `/video/` loads `#player-shell`.
11. All 9 viewports (`320×568`, `375×812`, `390×844`, `768×1024`, `1024×768`, `1280×720`, `1366×768`, `1440×900`, `1920×1080`) × 4 routes (`#home`, `#simulation`, `#lab`, `#research`) = `36/36` have zero horizontal overflow (`<= 2 px`).
12. Standalone `public/PulmoWarn-Offline.html` loads via `file://` with zero errors.

---

## 5. Performance & Bundle Summary

From `vite build`:

| Asset | Size | Gzipped |
| --- | --- | --- |
| `dist/index.html` | `2.01 kB` | `0.78 kB` |
| `dist/video/index.html` | `2.50 kB` | `1.06 kB` |
| `dist/assets/video-*.css` | `8.73 kB` | `2.39 kB` |
| `dist/assets/video-*.js` | `68.36 kB` | `21.72 kB` |
| `dist/assets/three.module-*.js` | `720.84 kB` | `183.40 kB` |

- The homepage does **not** load Three.js; Three.js is lazy-loaded only by `/video/` (which triggers Vite's standard 500 kB chunk-size advisory).
- Local `manrope.ttf` and `lungs.webp` are preloaded in `index.html`.
- Standalone `public/PulmoWarn-Offline.html` is `2.31 MB` (fully self-contained with embedded fonts, images, and synthetic WAVs).

---

## 6. Remaining Limitations

1. **Acoustic-only hardware:** No physical CO₂ sensor, potentiometer, or push button exists on the bench unit. All CO₂ curves and caregiver messages are simulated.
2. **External firmware source:** The active `PulmoWarn V4.1` Arduino sketch is not stored in this repository; only the older ESP32-S3 starter sketch is archived under `firmware/PulmoWarn_ESP32/`.
3. **Browser vs. firmware DSP:** The browser analyser uses a 4,096-pt FFT (`100–300 Hz / 50–1,000 Hz`, `8 s` demo hold). The V4.1 board computes its own band ratio (`100–300 Hz / 400–1,000 Hz`) and checks. Steady room hum or speech can trigger the browser rule.
4. **No clinical validation:** Neither the 12-minute scripted simulation gap nor the hypothetical impact calculator demonstrates clinical efficacy, sensitivity, specificity, or admission reduction.
5. **Web Serial browser support:** Requires desktop Chrome or Edge over HTTPS (or `localhost`). Not supported in Safari/Firefox or mobile browsers.

---

## 7. Manual ESP32 V4.1 Verification Checklist (Before Live Demo)

- [ ] Confirm the ESP32 Dev Module is still flashed with **PulmoWarn V4.1** (do **not** flash the starter sketch in `firmware/PulmoWarn_ESP32/`).
- [ ] Close Arduino Serial Monitor and any other serial terminal.
- [ ] Connect the board with a USB **data** cable (not charge-only).
- [ ] Open the hosted site (or `http://localhost`) in desktop **Chrome** or **Edge**.
- [ ] Navigate to **Live lab → ESP32 via USB → Connect ESP32**, pick the board port.
- [ ] Allow ~10 seconds of quiet if the board resets on open.
- [ ] Verify 23-field CSV frames arrive and `RMS`, `Band ratio`, `Spectral centroid`, and `Board hold` update live.
- [ ] Test unplugging the USB cable once to confirm `USB disconnected` / stale state appears cleanly, then reconnect.
- [ ] Keep **Sample audio → Low-frequency pattern** ready as a zero-hardware fallback.

---

## 8. Final Hackathon Demonstration Checklist

- [ ] Charge laptop and carry USB data cable + phone hotspot backup + local copy of `public/PulmoWarn-Offline.html`.
- [ ] Review and sign `docs/AI_USE_DISCLOSURE.md` before final submission.
- [ ] Rehearse the 90-second **Pitch mode** tour (`#pitch` → **90s tour**, arrow keys to advance).
- [ ] Show **Rising CO₂** (`2:14 AM` Acoustic alert → `2:26 AM` Dual alert) and **Early clearance** (`2:18 AM` Recovery) — explicitly state the 12-minute gap is scripted.
- [ ] Demonstrate **Live lab → Sample audio → Low-frequency pattern** (8 s match) and compare with **Baseline breath** and **Speech artefact**.
- [ ] Keep a calm disclaimer visible: research prototype only, not clinically validated, sound only on hardware.
