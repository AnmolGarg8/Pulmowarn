# Independent QA Verification Report — PulmoWarn

## 1. Header & Setup

- **Date / Time**: 2026-12-19 22:32 IST (`+05:30`)
- **OS**: `Microsoft Windows NT 10.0.26300.0`
- **Node.js**: `v24.7.0`
- **Browser**: Playwright Chromium `161.0.8219.4`
- **Viewports Tested**: `375×812`, `390×844`, `768×1024`, `1280×720`, `1920×1080`
- **Local `HEAD`**: `208421484045907d37d5effedaf4dd1ce5c2a39a`
- **Remote `origin main`**: `208421484045907d37d5effedaf4dd1ce5c2a39a` (**MATCH**)
- **Recent Commits**:
  - `2084214 fix: wire scenario-aware #demo-insight-text from simulator and update demo stat strip`
  - `11d2bf6 fix: compute lead time strictly from beat times, fix 375px mobile layout, add full Hindi i18n, link checker, and Playwright smoke`
  - `5b4dd34 fix(demo): embed /video Concept Animation instead of broken placeholder mp4 and stop navbar wrapping`
  - `db1d3f4 fix(video): move entry HTML to video/index.html so Vite outputs dist/video/index.html natively`
  - `61f5d79 feat(video): add 11-scene animated explainer at /video with 3D exploded patch, SRT captions, and production guide`

### CI & Local Build Pipeline Output
```text
npm ci:       added 70 packages, audited 71 packages in 13s (4 dev-only audit issues)
npm test:     Test Files 4 passed (4) | Tests 35 passed (35) [i18n:1, video:4, scenarios:6, core:24]
npm run build: dist/video/index.html (2.74 kB), dist/index.html (162.52 kB),
               main-CMyHhmKx.js (156.74 kB), three.module-iem2SIHs.js (722.86 kB), built in 782ms
               [Warning: chunk > 500 kB due to three.module]
npm run check:links: OK: Checked 17 internal href/src link(s) across 2 HTML file(s) — 0 broken.
npm run smoke: [mobile-375x812] scrollWidth=375, innerWidth=375, overflow=false, consoleErrors=0
               [tablet-768x1024] scrollWidth=768, innerWidth=768, overflow=false, consoleErrors=0
```

### Deployment Freshness Verdict
Fetched `https://pulmocare-flame.vercel.app/?v=<timestamp>` (HTTP `200`) and compared asset hashes against fresh local `dist/index.html`:
- **LOCAL**: `["assets/acoustic-BaAv-3vL.js","assets/main-CMyHhmKx.js","assets/main-DL0VPpBt.css","assets/preload-helper-DNq-GssW.js","assets/simulator-BXS-e7xK.js","assets/three.module-iem2SIHs.js"]`
- **LIVE**: `["assets/acoustic-BaAv-3vL.js","assets/main-CMyHhmKx.js","assets/main-DL0VPpBt.css","assets/preload-helper-DNq-GssW.js","assets/simulator-BXS-e7xK.js","assets/three.module-iem2SIHs.js"]`
- **LIVE MATCHES LOCAL BUILD: YES**

---

## 2. Executive Summary

- **PASS**: **23**
- **FAIL**: **9**
- **NOT TESTED**: **1** (`C2` real acoustic rhonchi microphone audio — tested only with Chromium fake stream)

