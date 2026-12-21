# PulmoWarn 2.0

A bilingual respiratory research demo for Team Error Trackors, VIPS New Delhi. This folder replaces the web demo in [AnmolGarg8/Pulmowarn](https://github.com/AnmolGarg8/Pulmowarn). It includes the original project files from main at commit 2931c49214b767cabaf76fce470bc26292fba936.

## Replace the existing site

1. Save any unfinished work in your current checkout. Create a branch such as `pulmowarn-v2` for a preview.
2. Extract the archive and open the folder containing this README and package.json. Copy its **contents** into the existing checkout at the same level as the old package.json. Include dotfiles such as .github and .nvmrc. Merge folders and replace matching files. Keep your original .git directory, environment files and any newer local work. No need to delete the repository or upload the ZIP itself.
3. Review the changed files in GitHub Desktop, commit and push the branch. Do not include node_modules or dist. Check that the new index.html and public/app.js appear at the repository root and under public respectively.
4. For Vercel, use the repository root, Vite, Node 24, npm run build and dist. This package includes vercel.json. Check the preview and merge the branch to deploy from main if your Vercel project tracks main.

## Local preview

Use Node 24. From this directory run these commands in a terminal.

```sh
npm ci
npm run dev
```

Open the local address Vite prints. For a quick preview without installing packages, double-click **public/PulmoWarn-Offline.html**. Do not double-click the root index.html. It expects a web server.

## Verify a production build

```sh
npm test
npm run build
npm run smoke
npm run check:links
npm run preview
```

The original video dynamically loads Three.js. Vite may report a chunk-size advisory for the video. The homepage does not load that module.

## Editing guide

- **index.html** is the 2.0 entry point. Vite copies the files in **public/** unchanged, so keep the six deferred scripts in order.
- **public/app.js** controls navigation, the homepage and the research calculator. **public/style.css** styles the interface.
- **public/monitor.js**, **public/lab.js**, **public/model.js** and **public/pitch.js** control the simulator, live lab, rotatable illustrations and pitch deck. **public/core.js** holds the synthetic values, serial parser and numerical functions.
- **public/assets/** contains the local images, fonts, licences and synthetic audio. Increase the cache version in **public/sw.js** after changing cached files.
- **video/** and **src/video/** retain the original concept animation at /video/. The original homepage and documentation are archived as **legacy.html** and **README-v1.md**. The production build only exposes the new homepage and original video. Original tests, firmware, data and research materials remain in the repository.
- **public/PulmoWarn-Offline.html** and **public/PulmoWarn-Source.zip** are standalone snapshots from the private 2.0 demo. They are separate from the Vite source and are not automatically regenerated. Their video link uses the original online demo. Use this full repository for GitHub.
- **firmware/PulmoWarn_ESP32/** contains the public starter sketch. Live lab expects your separate working V4.1 firmware. Keep your current board firmware for the USB demonstration.

## Credits

The original project by Anmol Garg, its scenario beats and synthetic clips are used under the MIT licence. See LICENSE. Manrope and Noto Sans Devanagari use the SIL Open Font License. The hero images are generated concept illustrations. The rotatable models are procedural sketches.
## Rehearsal

1. Use the hosted demo or double-click public/PulmoWarn-Offline.html in a modern browser. The standalone copy embeds the samples, scripts, fonts and images. External reading, contact and original video links need a network. Browser permissions can restrict USB and microphone use locally.
2. Click Pitch mode and select the 90-second tour. The left and right keys change slides. Escape exits the dialog or fullscreen. Click Simulator to open Rising CO₂. Select 2:14 AM, then 2:26 AM. This 12-minute gap is a scripted comparison only.
3. In Live lab, choose Sample audio and Play sample. The low-frequency example loops. Compare it with Baseline breath, then stop. Use modest volume. Browser matching uses an 8-second demonstration threshold. No patient data is needed.
4. To connect an ESP32 with the existing PulmoWarn_V4_1 sketch, close Arduino Serial Monitor, open the hosted app in desktop Chrome or Edge, choose Live lab, ESP32 via USB, Connect ESP32 and select the board. The app reads 23-field CSV at 115200 baud. If the board resets on connection, allow it to complete its quiet startup. Use your known V4.1 test clip. The supplied browser samples were not calibrated to trigger your physical board. No serial commands are sent.
5. Export readings before leaving Live lab or changing input. The temporary rolling log holds up to 18,000 rows. The app does not upload or persist raw audio. Only theme and language preferences are saved.

## Scope

The ESP32 is acoustic only. The Web Audio calculation differs from the V4.1 detector. Scenario samples are interpolated between selected beats and the alert transitions are scripted. The projections, patch and caregiver messages illustrate a proposal. This is not a clinical device. No emergency service, patient monitoring, clinical validation or caregiver notification system is connected.
