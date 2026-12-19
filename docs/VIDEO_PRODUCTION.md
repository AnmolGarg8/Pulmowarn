# PulmoWarn Concept Animation — Video Production Guide

This guide explains how to screen-record, narrate, edit, and customize the self-contained explainer page at **`/video`** (total duration: **4:05**, 245 seconds).

---

## 1. Local & Live URLs

- **Local dev**: `npm run dev` → open `http://localhost:5173/video` (or `http://localhost:5173/video?record=1`)
- **Production (Vercel)**: `https://pulmocare-flame.vercel.app/video?record=1`

Adding **`?record=1`** hides the playback controls bar and starts playback automatically on load.

---

## 2. How to Record at 1920×1080 (Clean Capture)

1. Set your display resolution to **1920×1080** at 100% scaling (recommended).
2. Open Chrome (or Edge) in a clean window and navigate to:
   `http://localhost:5173/video?record=1`
3. Press **`F11`** to enter fullscreen so browser tabs and address bar are hidden.
4. Refresh (`F5`) once your recorder is ready:
   - **Windows Game Bar (`Win + G`)**: Click **Record** (captures full window as MP4 at 1080p).
   - **OBS Studio (recommended)**:
     - Add **Window Capture** (Chrome) or **Display Capture** at `1920×1080`, `30 fps` or `60 fps`.
     - Recording format: **MKV** (remux to **MP4** after recording via *File → Remux Recordings*).
     - Mute system mic unless recording voice-over simultaneously.
5. Let the animation run through **4:05** (ends cleanly on the Close scene). Stop recording and trim the first 0.5 s / last 1 s if needed.

---

## 3. Adding Voice-Over & Subtitles

- **Quick preview**: Toggle **Narration: On** in the player controls (uses your browser's built-in Web Speech API, off by default).
- **Professional voice-over**:
  1. Open `public/captions-en.srt` or `public/captions-hi.srt` to read each scene's timed narration line.
  2. Record your voice-over per scene (e.g., in Audacity or CapCut / DaVinci Resolve).
  3. Import the recorded MP4 (`?record=1`) and your audio track into your editor (DaVinci Resolve / CapCut / Premiere Pro).
  4. Optionally toggle **CC: Off** before recording if you prefer importing `public/captions-en.srt` / `public/captions-hi.srt` as styled editor captions (or uploading them to YouTube).
- **Export settings**: H.264 `.mp4`, `1920×1080`, `30 fps`, 8–12 Mbps video bitrate, AAC 48 kHz 192 kbps stereo audio.

---

## 4. Where to Edit Text, Timings & Visuals

| What to change | File |
|---|---|
| Scene durations, start/end times, EN/HI captions | `src/video/timeline.js` |
| Lead-time simulation logic & scenario inputs | `src/core/simulator.js`, `src/scenarios.js` |
| Thresholds (`0.35`, `3 min`, `+15%`, `+30%`, `5 min`) | `src/core/config.js` |
| Scenes 1–5 (Hook, Problem, Gap, 3D Host, Layer 0) | `src/video/scenes/part1.js` |
| Scene 4 3D orbiting/exploded throat patch | `src/video/scenes/device3d.js` |
| Scenes 6–11 (First Alert, Safety Net, Lead Time, Scale, Roadmap, Close) | `src/video/scenes/part2.js` |
| Flat-vector Rajan, Priya, Alert Ladder, India map, Logo SVGs | `src/video/scenes/characters.js` |
| Colours, Times New Roman typography, caption size, record mode | `src/video/style.css` |

After editing `src/video/timeline.js`, regenerate the `.srt` files and re-run `npm test` to confirm scene durations still sum to `MASTER_DURATION_SEC`.

> **Honesty reminder**: Keep the persistent corner label visible (`CONCEPT ANIMATION — illustrates the planned product. Not real footage. Not clinically validated.`) and keep the closing disclaimer stating that Rajan and Priya are fictional.
