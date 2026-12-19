/**
 * Shared inline SVG flat-vector art helpers for PulmoWarn Concept Animation.
 * Consistent style: navy #1F497D, teal #00C896, orange #F28C28, warm skin tones, no external images.
 */

export const COLORS = {
  navy: '#1F497D',
  deepNavy: '#0C1E35',
  midnight: '#081424',
  teal: '#00C896',
  tealSoft: '#3CD8B0',
  orange: '#F28C28',
  amber: '#F59E0B',
  yellow: '#EAB308',
  green: '#22C55E',
  red: '#EF4444',
  slate: '#CBD5E1',
  muted: '#94A3B8',
  white: '#F8FAFC',
  skinWarm: '#C68B59',
  skinShadow: '#A66E3E',
  hairGrey: '#CBD5E1',
};

export function pulmoLogoSVG(size = 84) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-label="PulmoWarn logo">
      <rect width="64" height="64" rx="16" fill="#0E2440" stroke="#00C896" stroke-width="2"/>
      <path d="M25 14C17 14 11 20 11 28C11 39 22 48 27 51C28 51.6 29 51 29 50V20C29 16.6 27.2 14 25 14Z" fill="#00C896" opacity="0.9"/>
      <path d="M39 14C47 14 53 20 53 28C53 39 42 48 37 51C36 51.6 35 51 35 50V20C35 16.6 36.8 14 39 14Z" fill="#1F497D" stroke="#00C896" stroke-width="1.5"/>
      <path d="M32 9V20" stroke="#00C896" stroke-width="3" stroke-linecap="round"/>
      <path d="M14 33H23L27 23L31 43L35 28L38 35L41 33H50" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

export function rajanSleepingSVG() {
  return `
    <g class="rajan-sleeping">
      <!-- Bed frame & mattress -->
      <rect x="190" y="545" width="900" height="36" rx="10" fill="#163254"/>
      <rect x="170" y="455" width="28" height="175" rx="8" fill="#1F497D"/>
      <rect x="1082" y="505" width="26" height="125" rx="8" fill="#1F497D"/>
      <rect x="198" y="495" width="884" height="58" rx="14" fill="#E2E8F0"/>
      <!-- Pillow -->
      <ellipse cx="290" cy="485" rx="88" ry="30" fill="#F8FAFC"/>
      <ellipse cx="290" cy="492" rx="76" ry="18" fill="#CBD5E1" opacity="0.45"/>
      <!-- Rajan head (flat vector, warm skin, grey hair) -->
      <circle cx="310" cy="462" r="44" fill="${COLORS.skinWarm}"/>
      <path d="M270 452 C272 414, 336 410, 350 442 C330 426, 290 428, 270 452 Z" fill="${COLORS.hairGrey}"/>
      <!-- Closed eye curve -->
      <path d="M322 458 Q331 464 340 458" stroke="#5A3921" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- Blanket with gentle breathing motion -->
      <g class="breathe-chest">
        <path d="M342 480 Q500 412 690 450 Q860 472 1068 488 L1068 560 L342 560 Z" fill="#1F497D"/>
        <path d="M342 480 Q500 412 690 450 L690 482 Q500 445 342 505 Z" fill="#2B5F9E"/>
        <!-- Subtle fold lines -->
        <path d="M460 462 Q520 500 485 552" stroke="#0C1E35" stroke-width="3" opacity="0.35" fill="none"/>
        <path d="M640 468 Q680 510 660 554" stroke="#0C1E35" stroke-width="3" opacity="0.35" fill="none"/>
      </g>
      <!-- Tiny glowing throat patch hint -->
      <rect x="336" y="492" width="22" height="10" rx="5" fill="#F8FAFC" stroke="#00C896" stroke-width="2" class="patch-glow"/>
      <circle cx="347" cy="497" r="2.5" fill="#22C55E"/>
    </g>
  `;
}

export function rajanSittingSVG({ state = 'alert', showPatch = true } = {}) {
  const dotColor = state === 'recovered' ? COLORS.green : state === 'alert' ? COLORS.amber : COLORS.red;
  return `
    <g class="rajan-sitting">
      <!-- Torso / kurta -->
      <path d="M88 300 C88 210, 128 168, 175 168 C222 168, 262 210, 262 300 Z" fill="#1F497D"/>
      <path d="M150 168 L175 210 L200 168" fill="#E2E8F0" opacity="0.18"/>
      <!-- Neck -->
      <rect x="155" y="138" width="40" height="44" rx="14" fill="${COLORS.skinWarm}"/>
      <!-- Head -->
      <circle cx="175" cy="108" r="46" fill="${COLORS.skinWarm}"/>
      <path d="M132 98 C134 52, 216 52, 218 98 C200 74, 150 74, 132 98 Z" fill="${COLORS.hairGrey}"/>
      <!-- Patch on throat -->
      ${showPatch ? `
        <rect x="157" y="156" width="36" height="16" rx="8" fill="#F8FAFC" stroke="${dotColor}" stroke-width="3"/>
        <circle cx="175" cy="164" r="4" fill="${dotColor}"/>
      ` : ''}
      <!-- Arm raised subtly -->
      <path d="M242 225 Q292 205 278 168" stroke="#1F497D" stroke-width="30" stroke-linecap="round" fill="none"/>
      <circle cx="278" cy="162" r="14" fill="${COLORS.skinWarm}"/>
    </g>
  `;
}

