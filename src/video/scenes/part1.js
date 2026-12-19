import { COLORS, rajanSleepingSVG } from './characters.js';

/**
 * Scenes 1 to 5 renderers (inline SVG + CSS/Web Animations, pure progress-driven updates).
 */

export function renderHookScene() {
  return `
    <div class="scene-layer" data-scene="hook">
      <svg viewBox="0 0 1280 720" class="scene-svg" role="img" aria-label="Dark bedroom at night with Rajan sleeping at 2:00 AM">
        <defs>
          <radialGradient id="moonGlow" cx="78%" cy="22%" r="40%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#081424" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill="#071324"/>
        <rect width="1280" height="720" fill="url(#moonGlow)"/>

        <!-- Bedroom window with moon -->
        <rect x="870" y="96" width="240" height="220" rx="14" fill="#0C1E35" stroke="#1F497D" stroke-width="6"/>
        <line x1="990" y1="96" x2="990" y2="316" stroke="#1F497D" stroke-width="4"/>
        <line x1="870" y1="206" x2="1110" y2="206" stroke="#1F497D" stroke-width="4"/>
        <circle cx="932" cy="148" r="24" fill="#E2E8F0" opacity="0.88"/>
        <circle cx="942" cy="142" r="20" fill="#0C1E35"/>

        <!-- Wall clock 2:00 AM -->
        <g transform="translate(220, 175)">
          <circle r="68" fill="#0B1B30" stroke="#00C896" stroke-width="4"/>
          <line x1="0" y1="0" x2="0" y2="-46" stroke="#F8FAFC" stroke-width="5" stroke-linecap="round"/>
          <line x1="0" y1="0" x2="32" y2="-18" stroke="#F28C28" stroke-width="6" stroke-linecap="round"/>
          <circle r="5" fill="#00C896"/>
          <text y="102" text-anchor="middle" fill="#F8FAFC" font-family="Times New Roman, serif" font-size="28" font-weight="bold">2:00 AM</text>
        </g>

        <!-- Nightstand -->
        <rect x="92" y="470" width="84" height="140" rx="8" fill="#10253F" stroke="#1F497D" stroke-width="2"/>
        <rect x="114" y="495" width="40" height="12" rx="4" fill="#334155"/>

        ${rajanSleepingSVG()}

        <!-- Scene title subtly fading in -->
        <text x="640" y="135" text-anchor="middle" fill="#00C896" font-family="Times New Roman, serif" font-size="22" letter-spacing="4">TONIGHT · 2:00 AM</text>
        <text x="640" y="182" text-anchor="middle" fill="#F8FAFC" font-family="Times New Roman, serif" font-size="44" font-weight="bold">Silent Deterioration at Home</text>
      </svg>
    </div>
  `;
}