### FAIL List Ordered by Severity
1. **CRITICAL — `C2` (Live Mic Start / Speed Toggle Race Condition)**: Clicking `#live-mic-toggle-btn` after scrolling into view left status on `"Microphone standby"`, ratio `0.0%`, and `#live-mic-speed-btn` stayed `"⚡ Demo Speed (10s = 3 min)"`. `assets/liveMic-BQKn7rA4.js` also logged `net::ERR_ABORTED` on the run.
2. **CRITICAL — `B1` (Leftover `"₹0 cost"` in Scenario 2 beat title)**: Beat 5 of `sputum_cleared` displays `"2:30 AM Airway clear — Crisis averted at ₹0 cost"`.
3. **MAJOR — `C4` (SROI deadweight slider capped at `80%`)**: Input `#sroi-input-deadweight` has `max="80"`, so entering `100` clamped to `80` and produced `₹1.68` instead of `₹0.00`.
4. **MAJOR — `C5` (Incomplete Hindi coverage & non-persistent settings)**: `73` visible English blocks (>3 words) remain on `/` in Hindi mode, and EN/HI, A+ Large Text, and High Contrast do not persist across reload.
5. **MAJOR — `C6` (Canvas accessibility & Lighthouse a11y 86)**: 8 of 10 `<canvas>` elements on `/` lack `role="img"`/`aria-label` or `aria-hidden="true"`. Lighthouse also flagged `aria-required-children`, `color-contrast`, `heading-order`, and `label-content-name-mismatch`.
6. **MAJOR — `E2` (Mobile Lighthouse Performance 58 & `three.module` loaded on `/`)**: Mobile Performance scored **58** (Max Potential FID `1,490 ms`, Main-thread work `7.5 s`, JS bootup `2.2 s`). `three.module-iem2SIHs.js` (`722.86 kB` raw) is imported directly on `/` (not only `/video`).
7. **MINOR — `F1` (Stale hardware/test text in `docs/ARCHITECTURE.md` & `README.md`)**: `docs/ARCHITECTURE.md` still references `"Qi wireless charging"` and `"Nordic Semiconductor nRF5340 / STM32WB55"`. `README.md` still says `"over 20 unit tests"` (now 35) and tree note `"24 test cases passing"`.
8. **MINOR — `E4` (Missing `og:image` & iframe `allowfullscreen` warning)**: No `og:image` meta tag present; console warning `"Allow attribute will take precedence over 'allowfullscreen'."` when opening the inline video iframe.
9. **MINOR — `F4` (4 dev-only npm audit advisories)**: `npm audit --omit=dev` has **0** vulnerabilities, but full `npm audit` reports 3 high (`nanoid`, `postcss`, `source-map-js`) and 1 critical (`vite`) dev-only advisories.

---

## 3. Verification Matrix (A1 – F4)

