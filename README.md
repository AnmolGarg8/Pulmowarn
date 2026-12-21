<p align="center">
  <img src="public/assets/lungs.webp" width="285" alt="Illustration of the bronchial tree inside a pair of lungs">
</p>

<h1 align="center">PulmoWarn 1.0</h1>

<p align="center"><strong>Can a change in airway sound give an earlier warning than a rise in CO₂?</strong></p>

<p align="center">
  <a href="https://pulmocare-flame.vercel.app/"><strong>Open the live demo</strong></a> ·
  <a href="https://pulmocare-flame.vercel.app/#pitch">90-second pitch</a> ·
  <a href="https://pulmocare-flame.vercel.app/#simulation">Simulator</a> ·
  <a href="https://pulmocare-flame.vercel.app/#lab">Live lab</a> ·
  <a href="https://pulmocare-flame.vercel.app/video/">Concept animation</a>
</p>

<p align="center">
  <a href="https://github.com/AnmolGarg8/Pulmowarn/actions/workflows/ci.yml"><img src="https://github.com/AnmolGarg8/Pulmowarn/actions/workflows/ci.yml/badge.svg?branch=main" alt="Build and test status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-50e5c4" alt="MIT licence"></a>
  <img src="https://img.shields.io/badge/Interface-English%20%2F%20Hindi-3878b8" alt="English and Hindi interface">
</p>

PulmoWarn is a respiratory monitoring research prototype from **Team Error Trackors**. It pairs an ESP32 acoustic bench test with an interactive simulation of overnight breathing changes. The two parts let you investigate different questions. What can a microphone pick up? How would the timing of an alert change if a second sensor tracked CO₂?

> [!IMPORTANT]
> The bench prototype measures sound only. All CO₂ values and caregiver notifications are simulated. A sound match cannot confirm mucus, airway obstruction or disease. PulmoWarn has no clinical validation and must not guide patient care.

## Try it in under two minutes

No hardware, account or microphone permission is needed for this walkthrough.