export function renderProblemScene() {
  const steps = [
    { n: '1', label: 'Sputum builds', color: COLORS.amber },
    { n: '2', label: 'Gas exchange falls', color: COLORS.yellow },
    { n: '3', label: 'CO₂ rises', color: COLORS.orange },
    { n: '4', label: 'Drowsiness', color: COLORS.red },
    { n: '5', label: 'ICU', color: COLORS.red },
  ];
  return `
    <div class="scene-layer" data-scene="problem">
      <div class="scene-pad">
        <div class="scene-eyebrow">THE PROBLEM IN INDIA</div>
        <h2 class="scene-heading">Millions live with COPD — and deterioration is silent at home</h2>

        <div class="kpi-row">
          <div class="kpi-box">
            <div class="kpi-num" id="vid-kpi-1">0</div>
            <div class="kpi-lbl">COPD patients in India</div>
            <div class="kpi-src">Sinha et al., Lancet Glob Health 2018</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-num" id="vid-kpi-2" style="color:#F28C28;">0</div>
            <div class="kpi-lbl">deaths per year (~approx.)</div>
            <div class="kpi-src">Salvi et al., Respirology</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-num" id="vid-kpi-3" style="color:#00C896;">0%</div>
            <div class="kpi-lbl">of global chronic respiratory burden</div>
            <div class="kpi-src">Sinha et al., Lancet Glob Health 2018</div>
          </div>
        </div>

        <div class="chain-row" id="vid-problem-chain">
          ${steps.map((s, i) => `
            <div class="chain-step" data-idx="${i}" style="border-top:5px solid ${s.color};opacity:0;transform:translateY(24px);">
              <span class="chain-step-num" style="color:${s.color};">Step ${s.n}</span>
              <strong>${s.label}</strong>
            </div>
            ${i < steps.length - 1 ? `<span class="chain-arrow" data-idx="${i}" style="opacity:0;">→</span>` : ''}
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

export function updateProblemScene(p) {
  const c = Math.min(1, p / 0.35);
  const ease = 1 - Math.pow(1 - c, 3);
  const k1 = document.getElementById('vid-kpi-1');
  const k2 = document.getElementById('vid-kpi-2');
  const k3 = document.getElementById('vid-kpi-3');
  if (k1) k1.textContent = `${(55.3 * ease).toFixed(1)} million`;
  if (k2) k2.textContent = `${(8.4 * ease).toFixed(1)} lakh`;
  if (k3) k3.textContent = `${Math.round(32 * ease)}%`;

  document.querySelectorAll('#vid-problem-chain .chain-step').forEach(el => {
    const idx = Number(el.dataset.idx);
    const t = Math.max(0, Math.min(1, (p - 0.32 - idx * 0.1) / 0.12));
    el.style.opacity = String(t);
    el.style.transform = `translateY(${(1 - t) * 24}px)`;
  });
  document.querySelectorAll('#vid-problem-chain .chain-arrow').forEach(el => {
    const idx = Number(el.dataset.idx);
    const t = Math.max(0, Math.min(1, (p - 0.37 - idx * 0.1) / 0.08));
    el.style.opacity = String(t);
  });
}

export function renderGapScene() {
  return `
    <div class="scene-layer" data-scene="gap">
      <div class="scene-pad">
        <div class="scene-eyebrow">THE GAP</div>
        <h2 class="scene-heading">Why current monitoring misses the first step</h2>
        <div class="gap-grid">
          <!-- Panel 1: Pulse Oximeter -->
          <div class="gap-card">
            <div class="gap-tag" style="color:#F59E0B;">● Pulse Oximeter</div>
            <svg viewBox="0 0 280 220" width="280" height="220" aria-label="Pulse oximeter showing 98 percent SpO2 while hidden CO2 rises">
              <rect x="30" y="20" width="220" height="106" rx="18" fill="#0B1B30" stroke="#38BDF8" stroke-width="3"/>
              <text x="140" y="60" text-anchor="middle" fill="#94A3B8" font-family="Times New Roman, serif" font-size="18">SpO₂</text>
              <text x="140" y="106" text-anchor="middle" fill="#22C55E" font-family="Times New Roman, serif" font-size="48" font-weight="bold">98%</text>
              <text x="140" y="156" text-anchor="middle" fill="#EF4444" font-family="Times New Roman, serif" font-size="17" font-weight="bold">Hidden CO₂ rising ▲</text>
              <rect x="44" y="172" width="192" height="22" rx="11" fill="#162A45"/>
              <rect id="vid-hidden-co2-bar" x="44" y="172" width="38" height="22" rx="11" fill="#EF4444"/>
            </svg>
            <p>Looks calm while CO₂ quietly climbs.</p>
          </div>

          <!-- Panel 2: Hospital CO2 Monitor -->
          <div class="gap-card">
            <div class="gap-tag" style="color:#F28C28;">◆ Hospital CO₂ Monitor</div>
            <svg viewBox="0 0 280 220" width="280" height="220" aria-label="Hospital transcutaneous CO2 monitor">
              <rect x="36" y="24" width="208" height="134" rx="14" fill="#1E293B" stroke="#F28C28" stroke-width="3"/>
              <rect x="54" y="42" width="172" height="74" rx="6" fill="#081424"/>
              <path d="M62 94 L92 94 L106 66 L124 98 L142 74 L164 74 L182 58 L218 58" stroke="#F28C28" stroke-width="3.5" fill="none"/>
              <rect x="112" y="158" width="56" height="22" fill="#475569"/>
              <rect x="76" y="180" width="128" height="14" rx="7" fill="#64748B"/>
            </svg>
            <p class="gap-highlight">₹8 lakh+, ICU only</p>
          </div>

          <!-- Panel 3: Empty bedside -->
          <div class="gap-card">
            <div class="gap-tag" style="color:#EF4444;">▲ Home Bedside</div>
            <svg viewBox="0 0 280 220" width="280" height="220" aria-label="Empty bedside table">
              <rect x="40" y="110" width="200" height="20" rx="6" fill="#1F497D"/>
              <rect x="60" y="130" width="160" height="70" rx="8" fill="#10253F" stroke="#1F497D" stroke-width="2"/>
              <circle cx="140" cy="68" r="34" fill="none" stroke="#94A3B8" stroke-width="3" stroke-dasharray="6,6"/>
              <text x="140" y="78" text-anchor="middle" fill="#94A3B8" font-family="Times New Roman, serif" font-size="36" font-weight="bold">?</text>
            </svg>
            <p class="gap-highlight" style="color:#F8FAFC;">Nothing listens for sputum</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function updateGapScene(p) {
  const bar = document.getElementById('vid-hidden-co2-bar');
  if (bar) {
    const w = 36 + Math.min(1, p * 1.15) * 154;
    bar.setAttribute('width', String(Math.round(w)));
  }
}

export function renderDeviceScene() {
  return `
    <div class="scene-layer" data-scene="device">
      <div class="scene-pad" style="padding-bottom:10px;">
        <div class="scene-eyebrow">THE DEVICE · CONCEPT 3D VIEW</div>
        <h2 class="scene-heading" style="margin-bottom:8px;">One small throat patch. Two sensing jobs.</h2>
        <div id="vid-3d-host" style="width:100%;height:420px;position:relative;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 50% 45%, #122947 0%, #081424 75%);border:1px solid rgba(0,200,150,0.22);"></div>
        <div id="vid-3d-labels" class="device-labels-row" style="opacity:0;">
          <span>● MEMS Microphone</span>
          <span>◆ CO₂ Sensor</span>
          <span>■ Low-Power Processor</span>
          <span>▮ Battery</span>
          <span>◉ BLE Radio</span>
        </div>
      </div>
    </div>
  `;
}

export function updateDeviceLabels(p) {
  const row = document.getElementById('vid-3d-labels');
  if (row) {
    row.style.opacity = String(Math.max(0, Math.min(1, (p - 0.35) / 0.25)));
  }
}

export function renderLayer0Scene(facts) {
  const bars = Array.from({ length: 24 }, (_, i) => {
    const hz = (i + 1) * 40;
    const isBand = hz >= facts.rhonchiLowHz && hz <= facts.rhonchiHighHz;
    return `<rect class="spec-bar" data-band="${isBand ? 1 : 0}" data-i="${i}" x="${100 + i * 32}" y="220" width="22" height="30" rx="4" fill="${isBand ? '#F28C28' : '#334155'}"/>`;
  }).join('');

  return `
    <div class="scene-layer" data-scene="layer0">
      <div class="scene-pad">
        <div class="scene-eyebrow">LAYER 0 · ACOUSTIC LISTENING</div>
        <h2 class="scene-heading">Listening for mucus before CO₂ rises</h2>
        <div class="layer0-layout">
          <svg viewBox="0 0 920 320" width="920" height="320" style="width:100%;height:auto;" aria-label="Waveform and spectrum highlighting 100 to 300 Hz rhonchi band">
            <rect x="0" y="0" width="920" height="320" rx="16" fill="#0B1B30" stroke="rgba(255,255,255,0.12)"/>
            <!-- Highlighted 100-300 Hz band zone -->
            <rect x="160" y="34" width="196" height="232" rx="8" fill="#F28C28" fill-opacity="0.14" stroke="#F28C28" stroke-width="2" stroke-dasharray="6,5"/>
            <text x="258" y="60" text-anchor="middle" fill="#F28C28" font-family="Times New Roman, serif" font-size="18" font-weight="bold">${facts.rhonchiLowHz}–${facts.rhonchiHighHz} Hz</text>
            ${bars}
            <text x="100" y="294" fill="#94A3B8" font-family="Times New Roman, serif" font-size="15">Low Hz</text>
            <text x="860" y="294" text-anchor="end" fill="#94A3B8" font-family="Times New Roman, serif" font-size="15">High Hz</text>
            <!-- Speech/movement ignored badge -->
            <g id="vid-noise-badge" opacity="0" transform="translate(560, 48)">
              <rect width="310" height="58" rx="12" fill="#1E293B" stroke="#F59E0B" stroke-width="2.5"/>
              <text x="155" y="26" text-anchor="middle" fill="#F59E0B" font-family="Times New Roman, serif" font-size="18" font-weight="bold">⏸ PAUSED</text>
              <text x="155" y="47" text-anchor="middle" fill="#E2E8F0" font-family="Times New Roman, serif" font-size="15">Speech / movement ignored</text>
            </g>
          </svg>

          <!-- Sustained rule progress ring -->
          <div class="ring-card">
            <svg viewBox="0 0 180 180" width="180" height="180" aria-label="Progress ring for sustained rule">
              <circle cx="90" cy="90" r="70" fill="none" stroke="#1E3A5F" stroke-width="14"/>
              <circle id="vid-ring-arc" cx="90" cy="90" r="70" fill="none" stroke="#F28C28" stroke-width="14" stroke-linecap="round"
                      stroke-dasharray="440" stroke-dashoffset="440" transform="rotate(-90 90 90)"/>
              <text id="vid-ring-text" x="90" y="88" text-anchor="middle" fill="#F8FAFC" font-family="Times New Roman, serif" font-size="28" font-weight="bold">0:00</text>
              <text x="90" y="114" text-anchor="middle" fill="#CBD5E1" font-family="Times New Roman, serif" font-size="15">of ${facts.sustainedMinutes}:00 rule</text>
            </svg>
            <div style="font-size:18px;color:#00C896;font-weight:bold;margin-top:8px;">CO₂: still at baseline</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function updateLayer0Scene(p, facts) {
  const pausedPhase = p >= 0.48 && p <= 0.68;
  const badge = document.getElementById('vid-noise-badge');
  if (badge) badge.setAttribute('opacity', pausedPhase ? '1' : '0');

  document.querySelectorAll('.spec-bar').forEach(el => {
    const idx = Number(el.dataset.i);
    const isBand = el.dataset.band === '1';
    const wobble = Math.sin(p * 26 + idx * 0.7) * 0.5 + 0.5;
    const h = isBand ? 90 + wobble * 105 : pausedPhase && idx > 10 ? 60 + wobble * 90 : 18 + wobble * 28;
    el.setAttribute('y', String(260 - h));
    el.setAttribute('height', String(h));
  });

  // Ring pauses briefly during speech/movement artefact window
  const fillFrac = p < 0.48 ? (p / 0.48) * 0.62 : pausedPhase ? 0.62 : 0.62 + ((p - 0.68) / 0.28) * 0.38;
  const clamped = Math.max(0, Math.min(1, fillFrac));
  const arc = document.getElementById('vid-ring-arc');
  const txt = document.getElementById('vid-ring-text');
  if (arc) {
    arc.setAttribute('stroke-dashoffset', String(440 * (1 - clamped)));
    arc.setAttribute('stroke', clamped >= 0.99 ? '#F59E0B' : '#F28C28');
  }
  if (txt) {
    const secs = Math.round(clamped * facts.sustainedMinutes * 60);
    const m = Math.floor(secs / 60);
    const r = secs % 60;
    txt.textContent = `${m}:${String(r).padStart(2, '0')}`;
  }
}