| Check | Result | Evidence | Notes |
|---|---|---|---|
| **A1** | PASS | Zero forbidden hits on live `/` (`$18,000`, `116`, `GovCloud`, `HIPAA`, `Qi Wireless`, `nRF5340`, `only home device`, `FDA 510(k)`, `24 Vitest`, `Q1 2026`, `tested against the ICBHI`, `$0`, `TODO`, standalone `44` all `[]`). Only allowed hits: `"not yet peer-reviewed"` (×2), `"ML classifier planned after ICBHI training"` (×1), paper year `"2025"` (×2). | Clean |
| **A2** | PASS | All 7 required disclosures present: `preprint: true`, `simulatedQualifier: true`, `medicalDisclaimer: true`, `syntheticForDemo: true`, `aiDisclosure30: true`, `teamInfo: true`, `illustrativeEstimate: true`. | Clean |
| **A3** | PASS | Extracted 36 distinct unit values (`12 min`, `55.3M`, `42.0 mmHg`, `35g`, `98%`, `35%`, `15%`, `30%`, `53.7%`, `3.3M`, `88%`, `92%`, `40%`, `20%`, etc.). Epidemiological figures are cited; thresholds come from `config.js`; target specs & estimator values are labelled target/illustrative. | Review `7cm`/`4cm`/`1cm` target dimensions remain under "not yet built" heading (verified). |
| **B1** | FAIL | All 4 scenarios checked: `stable` (`n/a`, `GREEN`), `sputum_cleared` (`n/a`, `AMBER` at `2:14 AM`, final `CLEARING` — **beat 5 reads `"Crisis averted at ₹0 cost"`**), `sputum_co2_orange` (`12 min`, `2:14 AM → 2:26 AM`), `critical_red` (`12 min`, `2:14 AM → 2:26 AM`, `108 DISPATCHED`). | Leftover `"₹0 cost"` string in `src/scenarios.js`. |
| **B2** | PASS | Independently computed expected lead times via `simulateScenario()` match every on-screen number and `#demo-insight-text` string verbatim across all 4 scenarios. No hard-coded `"2:11 AM"` or `"critical threshold"` in `#demo-insight-text`. | Exact match |
| **B3** | PASS | All 7 `[data-sim-lead-time]` elements on `/` display `"12"`, matching meta/OG descriptions (`"12 minutes"`), Pitch Mode slides 1 & 6 (`12 min`), and `/video` Scene 8 (`12 minutes earlier`, `2:14 AM` → `2:26 AM`). | Exact match |
| **B4** | PASS | Both `null` scenarios (`stable`, `sputum_cleared`) display `"n/a: CO₂ never rose in this scenario"` in pill/bar and `"n/a"` in `#demo-stat-lead-val` — never `0`. | Exact match |
| **C1** | PASS | Play/Pause toggled `⏸ Pause` → `▶ Play` → `⏸ Pause`; speed buttons `1x`/`4x`/`12x`, Restart, and clicking last timeline beat jumped cleanly; final states matched (`GREEN`, `CLEARING`, `NORMAL`, `108 DISPATCHED`). | Clean |
| **C2** | FAIL | Standby badge hidden (`true`), threshold label `"Alert Threshold (35%)"` matches `CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD = 0.35`, denied-permission test showed graceful message with `0` page errors. **However**, fake-device Start left status `"Microphone standby"` (`0.0%`) and speed button unchanged; `liveMic-BQKn7rA4.js` aborted once in network log. | Race condition in `initLazyLiveMic()`. |
| **C3** | PASS | Default: `4,200` avoided, `₹63.0 Cr`. Updated (`₹2,00,000`/adm, `₹10,000`/pt): `₹84.0 Cr` gross, `₹74.0 Cr` net. Zero/negative admission cost clamped to `₹0.0 Cr` (net `₹-10.0 Cr`), zero `NaN`/`Infinity`. | Clean arithmetic |
| **C4** | FAIL | With `₹2,00,000` × `4,200` = `₹84 Cr` gross and `₹10,000` × `10,000` = `₹10 Cr` investment: default `20%` deadweight = `₹6.72` (exact), `0%` = `₹8.40` (exact), blank unit cost = `—` + prompt. **Setting deadweight to `100` clamped at `max="80"` → `₹1.68` instead of `₹0.00`.** | Range input capped at `80`. |
| **C5** | FAIL | Toggle switches `document.documentElement.lang` to `"hi"` and translates hero title (`क्या हो अगर एक पहनने योग्य पैच...`). **73 visible English blocks (>3 words) remain in Hindi mode**, and language reverts to `"en"` after reload. | Missing `data-i18n` coverage & no `localStorage`. |
| **C6** | FAIL | A+ sets `data-text-size="large"` and High Contrast sets `data-contrast="high"` (both reset on reload). `svgsMissingLabel: 0`, `imgsMissingAlt: 0`. **8 of 10 `<canvas>` elements lack accessible names / `aria-hidden="true"`**. Lighthouse a11y = `86`. | See Section 4. |
| **C7** | PASS | All 10 Pitch Mode slides render cleanly (`1 / 10` through `10 / 10`), `ArrowRight`/`ArrowLeft` (`9 / 10`) and `Escape` (`overlayClosed: true`) work. Screenshots saved at `1920×1080` and `375×812`. Lead time matches `12 min`. | Clean |
| **C8** | PASS | `benchPresent: true`, `bmcBlockCount: 9`, `bmcHasHypotheses: true`, `sroiSteps: 6`, `startupNodes: 6`, `startupToExplore: true`. | Clean |
| **C9** | PASS | Clicking `#video-wrapper` mounts `<iframe src="/video?record=1" title="PulmoWarn Concept Animation">`; inline screenshot captured (`inline-video-player.png`). | Minor warning (`allowfullscreen`). |
| **D1** | PASS | `/video?record=1` hides `#controls` (`recordModeHidden: true`). All 11 scenes render with persistent corner honesty banner, 0 console/page/HTTP errors, and all 11 screenshots saved at `1920×1080`. | Clean |
| **D2** | PASS | Scene 4 renders live Three.js WebGL `<canvas>` (`hasWebGLCanvas: true`, `video-scene-04-device.png`). With WebGL disabled, `.device-3d-fallback` SVG renders cleanly with `0` page errors (`video-scene-04-svg-fallback.png`). | Clean |
| **D3** | PASS | `SRT[en]`: 11 cues, `endSec=245`, `issues=[]`. `SRT[hi]`: 11 cues, `endSec=245`, `issues=[]`. Scene 8 on-screen value `12 minutes earlier` (`2:14 AM` → `2:26 AM`) matches simulator. | Exact match |
| **D4** | NOT TESTED | No encoding corruption or broken glyphs detected in rendered screenshots, but linguistic quality of Hindi narration requires native speaker human review. | Flagged for team review. |
| **E1** | PASS | Zero horizontal overflow across all 5 viewports: `375×812` (`375/375`), `390×844` (`390/390`), `768×1024` (`768/768`), `1280×720` (`1280/1280`), `1920×1080` (`1920/1920`). Hamburger opens & closes (`true`) at `375`, `390`, `768`. | Screenshots captured |
| **E2** | FAIL | Mobile: **Perf `58`**, A11y `86`, Best Practices `100`, SEO `100` (`497.6 kB` transfer). Desktop: **Perf `93`**, A11y `86`, Best Practices `100`, SEO `100` (`497.7 kB` transfer). `three.module-iem2SIHs.js` (`722.86 kB` raw) is loaded on `/` as well as `/video`. | Mobile FID `1,490 ms`, main thread `7.5 s`. |
| **E3** | PASS | HTTP `200` on ALL endpoints: `/` (`text/html`), `/video` (`text/html`), `/video/` (`text/html`), `/LICENSE` (`application/octet-stream`), `/captions-en.srt` (`application/x-subrip`), `/captions-hi.srt` (`application/x-subrip`), GitHub repo (`200`), GitHub firmware folder (`200`). `check:links`: `17` checked, `0` broken. | Clean |
| **E4** | FAIL | `title`, `description`, `og:title`, `og:description`, `og:type`, `og:url`, `twitter:card`, `twitter:title` all present with updated `12 minutes` wording. **Missing `og:image`.** | Minor share-preview gap. |
| **F1** | FAIL | `docs/ARCHITECTURE.md` still contains `"Qi wireless charging"` and `"Nordic Semiconductor nRF5340 / STM32WB55"`. `README.md` still says `"over 20 unit tests"` and `"24 test cases passing"`. (`docs/references.md` `"116"` is inside DOI `10.1164/...`, benign; `docs/ARCHITECTURE.md` `"$0"` is LaTeX `$0.35$`, benign.) | Zero `[TODO` matches in docs. |
| **F2** | PASS | `CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD = 0.35`; `firmware/PulmoWarn_ESP32/PulmoWarn_ESP32.ino` has `RATIO_THRESHOLD = 0.35f`. Starter sketch is clearly labelled bench demo awaiting I2S/SCD41 drivers. | Matches config |
| **F3** | PASS | `README.md`, `docs/AI_USE_DISCLOSURE.md`, and `index.html` footer all disclose `30%`, `Google Antigravity`, `NotebookLM`, `Claude`, and team's own concept/paper. | Consistent |
| **F4** | FAIL | `npm audit --omit=dev`: **`found 0 vulnerabilities`**. Full `npm audit`: **4 dev-only** (`nanoid` high, `postcss` high, `source-map-js` high, `vite` critical). | Dev-only; 0 runtime exposure. |

