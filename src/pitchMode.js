import { CONFIG } from './core/config.js';
import { SCENARIOS } from './scenarios.js';
import { simulateScenario } from './core/simulator.js';

const simList = SCENARIOS.map(sc => simulateScenario(sc));
const leadSim = simList.find(s => s.computedLeadTimeMinutes !== null) || simList[0];
const leadTime = leadSim.computedLeadTimeMinutes;
const leadBig = leadTime !== null ? `${leadTime} min` : 'n/a';
const leadSub = leadTime !== null
  ? `In our simulated scenario, the first alert comes ${leadTime} minutes before a CO2-only device would alert.`
  : 'n/a: CO₂ never rose in this scenario';
const ratioPct = Math.round(CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD * 100);
const sustainedMin = Math.round((CONFIG.ACOUSTIC.MIN_CONSECUTIVE_FRAMES_SUSTAINED * CONFIG.ACOUSTIC.FRAME_DURATION_SEC) / 60);

const SLIDES = [
  {
    kicker: '01 · HOOK',
    title: 'What if a wearable patch could warn you earlier than a CO₂ monitor?',
    big: leadBig,
    sub: leadSub,
    note: 'PulmoWarn · Hack for Social Cause 2027 · Team Error Trackors (HSC|DL|00087, Delhi)'
  },
  {
    kicker: '02 · PROBLEM',
    title: 'India’s unseen respiratory burden',
    big: '55.3M',
    sub: 'Estimated COPD cases in India (Sinha et al., Lancet Global Health 2018). ~8.4 lakh annual deaths (Salvi et al., Respirology 2018).',
    note: '53.7% of COPD DALYs in India attributed to air pollution.'
  },
  {
    kicker: '03 · DETERIORATION CHAIN (ILLUSTRATIVE)',
    title: 'From silent mucus pooling to crisis',
    custom: 'chain',
    note: 'Illustrative timeline (not measured patient data).'
  },
  {
    kicker: '04 · THE GAP',
    title: 'Why current home monitors miss the first step',
    custom: 'gap',
    note: 'Clinical tcPCO₂ monitors cost USD 10,000+ (~₹8 lakh+), as cited in Garg A. research paper (preprint).'
  },
  {
    kicker: '05 · PRODUCT & ALERT LADDER',
    title: 'Cause + Consequence dual-layer sensing',
    custom: 'ladder',
    note: `Thresholds from src/core/config.js · Rhonchi ratio ≥ ${ratioPct}% (${CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD}) for ${sustainedMin} min.`
  },
  {
    kicker: '06 · SIMULATED SCENARIO',
    title: 'Overnight deterioration vs early interception',
    custom: 'scenario',
    note: 'SYNTHETIC / FOR DEMO · Computed by src/core/simulator.js.'
  },
  {
    kicker: '07 · BENCH PROTOTYPE',
    title: 'Bench proof of concept — in progress',
    custom: 'bench',
    note: 'ESP32-S3 + INMP441 mic + OLED + WS2812B 8-LED + buzzer + optional SCD41 CO₂ sensor.'
  },
  {
    kicker: '08 · IMPACT & SROI (ILLUSTRATIVE)',
    title: 'Adjustable cohort assumptions, transparent math',
    custom: 'impact',
    note: 'Illustrative estimates only — to be validated in a clinical pilot.'
  },
  {
    kicker: '09 · BUSINESS MODEL (HYPOTHESES)',
    title: 'Affordable home & hospital-discharge model',
    custom: 'business',
    note: 'Target retail price: under ₹15,000 (design goal, to be validated). No prices stated for subscriptions.'
  },
  {
    kicker: '10 · ROADMAP & ASK',
    title: 'From bench PoC to clinical pilot',
    custom: 'roadmap',
    note: 'Seeking clinical mentor & hospital pilot partner (n=30–40) · anmol.garg@vips.edu'
  }
];

