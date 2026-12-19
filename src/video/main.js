import { SCENES, MASTER_DURATION_SEC, formatTime, getSceneAtTime, getSimulationFacts } from './timeline.js';
import {
  renderHookScene,
  renderProblemScene,
  updateProblemScene,
  renderGapScene,
  updateGapScene,
  renderDeviceScene,
  updateDeviceLabels,
  renderLayer0Scene,
  updateLayer0Scene,
} from './scenes/part1.js';
import {
  renderFirstAlertScene,
  updateFirstAlertScene,
  renderSafetyNetScene,
  updateSafetyNetScene,
  renderLeadTimeScene,
  renderScaleScene,
  renderRoadmapScene,
  renderCloseScene,
} from './scenes/part2.js';
import { Device3DController } from './scenes/device3d.js';

const params = new URLSearchParams(window.location.search);
const isRecordMode = params.get('record') === '1';
if (isRecordMode) document.body.classList.add('record-mode');

const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const facts = getSimulationFacts();

const stageEl = document.getElementById('stage');
const stageWrap = document.getElementById('stage-wrap');
const sceneHost = document.getElementById('scene-host');
const captionBar = document.getElementById('caption-bar');
const captionText = document.getElementById('caption-text');
const btnPlay = document.getElementById('btn-play');
const btnRestart = document.getElementById('btn-restart');
const btnCaptions = document.getElementById('btn-captions');
const btnLang = document.getElementById('btn-lang');
const btnNarration = document.getElementById('btn-narration');
const scrubber = document.getElementById('scrubber');
const sceneSelect = document.getElementById('scene-select');
const speedSelect = document.getElementById('speed-select');
const timeReadout = document.getElementById('time-readout');

const device3d = new Device3DController();

let currentTime = 0;
let playing = isRecordMode ? true : !prefersReducedMotion;
let speed = 1;
let showCaptions = true;
let lang = 'en';
let narrationEnabled = false;
let activeSceneId = null;
let lastFrameTs = null;
let lastSpokenSceneId = null;

function scaleStage() {
  const rect = stageWrap.getBoundingClientRect();
  const s = Math.min(rect.width / 1280, rect.height / 720);
  stageEl.style.transform = `scale(${Math.max(0.2, s)})`;
}
window.addEventListener('resize', scaleStage);
scaleStage();

// Populate scene selector
SCENES.forEach(sc => {
  const opt = document.createElement('option');
  opt.value = String(sc.start);
  opt.textContent = `${sc.number}. ${sc.title} (${formatTime(sc.start)})`;
  sceneSelect.appendChild(opt);
});

function renderSceneMarkup(scene) {
  switch (scene.id) {
    case 'hook': return renderHookScene();
    case 'problem': return renderProblemScene();
    case 'gap': return renderGapScene();
    case 'device': return renderDeviceScene();
    case 'layer0': return renderLayer0Scene(facts);
    case 'firstAlert': return renderFirstAlertScene();
    case 'safetyNet': return renderSafetyNetScene(facts);
    case 'leadTime': return renderLeadTimeScene(facts);
    case 'scale': return renderScaleScene();
    case 'roadmap': return renderRoadmapScene();
    case 'close': return renderCloseScene();
    default: return renderHookScene();
  }
}

function speakCaption(scene) {
  if (!narrationEnabled || !('speechSynthesis' in window)) return;
  if (lastSpokenSceneId === scene.id) return;
  lastSpokenSceneId = scene.id;
  window.speechSynthesis.cancel();
  const text = lang === 'hi' ? scene.captionHi : scene.captionEn;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  utter.rate = Math.min(1.3, 0.96 * speed);
  window.speechSynthesis.speak(utter);
}

function updateCaptions(scene) {
  captionBar.style.display = showCaptions ? 'block' : 'none';
  captionText.textContent = lang === 'hi' ? scene.captionHi : scene.captionEn;
}

function mountScene(scene) {
  if (activeSceneId === scene.id) return;
  activeSceneId = scene.id;
  sceneHost.innerHTML = renderSceneMarkup(scene);
  sceneSelect.value = String(scene.start);
  updateCaptions(scene);
  if (scene.id === 'device') {
    const host = document.getElementById('vid-3d-host');
    if (host) device3d.mount(host);
  }
  if (playing) speakCaption(scene);
}