---

## 4. Detailed Findings & Suggested Fix Prompts (Read-Only)

### 1. [CRITICAL] `C2` — Live Mic Lazy-Load Race Condition
- **Repro**: Scroll `#live-mic-section` into view and click `#live-mic-toggle-btn` within ~500 ms.
- **Expected**: Mic starts, status updates to `"Listening live"`, ratio/confidence meters animate, and Demo Speed button toggles.
- **Actual**: Status stayed `"Microphone standby · Click Start to analyze acoustics"`, ratio `0.0%`, Demo Speed button stayed `"⚡ Demo Speed (10s = 3 min)"`.
- **Likely Location**: `src/main.js` lines 88–115 (`loaded = true` is set synchronously before `await import('./liveMic.js')` resolves).
- **Suggested Fix Prompt**: *"In `src/main.js`, store the in-flight dynamic import promise (`let loadPromise = null`) in `initLazyLiveMic()` instead of a synchronous boolean, await `loadPromise` inside the `#live-mic-toggle-btn` click handler before calling `window.PW_LIVE_MIC.start()`, and ensure listeners are attached once without double-toggling. Add a Playwright test in `scripts/smoke.mjs` using `--use-fake-device-for-media-stream` that verifies Start and Demo Speed toggle work."*

### 2. [CRITICAL] `B1` — Leftover `"₹0 cost"` in Scenario 2 Beat Title
- **Repro**: Click Scenario 2 (`sputum_cleared`) and inspect the 5th timeline beat (`2:30 AM`).
- **Expected**: Qualitative wording (`"No hospital visit in this simulated scenario"`), matching the honesty pass.
- **Actual**: `"2:30 AM Airway clear — Crisis averted at ₹0 cost"`.
- **Likely Location**: `src/scenarios.js` around line 110.
- **Suggested Fix Prompt**: *"In `src/scenarios.js`, replace `'Airway clear — Crisis averted at ₹0 cost'` with `'Airway clear — No hospital visit in this simulated scenario'`, then re-run `npm test` and confirm zero `₹0` cost claims remain in `src/`."*