export function priyaIconSVG(size = 84) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" aria-label="Priya caregiver avatar">
      <circle cx="48" cy="48" r="46" fill="#0E2440" stroke="#00C896" stroke-width="2"/>
      <path d="M26 78 C28 58, 38 52, 48 52 C58 52, 68 58, 70 78 Z" fill="#F28C28"/>
      <circle cx="48" cy="36" r="15" fill="#C68B59"/>
      <path d="M32 34 C32 18, 64 18, 64 34 C60 26, 36 26, 32 34 Z" fill="#1E293B"/>
      <circle cx="64" cy="46" r="7" fill="#1E293B"/>
    </svg>
  `;
}

export function alertLadderSVG(activeTier = 'NONE') {
  const tiers = [
    { key: 'RED', label: 'RED · Layer 2', icon: '▲', color: COLORS.red, desc: 'CO₂ > +30%' },
    { key: 'ORANGE', label: 'ORANGE · L1+0', icon: '◆', color: COLORS.orange, desc: 'Dual active' },
    { key: 'YELLOW', label: 'YELLOW · L1', icon: '●', color: COLORS.yellow, desc: 'CO₂ ≥ +15%' },
    { key: 'AMBER', label: 'AMBER · L0', icon: '◉', color: COLORS.amber, desc: 'Rhonchi 3m' },
    { key: 'GREEN', label: 'GREEN', icon: '✓', color: COLORS.green, desc: 'Baseline' },
  ];
  const order = ['GREEN', 'AMBER', 'YELLOW', 'ORANGE', 'RED'];
  const activeIdx = order.indexOf(activeTier);

  return `
    <svg viewBox="0 0 260 460" width="260" height="460" role="img" aria-label="PulmoWarn 5-level alert ladder">
      <rect x="6" y="6" width="248" height="448" rx="18" fill="#0B1B30" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
      <text x="130" y="38" text-anchor="middle" fill="#CBD5E1" font-family="Times New Roman, serif" font-size="18" font-weight="bold">ALERT LADDER</text>
      ${tiers.map((t, i) => {
        const tierOrderIdx = order.indexOf(t.key);
        const isLit = activeIdx >= tierOrderIdx && activeIdx !== -1;
        const y = 60 + i * 76;
        return `
          <g opacity="${isLit ? 1 : 0.35}">
            <rect x="24" y="${y}" width="212" height="60" rx="12" fill="${isLit ? t.color : '#162A45'}" fill-opacity="${isLit ? '0.24' : '1'}" stroke="${t.color}" stroke-width="${isLit ? 3 : 1.5}"/>
            <text x="44" y="${y + 36}" fill="${t.color}" font-family="Times New Roman, serif" font-size="22" font-weight="bold">${t.icon}</text>
            <text x="74" y="${y + 28}" fill="#F8FAFC" font-family="Times New Roman, serif" font-size="17" font-weight="bold">${t.label}</text>
            <text x="74" y="${y + 48}" fill="#CBD5E1" font-family="Times New Roman, serif" font-size="14">${t.desc}</text>
          </g>
        `;
      }).join('')}
    </svg>
  `;
}

export function indiaMapSVG() {
  // Clean stylized flat-vector silhouette of India with pulse markers over Delhi-NCR
  return `
    <svg viewBox="0 0 420 470" width="380" height="425" role="img" aria-label="Stylised map of India highlighting Delhi-NCR">
      <path d="M168 24 L208 26 L222 54 L204 82 L226 110 L262 128 L314 146 L354 140 L376 164 L350 186 L360 218 L328 228 L302 204 L274 220 L254 270 L214 334 L182 406 L160 444 L142 408 L122 332 L98 286 L62 248 L72 206 L108 190 L98 152 L124 128 L142 96 L138 56 Z"
            fill="#142C4A" stroke="#00C896" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Subtle grid lines -->
      <circle cx="176" cy="138" r="56" fill="none" stroke="#F28C28" stroke-width="2" opacity="0.28" class="map-pulse-1"/>
      <circle cx="176" cy="138" r="34" fill="none" stroke="#00C896" stroke-width="2.5" opacity="0.55" class="map-pulse-2"/>
      <circle cx="176" cy="138" r="10" fill="#F28C28"/>
      <circle cx="176" cy="138" r="4" fill="#FFFFFF"/>
      <rect x="200" y="114" width="128" height="36" rx="8" fill="#0B1B30" stroke="#F28C28" stroke-width="1.5"/>
      <text x="264" y="137" text-anchor="middle" fill="#F8FAFC" font-family="Times New Roman, serif" font-size="16" font-weight="bold">Delhi-NCR</text>
      <!-- Secondary faint hub dots -->
      <circle cx="122" cy="284" r="5" fill="#00C896" opacity="0.7"/>
      <circle cx="172" cy="366" r="5" fill="#00C896" opacity="0.7"/>
      <circle cx="290" cy="196" r="5" fill="#00C896" opacity="0.7"/>
      <circle cx="196" cy="236" r="5" fill="#00C896" opacity="0.7"/>
    </svg>
  `;
}