function renderSlideBody(slide) {
  if (slide.custom === 'chain') {
    return `
      <div class="pm-flow">
        <div class="pm-node"><span>1</span><strong>Sputum Pools</strong><small>Layer 0 window</small></div>
        <div class="pm-arrow">→</div>
        <div class="pm-node"><span>2</span><strong>Airway Blocked</strong><small>Rhonchi 100–300 Hz</small></div>
        <div class="pm-arrow">→</div>
        <div class="pm-node"><span>3</span><strong>CO₂ Rises</strong><small>Layer 1 (+${CONFIG.CO2.LAYER_1_THRESHOLD_PCT}%)</small></div>
        <div class="pm-arrow">→</div>
        <div class="pm-node pm-node-red"><span>4</span><strong>Hypercapnic Crisis</strong><small>Layer 2 (&gt;${CONFIG.CO2.LAYER_2_THRESHOLD_PCT}%)</small></div>
      </div>`;
  }
  if (slide.custom === 'gap') {
    return `
      <div class="pm-grid-2">
        <div class="pm-card"><h3>Pulse Oximeter</h3><p>Tracks SpO₂ only. Blind to rising CO₂ and sputum pooling.</p><span class="pm-pill pm-red">Late / False Reassurance</span></div>
        <div class="pm-card"><h3>Clinical tcPCO₂ Monitor</h3><p>Accurate, but USD 10,000+ (~₹8 lakh+) &amp; ICU-bound.</p><span class="pm-pill pm-amber">Too Costly for Home</span></div>
        <div class="pm-card pm-card-accent pm-span-2"><h3>PulmoWarn (Prototype)</h3><p>Combines 100–300 Hz acoustic rhonchi sensing (cause) with CO₂ trending (consequence). Target retail under ₹15,000.</p><span class="pm-pill pm-green">Earliest Warning (${leadBig} simulated)</span></div>
      </div>`;
  }
  if (slide.custom === 'ladder') {
    return `
      <div class="pm-ladder">
        <div class="pm-rung" style="border-color:#22C55E"><strong>GREEN</strong><span>Baseline normal · Quiet monitoring</span></div>
        <div class="pm-rung" style="border-color:#F59E0B"><strong>AMBER (L0)</strong><span>Rhonchi ratio ≥ ${CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD} for ${sustainedMin} min · Gentle haptic</span></div>
        <div class="pm-rung" style="border-color:#EAB308"><strong>YELLOW (L1)</strong><span>CO₂ ≥ +${CONFIG.CO2.LAYER_1_THRESHOLD_PCT}% for ${CONFIG.CO2.LAYER_1_PERSISTENCE_MINUTES} min · Caregiver alert</span></div>
        <div class="pm-rung" style="border-color:#F97316"><strong>ORANGE (L1+0)</strong><span>Sputum + CO₂ rising concurrently · Urgent alert</span></div>
        <div class="pm-rung" style="border-color:#EF4444"><strong>RED (L2)</strong><span>CO₂ &gt; +${CONFIG.CO2.LAYER_2_THRESHOLD_PCT}% or timeout · Siren + ${CONFIG.ALERTS.ESCALATION_TIMEOUT_MINUTES}-min escalation</span></div>
      </div>`;
  }
  if (slide.custom === 'scenario') {
    return `
      <div class="pm-grid-3">
        <div class="pm-card"><h3>2:14 AM</h3><p>Layer 0 AMBER fires on sustained rhonchi (CO₂ still near baseline 42.5 mmHg).</p><span class="pm-pill pm-amber">Haptic Prompt</span></div>
        <div class="pm-card"><h3>+${leadBig}</h3><p>${leadSub}</p><span class="pm-pill pm-green">Simulated Scenario</span></div>
        <div class="pm-card"><h3>2:30 AM</h3><p>Airway cleared at home in Scenario 2. No hospital visit in this scenario.</p><span class="pm-pill pm-green">Crisis Averted</span></div>
      </div>`;
  }
  if (slide.custom === 'bench') {
    return `
      <div class="pm-grid-2">
        <div class="pm-card"><h3>Real on Bench</h3><ul class="pm-list"><li>INMP441 microphone acoustic detection</li><li>Deterministic 5-state alert arbiter</li><li>OLED + WS2812B 8-LED ladder + buzzer</li></ul></div>
        <div class="pm-card"><h3>Simulated for Demo</h3><ul class="pm-list"><li>CO₂ (real only if SCD41 fitted)</li><li>Compressed demo timers (10s = 3 min)</li><li>Played-back synthetic rhonchi audio</li></ul></div>
      </div>`;
  }
  if (slide.custom === 'impact') {
    const patientsEl = document.getElementById('impact-val-patients');
    const avoidedEl = document.getElementById('impact-output-avoided');
    const savingsEl = document.getElementById('impact-output-savings');
    const sroiRatio = document.getElementById('sroi-ratio-value');
    return `
      <div class="pm-grid-3">
        <div class="pm-card"><div class="pm-kpi">${patientsEl ? patientsEl.textContent : '10,000'}</div><p>Patients covered (editable)</p></div>
        <div class="pm-card"><div class="pm-kpi">${avoidedEl ? avoidedEl.textContent : '4,200'}</div><p>Admissions avoided (illustrative)</p></div>
        <div class="pm-card"><div class="pm-kpi">${savingsEl ? savingsEl.textContent : '₹63.0 Cr'}</div><p>Est. savings · SROI ${sroiRatio ? sroiRatio.textContent : 'enter cost'}</p></div>
      </div>`;
  }
  if (slide.custom === 'business') {
    return `
      <div class="pm-grid-3">
        <div class="pm-card"><h3>Customers</h3><p>Families of elderly COPD patients, post-discharge programmes, state health programmes.</p></div>
        <div class="pm-card"><h3>Revenue (Hypothesis)</h3><p>Device sale/lease + monthly alert subscription; B2B &amp; government contracts.</p></div>
        <div class="pm-card"><h3>Partners (Target)</h3><p>Hospital pilot site, electronics manufacturer, incubator (target: IIT Delhi FITT).</p></div>
      </div>`;
  }
  if (slide.custom === 'roadmap') {
    return `
      <div class="pm-flow">
        <div class="pm-node"><span>P1</span><strong>Bench PoC</strong><small>Current</small></div>
        <div class="pm-arrow">→</div>
        <div class="pm-node"><span>P2</span><strong>ICBHI + MCU</strong><small>Target</small></div>
        <div class="pm-arrow">→</div>
        <div class="pm-node"><span>P3</span><strong>Pilot n=30–40</strong><small>Seeking site</small></div>
        <div class="pm-arrow">→</div>
        <div class="pm-node"><span>P4</span><strong>CDSCO</strong><small>MDR 2017</small></div>
        <div class="pm-arrow">→</div>
        <div class="pm-node"><span>P5</span><strong>State Rollout</strong><small>Target</small></div>
      </div>`;
  }
  return `
    <div class="pm-big">${slide.big}</div>
    <p class="pm-sub">${slide.sub}</p>
  `;
}