### 3. [MAJOR] `C4` — SROI Deadweight Slider Capped at `80%`
- **Repro**: Set `#sroi-input-deadweight` to `100` in the SROI section.
- **Expected**: `₹0.00` social value ratio when deadweight is `100%`.
- **Actual**: HTML `<input type="range" max="80">` clamped `100` to `80`, yielding `₹1.68`.
- **Likely Location**: `index.html` (`#sroi-input-deadweight`).
- **Suggested Fix Prompt**: *"In `index.html`, change `max="80"` to `max="100"` on `#sroi-input-deadweight` so users and tests can evaluate 100% deadweight (`₹0.00` SROI ratio). Keep default `20%`."*

### 4. [MAJOR] `C5` — Incomplete Hindi Coverage & Non-Persistent Settings
- **Repro**: Toggle `🇮🇳 हिंदी`, scan visible text blocks, then reload the page. Also toggle `A+` and High Contrast and reload.
- **Expected**: Minimal untranslated English blocks and persisted language/a11y preferences.
- **Actual**: `73` visible English blocks (>3 words) remain untranslated; `lang`, `data-text-size`, and `data-contrast` reset on reload.
- **Likely Location**: `index.html` (missing `data-i18n` on Solution/Problem/Demo body copy) and `src/i18n.js` / `src/main.js` (no `localStorage` persistence).
- **Suggested Fix Prompt**: *"Persist language (`lang`), `data-text-size`, and `data-contrast` in `localStorage` in `src/i18n.js` and `src/main.js`, and add `data-i18n` keys + Hindi translations for the remaining Problem, Solution, Simulation, and outcome card copy in `index.html` and `src/i18n.js`."*

### 5. [MAJOR] `C6` — Missing Canvas Labels & Lighthouse Accessibility Audits (86)
- **Repro**: Run Lighthouse accessibility audit and inspect `<canvas>` attributes on `/`.
- **Expected**: All decorative canvases have `aria-hidden="true"`, informative canvases have `role="img"` + `aria-label`, and Lighthouse a11y ≥ 95.
- **Actual**: 8 canvases lack `aria-label`/`aria-hidden`; Lighthouse flags `aria-required-children`, `color-contrast`, `heading-order`, and `label-content-name-mismatch`.
- **Likely Location**: `index.html` (canvases, `.scenario-tab-bar` `role="tablist"` missing `role="tab"` on buttons, low-contrast `#475569`/`#64748B` labels, skipped heading levels).
- **Suggested Fix Prompt**: *"In `index.html`, add `role="tab"` to `.scenario-tab-btn` elements, add `aria-hidden="true"` to decorative canvases and `role="img" aria-label="..."` to data canvases, lighten `#475569`/`#64748B` body text to `#94A3B8` for WCAG AA contrast, and fix heading hierarchy so Lighthouse Accessibility reaches ≥ 95."*

### 6. [MAJOR] `E2` — Mobile Lighthouse Performance `58` & Three.js Loaded on `/`
- **Repro**: Run Lighthouse mobile preset on `/`.
- **Expected**: Lightweight initial bundle (`three.module` lazy-loaded only on `/video` or below the fold).
- **Actual**: Mobile Performance `58` (Max Potential FID `1,490 ms`, main thread `7.5 s`, JS bootup `2.2 s`).
- **Likely Location**: `src/main.js` line 1 (`import * as THREE from 'three';`).
- **Suggested Fix Prompt**: *"Convert `src/main.js` to lazy-import `three` inside `initThreeJS()` via `IntersectionObserver` (or replace the decorative homepage box with CSS/SVG), and remove redundant particle/waveform loops when off-screen to improve mobile Lighthouse Performance above 85."*