function updateFrame(sec) {
  const scene = getSceneAtTime(sec);
  mountScene(scene);

  const localP = Math.max(0, Math.min(1, (sec - scene.start) / scene.duration));
  switch (scene.id) {
    case 'problem': updateProblemScene(localP); break;
    case 'gap': updateGapScene(localP); break;
    case 'device':
      device3d.update(localP);
      updateDeviceLabels(localP);
      break;
    case 'layer0': updateLayer0Scene(localP, facts); break;
    case 'firstAlert': updateFirstAlertScene(localP); break;
    case 'safetyNet': updateSafetyNetScene(localP); break;
    default: break;
  }

  scrubber.value = String(sec);
  timeReadout.textContent = `${formatTime(sec)} / ${formatTime(MASTER_DURATION_SEC)}`;
}

function tick(ts) {
  if (lastFrameTs == null) lastFrameTs = ts;
  const dt = (ts - lastFrameTs) / 1000;
  lastFrameTs = ts;

  if (playing) {
    currentTime += dt * speed;
    if (currentTime >= MASTER_DURATION_SEC) {
      currentTime = MASTER_DURATION_SEC;
      playing = false;
      btnPlay.textContent = '▶ Play';
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
    updateFrame(currentTime);
  }
  requestAnimationFrame(tick);
}

// Controls wiring
btnPlay.addEventListener('click', () => {
  if (currentTime >= MASTER_DURATION_SEC) currentTime = 0;
  playing = !playing;
  btnPlay.textContent = playing ? '⏸ Pause' : '▶ Play';
  lastFrameTs = null;
  if (playing) {
    const scene = getSceneAtTime(currentTime);
    lastSpokenSceneId = null;
    speakCaption(scene);
  } else if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
});

btnRestart.addEventListener('click', () => {
  currentTime = 0;
  lastSpokenSceneId = null;
  playing = true;
  btnPlay.textContent = '⏸ Pause';
  lastFrameTs = null;
  updateFrame(0);
  speakCaption(SCENES[0]);
});

scrubber.addEventListener('input', () => {
  currentTime = Number(scrubber.value);
  lastSpokenSceneId = null;
  updateFrame(currentTime);
});

sceneSelect.addEventListener('change', () => {
  currentTime = Number(sceneSelect.value);
  lastSpokenSceneId = null;
  updateFrame(currentTime);
  if (playing) speakCaption(getSceneAtTime(currentTime));
});

speedSelect.addEventListener('change', () => {
  speed = Number(speedSelect.value);
});

btnCaptions.addEventListener('click', () => {
  showCaptions = !showCaptions;
  btnCaptions.textContent = showCaptions ? 'CC: On' : 'CC: Off';
  btnCaptions.classList.toggle('active', showCaptions);
  updateCaptions(getSceneAtTime(currentTime));
});

btnLang.addEventListener('click', () => {
  lang = lang === 'en' ? 'hi' : 'en';
  btnLang.textContent = lang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN';
  lastSpokenSceneId = null;
  updateCaptions(getSceneAtTime(currentTime));
  if (playing) speakCaption(getSceneAtTime(currentTime));
});

btnNarration.addEventListener('click', () => {
  narrationEnabled = !narrationEnabled;
  btnNarration.textContent = narrationEnabled ? '🔊 Narration: On' : '🔊 Narration: Off';
  btnNarration.classList.toggle('active', narrationEnabled);
  lastSpokenSceneId = null;
  if (narrationEnabled && playing) speakCaption(getSceneAtTime(currentTime));
  else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
});

// Keyboard shortcuts
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.key === ' ') {
    e.preventDefault();
    btnPlay.click();
  } else if (e.key === 'ArrowRight') {
    currentTime = Math.min(MASTER_DURATION_SEC, currentTime + 5);
    updateFrame(currentTime);
  } else if (e.key === 'ArrowLeft') {
    currentTime = Math.max(0, currentTime - 5);
    updateFrame(currentTime);
  }
});

// Initial render
btnPlay.textContent = playing ? '⏸ Pause' : '▶ Play';
updateFrame(0);
requestAnimationFrame(tick);
