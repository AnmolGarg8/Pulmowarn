import { COLORS, rajanSittingSVG, priyaIconSVG, alertLadderSVG, indiaMapSVG, pulmoLogoSVG } from './characters.js';

/**
 * Scenes 6 to 11 renderers (First Alert, Safety Net, Lead Time, Scale, Roadmap & Ask, Close).
 */

export function renderFirstAlertScene() {
  return `
    <div class="scene-layer" data-scene="firstAlert">
      <div class="scene-pad">
        <div class="scene-eyebrow">LAYER 0 · FIRST ALERT</div>
        <h2 class="scene-heading">A gentle nudge — resolved at home</h2>
        <div class="alert-split">
          <div style="text-align:center;">
            <svg viewBox="0 0 360 320" width="330" height="295" id="vid-rajan-wake" aria-label="Rajan waking up and clearing his airway">
              ${rajanSittingSVG({ state: 'alert' })}
              <g id="vid-vibe-waves" opacity="1">
                <circle cx="175" cy="164" r="32" fill="none" stroke="#F59E0B" stroke-width="3" opacity="0.7"/>
                <circle cx="175" cy="164" r="50" fill="none" stroke="#F59E0B" stroke-width="2" opacity="0.4"/>
              </g>
            </svg>
            <div id="vid-first-status" class="status-pill" style="border-color:#F59E0B;color:#F59E0B;">◉ AMBER · Gentle vibration</div>
          </div>

          <div class="phone-mock">
            <div class="phone-mock-hdr">PulmoWarn · Layer 0 Alert</div>
            <p class="phone-en">“Airways sound congested. Sit upright and do huff coughing.”</p>
            <p class="phone-hi">“श्वसन मार्ग में कफ की आवाज़ है। सीधे बैठें और हफ कफिंग करें।”</p>
            <div id="vid-chain-break" class="chain-break-row">
              <span>Sputum</span><span class="break-x">✕</span><span>CO₂ rise prevented</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function updateFirstAlertScene(p) {
  const recovered = p >= 0.55;
  const pill = document.getElementById('vid-first-status');
  const waves = document.getElementById('vid-vibe-waves');
  const breakEl = document.getElementById('vid-chain-break');
  if (pill) {
    if (recovered) {
      pill.textContent = '✓ GREEN · Airway cleared at home';
      pill.style.borderColor = COLORS.green;
      pill.style.color = COLORS.green;
    } else {
      pill.textContent = '◉ AMBER · Gentle vibration';
      pill.style.borderColor = COLORS.amber;
      pill.style.color = COLORS.amber;
    }
  }
  if (waves) waves.setAttribute('opacity', recovered ? '0' : String(0.4 + Math.abs(Math.sin(p * 30)) * 0.6));
  if (breakEl) breakEl.style.opacity = recovered ? '1' : '0.25';
}

export function renderSafetyNetScene(facts) {
  return `
    <div class="scene-layer" data-scene="safetyNet">
      <div class="scene-pad">
        <div class="scene-eyebrow">LAYER 1 &amp; LAYER 2 · SAFETY NET</div>
        <h2 class="scene-heading">If the cause is missed, escalation is automatic</h2>
        <div class="safety-layout">
          <div>
            <svg viewBox="0 0 760 320" width="760" height="320" style="width:100%;height:auto;" aria-label="CO2 line rising past personal baseline, +15%, and +30% thresholds">
              <rect width="760" height="320" rx="16" fill="#0B1B30" stroke="rgba(255,255,255,0.12)"/>
              <!-- Baseline dotted -->
              <line x1="64" y1="245" x2="720" y2="245" stroke="#22C55E" stroke-width="2" stroke-dasharray="6,6"/>
              <text x="72" y="236" fill="#22C55E" font-family="Times New Roman, serif" font-size="16">Personal baseline</text>
              <!-- +15% threshold -->
              <line x1="64" y1="165" x2="720" y2="165" stroke="#EAB308" stroke-width="2" stroke-dasharray="6,6"/>
              <text x="72" y="156" fill="#EAB308" font-family="Times New Roman, serif" font-size="16">+${facts.layer1Pct}% · Layer 1 (Caregiver notified)</text>
              <!-- +30% threshold -->
              <line x1="64" y1="88" x2="720" y2="88" stroke="#EF4444" stroke-width="2" stroke-dasharray="6,6"/>
              <text x="72" y="79" fill="#EF4444" font-family="Times New Roman, serif" font-size="16">+${facts.layer2Pct}% · Layer 2 (Urgent SMS + buzzer)</text>
              <!-- Rising CO2 curve -->
              <path id="vid-co2-path" d="M70 245 Q210 240 310 198 T510 116 T690 62" stroke="#F28C28" stroke-width="5" fill="none" stroke-dasharray="720" stroke-dashoffset="720" stroke-linecap="round"/>
            </svg>

            <div class="escalation-row">
              <div class="esc-card" id="vid-esc-priya">
                ${priyaIconSVG(64)}
                <div><strong>Priya notified</strong><span>Phone push at +${facts.layer1Pct}%</span></div>
              </div>
              <div class="esc-card" id="vid-esc-sms">
                <div class="esc-icon" style="color:#EF4444;">⚠</div>
                <div><strong>Urgent SMS + Buzzer</strong><span>At +${facts.layer2Pct}%</span></div>
              </div>
              <div class="esc-card" id="vid-esc-108">
                <div class="esc-icon" style="color:#EF4444;">☎ 108</div>
                <div><strong>Emergency Call</strong><span>If no ACK in ${facts.escalationMinutes} min</span></div>
              </div>
            </div>
          </div>

          <div id="vid-ladder-host">${alertLadderSVG('GREEN')}</div>
        </div>
      </div>
    </div>
  `;
}

export function updateSafetyNetScene(p) {
  const path = document.getElementById('vid-co2-path');
  if (path) path.setAttribute('stroke-dashoffset', String(Math.round(720 * (1 - Math.min(1, p * 1.15)))));

  const tier = p < 0.16 ? 'GREEN' : p < 0.34 ? 'AMBER' : p < 0.54 ? 'YELLOW' : p < 0.7 ? 'ORANGE' : 'RED';
  const host = document.getElementById('vid-ladder-host');
  if (host && host.dataset.tier !== tier) {
    host.dataset.tier = tier;
    host.innerHTML = alertLadderSVG(tier);
  }

  const c1 = document.getElementById('vid-esc-priya');
  const c2 = document.getElementById('vid-esc-sms');
  const c3 = document.getElementById('vid-esc-108');
  if (c1) c1.style.opacity = p >= 0.4 ? '1' : '0.32';
  if (c2) c2.style.opacity = p >= 0.68 ? '1' : '0.32';
  if (c3) c3.style.opacity = p >= 0.84 ? '1' : '0.32';
}

export function renderLeadTimeScene(facts) {
  const headline = facts.leadTimeMinutes !== null
    ? `${facts.leadTimeMinutes} minutes earlier`
    : 'n/a: CO₂ never rose in this scenario';
  const amberLabel = facts.amberTime ? `◉ Sputum Alert (${facts.amberTime})` : '◉ Sputum Alert';
  const co2Label = facts.co2OnlyTime ? `▲ Late Alarm (${facts.co2OnlyTime})` : '▲ CO₂ never crossed threshold';

  return `
    <div class="scene-layer" data-scene="leadTime">
      <div class="scene-pad">
        <div class="scene-eyebrow">LEAD TIME · IN OUR SIMULATED SCENARIO</div>
        <h2 class="scene-heading">Same night. Two different alarm moments.</h2>

        <div class="lt-compare">
          <div class="lt-track">
            <div class="lt-label">CO₂ Monitor Only</div>
            <div class="lt-bar">
              <div class="lt-fill" style="width:76%;background:#334155;"></div>
              <div class="lt-marker" style="left:76%;background:#EF4444;">${co2Label}</div>
            </div>
          </div>

          <div class="lt-track">
            <div class="lt-label" style="color:#00C896;">PulmoWarn (Layer 0)</div>
            <div class="lt-bar">
              <div class="lt-fill" style="width:28%;background:#22C55E;"></div>
              <div class="lt-marker" style="left:28%;background:#F59E0B;">${amberLabel}</div>
              <div class="lt-gap" style="left:28%;width:48%;"></div>
            </div>
          </div>

          <div class="lt-bracket">
            <div class="lt-big">${headline}</div>
            <div class="lt-sub">${facts.leadTimeText}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderScaleScene() {
  const nodes = [
    { icon: '👩', title: 'ASHA Worker', desc: 'Doorstep screening & support' },
    { icon: '🏥', title: 'Ayushman Arogya Mandir', desc: 'Primary health linkage' },
    { icon: '🏨', title: 'District Hospital', desc: 'Escalation & follow-up' },
    { icon: '📱', title: 'Tele-Consult', desc: 'Remote clinician guidance' },
  ];
  return `
    <div class="scene-layer" data-scene="scale">
      <div class="scene-pad">
        <div class="scene-eyebrow">PUBLIC HEALTH SCALE</div>
        <h2 class="scene-heading">Built to reach families across India</h2>
        <div class="scale-layout">
          <div style="text-align:center;">${indiaMapSVG()}</div>
          <div class="scale-nodes">
            ${nodes.map(n => `
              <div class="scale-card">
                <span class="scale-ico">${n.icon}</span>
                <div><strong>${n.title}</strong><span>${n.desc}</span></div>
              </div>
            `).join('')}
            <div class="sdg-badge">
              <strong>SDG 3</strong>
              <span>Good Health and Well-Being</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderRoadmapScene() {
  const phases = [
    { n: '1', title: 'Bench PoC', sub: 'Now' },
    { n: '2', title: 'ICBHI Evaluation', sub: 'Planned' },
    { n: '3', title: 'Pilot (30–40 pts)', sub: 'Seeking hospital' },
    { n: '4', title: 'CDSCO Pathway', sub: 'MDR 2017' },
    { n: '5', title: 'Rollout', sub: 'State / UT target' },
  ];
  return `
    <div class="scene-layer" data-scene="roadmap">
      <div class="scene-pad">
        <div class="scene-eyebrow">ROADMAP &amp; ASK</div>
        <h2 class="scene-heading">From working logic to clinical evidence</h2>
        <div class="rm-row">
          ${phases.map((ph, i) => `
            <div class="rm-node ${i === 0 ? 'current' : ''}">
              <span>Phase ${ph.n}</span>
              <strong>${ph.title}</strong>
              <small>${ph.sub}</small>
            </div>
            ${i < phases.length - 1 ? '<span class="rm-arrow">→</span>' : ''}
          `).join('')}
        </div>
        <div class="ask-banner">
          <strong>We are looking for:</strong>
          <span>a clinical partner</span> · <span>a pilot hospital</span> · <span>incubation support</span>
        </div>
      </div>
    </div>
  `;
}

export function renderCloseScene() {
  return `
    <div class="scene-layer" data-scene="close">
      <div class="scene-pad" style="text-align:center;justify-content:center;align-items:center;">
        ${pulmoLogoSVG(110)}
        <h2 class="close-brand">PulmoWarn</h2>
        <p class="close-tagline">“Every deterioration has a first step. PulmoWarn finds it.”</p>
        <div class="close-team">Team: <strong>Error Trackors</strong> · Team ID: <strong>HSC|DL|00087</strong> · Delhi</div>
        <p class="close-small">
          Rajan and Priya are fictional. Concept animation. Prototype, not a medical device. About 30% of the build AI-assisted.
        </p>
      </div>
    </div>
  `;
}