1. **Compare two alerts.** Open the [overnight simulator](https://pulmocare-flame.vercel.app/#simulation) and select **Rising CO₂**. Click **2:14 AM Acoustic alert**, then **2:26 AM Dual alert**. Watch the two curves and the caregiver preview change together.
2. **Change the outcome.** Select **Early clearance** and jump to **2:18 AM Recovery**. The sound pattern subsides and the CO₂ alert never occurs. The other scenarios show stable sleep and an unanswered critical alert.
3. **Test the detector.** In [Live lab](https://pulmocare-flame.vercel.app/#lab), select **Sample audio**, choose **Low-frequency pattern** and press **Play sample** at a modest volume. Look for **Pattern matched** after eight seconds. Switch to **Baseline breath** or **Speech artefact** to compare the spectrum, then press **Stop**.

For a presentation, open [Pitch mode](https://pulmocare-flame.vercel.app/#pitch) and select **90s tour**. Use the left and right arrow keys to advance at your own pace. The [research page](https://pulmocare-flame.vercel.app/#research) includes an editable cost model with hypothetical assumptions.

## Where the 12 minutes come from

The **Rising CO₂** scenario follows Rajan through one fictional night. The simulator interpolates readings between the events defined in [public/core.js](public/core.js).

| Time | Low-frequency energy share | Simulated CO₂ | Event |
| --- | ---: | ---: | --- |
| 2:00 AM | 12% | 42.0 mmHg | Baseline |
| 2:11 AM | 44% | 43.0 mmHg | Sound pattern changes |
| 2:14 AM | 58% | 43.5 mmHg | Three minutes of sustained sound trigger the scripted local alert |
| 2:26 AM | 72% | 50.2 mmHg | Dual alert appears in the caregiver preview |
| 2:35 AM | 28% | 45.0 mmHg | Recovery begins |

**The 12-minute gap is the difference between two scripted timestamps.** Whether such a gap exists in real recordings, how often it occurs and how many false alarms it would produce remain open research questions.

## How the acoustic test works

| Input | Processing | What you see |
| --- | --- | --- |
| Synthetic WAV clips | Web Audio analyses the included recordings directly | Repeatable examples of baseline, low-frequency and speech sounds |
| Browser microphone | A three-second room check sets the noise floor before analysis | Frequency spectrum, energy share, peak frequency and elapsed match time |
| ESP32 over USB | The browser reads feature values and detector state from the V4.1 sketch | Signal level, band ratio, spectral centroid, hold time and board state |

The [browser analyser](public/lab.js) uses a 4,096-point fast Fourier transform. It divides the power in **100–300 Hz** by the power in **50–1,000 Hz**. A match requires at least **35%** of the power in the lower band, with signal level above the noise floor for **eight seconds**. A steady hum can also meet this rule.

The **three-minute** window belongs to the overnight story. The **eight-second** timer makes the acoustic test practical to demonstrate. The ESP32 uses its own feature checks, so its band ratio and the browser percentage are different quantities.

**Privacy.** The browser processes audio locally. It does not record or upload the raw sound. Use **Export CSV** before changing sources or leaving Live lab to keep a copy of the numerical readings.

## Connect the ESP32 bench prototype

The bench setup uses an ESP32 Dev Module, INMP441 I²S microphone, SSD1306 OLED, three LEDs and a passive buzzer.

> [!NOTE]
> The [firmware folder](firmware/PulmoWarn_ESP32/) contains an earlier ESP32-S3 starter sketch. The USB dashboard expects the separate **PulmoWarn V4.1** firmware and its 23-field CSV stream. Keep a working V4.1 board flashed as it is. The browser demo runs independently.

1. Connect the board with a USB data cable and close the Arduino Serial Monitor.
2. Open [Live lab](https://pulmocare-flame.vercel.app/#lab) in desktop Chrome or Edge. Select **ESP32 via USB**, then **Connect ESP32** and choose the board's serial port.
3. If the board restarts, keep the room quiet for about ten seconds. Check that the readings update before playing a known V4.1 test clip.

The connection reads at **115200 baud**. The dashboard sends no commands to the board. The bundled browser clips have not been calibrated for the physical microphone.

## Run locally

Use **Node.js 24** and npm. From a terminal, run the following commands.

```sh
git clone https://github.com/AnmolGarg8/Pulmowarn.git
cd Pulmowarn
npm ci
npm run dev
```

Open the local address printed by Vite. For an offline presentation, open [public/PulmoWarn-Offline.html](public/PulmoWarn-Offline.html) from the downloaded repository. The standalone file embeds the interface, fonts, images and sample audio. The external video and research links require a network connection.

### Test and deploy

```sh
npm test
npm run build
npm run smoke
npm run check:links
npm run preview
```

[GitHub Actions](.github/workflows/ci.yml) runs the tests, build and production checks on pull requests and pushes to `main`. [Vercel](vercel.json) builds from the repository root with `npm run build` and serves `dist/`.

<details>
<summary><strong>Where to make changes</strong></summary>

| File | Responsibility |
| --- | --- |
| [index.html](index.html) · [app.js](public/app.js) · [style.css](public/style.css) | Entry point, navigation, bilingual interface, research calculator and styling |
| [core.js](public/core.js) · [monitor.js](public/monitor.js) | Scenario values, event playback, charts, serial parsing and calculations |
| [lab.js](public/lab.js) | Web Audio, Web Serial and CSV export |
| [model.js](public/model.js) · [pitch.js](public/pitch.js) | Rotatable lung and wearable illustrations, presentation controls |
| [src/video/](src/video/) | Original concept animation |
| [tests/](tests/) · [demo-tests.cjs](scripts/demo-tests.cjs) | Original project tests and web demo checks |

Vite copies `public/` unchanged. Preserve the deferred script order in `index.html` and update the cache version in [sw.js](public/sw.js) when changing cached files. Run `node scripts/build-downloads.mjs` to regenerate the standalone offline HTML and source ZIP snapshots.

</details>

## Team

**Error Trackors** · Hack for Social Cause 2027 · Delhi · `HSC|DL|00087`

| Contributor | Role | Institution |
| --- | --- | --- |
| Anmol Garg | Team lead and prototype development | VIPS, New Delhi |
| Tanush Yadav | Hardware and software integration | VIPS, New Delhi |
| Trisha Garg | Research and prototype testing | IGDTUW, Delhi |

The lung and patch artwork consists of AI-generated concept illustrations. The interactive 3D models are procedural sketches. The audio samples are synthetic.

[Research references](docs/references.md) · [Sample data](data/sample/) · [Original project notes](README-v1.md) · [MIT licence](LICENSE)