let overlay = null;
let current = 0;

function render() {
  if (!overlay) return;
  const slide = SLIDES[current];
  overlay.innerHTML = `
    <div class="pm-topbar">
      <div class="pm-brand">PulmoWarn · Pitch Mode</div>
      <div class="pm-counter">${current + 1} / ${SLIDES.length}</div>
      <button type="button" class="pm-close" id="pm-close-btn" aria-label="Exit Pitch Mode">Exit (Esc)</button>
    </div>
    <div class="pm-stage" role="region" aria-live="polite" aria-label="Slide ${current + 1} of ${SLIDES.length}">
      <div class="pm-kicker">${slide.kicker}</div>
      <h2 class="pm-title">${slide.title}</h2>
      <div class="pm-body">${renderSlideBody(slide)}</div>
      <p class="pm-note">${slide.note}</p>
    </div>
    <div class="pm-controls">
      <button type="button" class="pm-btn" id="pm-prev-btn" ${current === 0 ? 'disabled' : ''}>← Prev</button>
      <div class="pm-dots">${SLIDES.map((_, i) => `<button type="button" class="pm-dot ${i === current ? 'active' : ''}" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>`).join('')}</div>
      <button type="button" class="pm-btn" id="pm-next-btn" ${current === SLIDES.length - 1 ? 'disabled' : ''}>Next →</button>
    </div>
  `;
  overlay.querySelector('#pm-close-btn').addEventListener('click', closePitchMode);
  overlay.querySelector('#pm-prev-btn').addEventListener('click', prev);
  overlay.querySelector('#pm-next-btn').addEventListener('click', next);
  overlay.querySelectorAll('.pm-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      current = Number(btn.dataset.slide);
      render();
    });
  });
}

function next() {
  if (current < SLIDES.length - 1) {
    current++;
    render();
  }
}

function prev() {
  if (current > 0) {
    current--;
    render();
  }
}

function onKeyDown(e) {
  if (!overlay) return;
  if (e.key === 'ArrowRight' || e.key === ' ') {
    e.preventDefault();
    next();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    prev();
  } else if (e.key === 'Escape') {
    closePitchMode();
  }
}

export function openPitchMode() {
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'pitch-mode-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'PulmoWarn Pitch Deck');
    document.body.appendChild(overlay);
  }
  current = 0;
  document.body.style.overflow = 'hidden';
  window.addEventListener('keydown', onKeyDown);
  render();
}

export function closePitchMode() {
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
  document.body.style.overflow = '';
  window.removeEventListener('keydown', onKeyDown);
  if (window.location.hash === '#pitch') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}