### 7. [MINOR] `F1` — Stale Hardware & Test Count Text in Docs
- **Repro**: Search `docs/ARCHITECTURE.md` and `README.md` for `Qi wireless`, `nRF5340`, `over 20 unit tests`.
- **Expected**: Consistent USB-C Li-Po, generic ARM Cortex-M4 class MCU, and `35` automated tests.
- **Actual**: `docs/ARCHITECTURE.md` still lists `"Qi wireless charging"` and `"Nordic Semiconductor nRF5340 / STM32WB55"`; `README.md` says `"over 20 unit tests"`.
- **Suggested Fix Prompt**: *"Update `docs/ARCHITECTURE.md` to replace Qi wireless charging with Rechargeable Li-Po (USB-C) and Nordic nRF5340 with Low-power MCU (target: ARM Cortex-M4 class). Update `README.md` test counts to reflect 35 total Vitest tests across 4 files."*

### 8. [MINOR] `E4` — Missing `og:image` & iframe `allowfullscreen` Console Warning
- **Repro**: Inspect `<head>` meta tags and click the inline demo video panel.
- **Expected**: `og:image` present for social previews; clean console with no iframe attribute warning.
- **Actual**: No `og:image` meta tag; console warns `"Allow attribute will take precedence over 'allowfullscreen'."`
- **Likely Location**: `index.html` `<head>` and `playVideo()` inline iframe template.
- **Suggested Fix Prompt**: *"Add an `og:image` social preview PNG in `public/` and reference it via `<meta property="og:image">`, and remove the redundant `allowfullscreen` attribute on the injected `/video?record=1` iframe since `allow="autoplay; fullscreen"` is already set."*

### 9. [MINOR] `F4` — Dev-Only `npm audit` Advisories
- **Repro**: Run `npm audit` (compare with `npm audit --omit=dev`).
- **Expected**: Clean audit where possible.
- **Actual**: `0` runtime vulnerabilities (`--omit=dev`), `4` dev-only (`nanoid`, `postcss`, `source-map-js` high; `vite` critical).
- **Suggested Fix Prompt**: *"Review and run `npm audit fix` on a separate branch, re-run `npm test && npm run build && npm run check:links && npm run smoke` to confirm compatibility before merging."*

---

## 5. Raw Artefacts

- **Screenshots** (`docs/screenshots/verification/`):
  - `home-desktop-1280x720.png`, `home-hindi-1280x720.png`, `inline-video-player.png`
  - `scenario-1.png` … `scenario-4.png`
  - `pitch-slide-01-1920x1080.png` … `pitch-slide-10-1920x1080.png`, `pitch-slide-01-375x812.png`
  - `video-scene-01-hook.png` … `video-scene-11-close.png`, `video-scene-04-svg-fallback.png`
  - `resp-375x812-hero.png`, `resp-375x812-demo.png`, `resp-375x812-impact.png`, `resp-375x812-sroi.png`, `resp-375x812-footer.png`
  - `resp-390x844-hero.png`, `resp-768x1024-hero.png`, `resp-1280x720-hero.png`
  - `resp-1920x1080-hero.png`, `resp-1920x1080-demo.png`, `resp-1920x1080-impact.png`, `resp-1920x1080-sroi.png`, `resp-1920x1080-footer.png`
- **Local Scratch Artefacts** (outside repo):
  - `C:\Users\anmol\.gemini\antigravity\brain\f4f22f18-8702-41d2-9db0-ddfe1f85c4a4\scratch\qa_results.json`
  - `C:\Users\anmol\.gemini\antigravity\brain\f4f22f18-8702-41d2-9db0-ddfe1f85c4a4\scratch\lh-mobile.json`
  - `C:\Users\anmol\.gemini\antigravity\brain\f4f22f18-8702-41d2-9db0-ddfe1f85c4a4\scratch\lh-desktop.json`

---

## 6. Known Limits of This Verification

- Did **not** test a real physical microphone with real tracheal rhonchi audio recordings.
- Did **not** test on real iOS Safari or Android Chrome physical devices (Playwright Chromium emulation only).
- Did **not** test on real patient data or clinical hardware (ESP32-S3 / INMP441 / SCD41).
- Did **not** perform native-speaker editorial review of Hindi translations (`D4`).
- Did **not** verify third-party journal claims against paywalled PDF full texts.
