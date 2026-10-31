import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LiveMicEngine } from './liveMic.js';
import { ImpactEstimator } from './impactEstimator.js';
import { setLanguage, getLanguage, t } from './i18n.js';
import { SCENARIOS } from './scenarios.js';
import { CONFIG } from './core/config.js';
import { Co2Tracker } from './core/co2.js';
import { AlertArbiter } from './core/alertArbiter.js';
import { AcousticAnalyzer } from './core/acoustic.js';
import { simulateScenario } from './core/simulator.js';

gsap.registerPlugin(ScrollTrigger);

// --- CONSTANTS & DATA ---
const COLORS = {
    bg: 0x07101E,
    accent: 0x00C896,
    warning: 0xF59E0B,
    critical: 0xEF4444,
    safe: 0x22C55E,
    text: 0xF1F5F9,
    secondary: 0x94A3B8
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initThreeJS();
    initStickyScroll();
    initRevealAnimations();
    initParticles('hero-particles');
    initParticles('cta-particles');

    // Hackathon 2027 Upgrades: Live Mic & Impact Estimator
    try {
      const micEngine = new LiveMicEngine();
      micEngine.init('live-mic-section');
      window.PW_LIVE_MIC = micEngine;

      const estimator = new ImpactEstimator();
      estimator.init('impact-estimator-container');
      window.PW_ESTIMATOR = estimator;

      initAccessibilityAndI18n();
    } catch (e) {
      console.warn('Failed to initialize advanced interactive panels:', e);
    }

    if (window.PW_DEMO) {
      window.PW_DEMO.init();
    }
});

function initAccessibilityAndI18n() {
  // Bilingual Language Toggle
  const langBtn = document.getElementById('lang-toggle-btn');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const next = getLanguage() === 'en' ? 'hi' : 'en';
      setLanguage(next);
      langBtn.textContent = next === 'en' ? '🇮🇳 हिंदी' : '🇬🇧 English';
    });
  }

  // Large Text Toggle
  const textBtn = document.getElementById('a11y-large-text');
  if (textBtn) {
    textBtn.addEventListener('click', () => {
      const isLarge = document.documentElement.getAttribute('data-text-size') === 'large';
      if (isLarge) {
        document.documentElement.removeAttribute('data-text-size');
        textBtn.classList.remove('active');
      } else {
        document.documentElement.setAttribute('data-text-size', 'large');
        textBtn.classList.add('active');
      }
    });
  }

  // High Contrast Toggle
  const contrastBtn = document.getElementById('a11y-high-contrast');
  if (contrastBtn) {
    contrastBtn.addEventListener('click', () => {
      const isHigh = document.documentElement.getAttribute('data-contrast') === 'high';
      if (isHigh) {
        document.documentElement.removeAttribute('data-contrast');
        contrastBtn.classList.remove('active');
      } else {
        document.documentElement.setAttribute('data-contrast', 'high');
        contrastBtn.classList.add('active');
      }
    });
  }
}

function initParticles(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const count = 100;

    const resize = () => {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.life = Math.random() * 0.5 + 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Breathing effect: move toward/away from center
            const dx = this.x - canvas.width / 2;
            const dy = this.y - canvas.height / 2;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const force = Math.sin(Date.now() * 0.001) * 0.01;
            
            this.x += (dx / dist) * force;
            this.y += (dy / dist) * force;

            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }
        draw() {
            ctx.fillStyle = `rgba(0, 200, 150, ${this.life * 0.5})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    };
    animate();
}

// --- NAVIGATION ---
function initNavigation() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  // Scroll effect (background blur on scroll)
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  // 1. Fixed IntersectionObserver for active link highlighting
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.nav-link')
          .forEach(l => l.classList.remove('active'));
        
        const sectionId = entry.target.id;
        const matchingLink = document.querySelector(
          `.nav-link[href="#${sectionId}"]`
        );
        if (matchingLink) {
          matchingLink.classList.add('active');
        }
      }
    });
  }, { 
    threshold: 0.5,
    rootMargin: '-64px 0px 0px 0px'
  });

  const navTargets = [
    'problem-section', 'solution-section',
    'demo-section', 'research-section'
  ];
  navTargets.forEach(id => {
    const el = document.getElementById(id);
    if (el) navObserver.observe(el);
  });

  // 2. Universal Smooth Scroll (including Nav CTA)
  document.querySelectorAll('.nav-link, #nav-cta').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // 3. Scroll Progress Bar
  window.addEventListener('scroll', function() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var progress  = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    var bar = document.getElementById('scroll-progress-bar');
    if (bar) bar.style.width = Math.min(progress, 100) + '%';
  }, { passive: true });

  // Add top padding to body for fixed nav
  document.body.style.paddingTop = '64px';
}

// --- THREE.JS DEVICE RENDER ---
function initThreeJS() {
    const createDevice = (canvasId) => {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setSize(width, height, false);
        renderer.setPixelRatio(window.devicePixelRatio);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 1000);
        camera.position.z = 6;

        // Premium Device Body (Brushed Metallic)
        const geometry = new THREE.BoxGeometry(2.8, 1.6, 0.6);
        const material = new THREE.MeshPhysicalMaterial({
            color: 0x777777,
            roughness: 0.4,
            metalness: 0.8,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1
        });
        const device = new THREE.Mesh(geometry, material);
        scene.add(device);

        // Medical-Grade Screen (OLED style)
        const screenGeo = new THREE.PlaneGeometry(2.2, 1.2);
        const screenMat = new THREE.MeshStandardMaterial({ 
            color: 0x000000,
            emissive: 0x00C896,
            emissiveIntensity: 0.05,
            roughness: 0.1,
            metalness: 0.2
        });
        const screen = new THREE.Mesh(screenGeo, screenMat);
        screen.position.z = 0.301;
        device.add(screen);

        // Screen Inner Glow
        const innerGlow = new THREE.PointLight(0x00C896, 1, 3);
        innerGlow.position.set(0, 0, 0.4);
        device.add(innerGlow);

        // Lighting System
        const mainLight = new THREE.DirectionalLight(0xffffff, 5);
        mainLight.position.set(5, 5, 10);
        scene.add(mainLight);

        // Top/Bottom High-Intensity Lights
        const topLight = new THREE.PointLight(0xffffff, 3);
        topLight.position.set(0, 10, 0);
        scene.add(topLight);

        const bottomLight = new THREE.PointLight(0x00C896, 2);
        bottomLight.position.set(0, -10, 0);
        scene.add(bottomLight);

        // Camera Positioning
        camera.position.z = 5;
        camera.position.y = 0.5;
        camera.lookAt(0, 0, 0);

        // Animation
        let targetRotationX = -0.2;
        let targetRotationY = 0.5;

        const animate = () => {
            requestAnimationFrame(animate);
            device.position.y = Math.sin(Date.now() * 0.001) * 0.1;
            device.rotation.x += (targetRotationX - device.rotation.x) * 0.05;
            device.rotation.y += (targetRotationY - device.rotation.y) * 0.05;
            if (Math.abs(targetRotationY) < 0.01) {
                device.rotation.y += 0.005;
            }
            renderer.render(scene, camera);
        };
        animate();

        window.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth) - 0.5;
            const y = (e.clientY / window.innerHeight) - 0.5;
            targetRotationY = x * 0.8;
            targetRotationX = y * 0.4;
        });

        window.addEventListener('resize', () => {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
        });
    };

    createDevice('device-canvas-hero');
    createDevice('solution-device-canvas');
}

// --- STICKY SCROLL & OLED ---
function initStickyScroll() {
    ScrollTrigger.create({
        trigger: "#block-b",
        start: "top center",
        onEnter: () => updateSolutionOLED('warning', 'RHONCHI DETECTED'),
        onLeaveBack: () => updateSolutionOLED('safe', 'SYSTEM NORMAL')
    });

    ScrollTrigger.create({
        trigger: "#block-c",
        start: "top center",
        onEnter: () => updateSolutionOLED('warning', 'CO2 TREND RISING'),
        onLeaveBack: () => updateSolutionOLED('warning', 'RHONCHI DETECTED')
    });
}

function updateSolutionOLED(state, text) {
    const dot = document.getElementById('oled-dot');
    const label = document.getElementById('oled-text');
    if (!dot || !label) return;
    
    if (state === 'safe') {
        dot.style.background = 'var(--safe)';
        label.innerText = text;
    } else if (state === 'warning') {
        dot.style.background = 'var(--warning)';
        label.innerText = text;
    } else {
        dot.style.background = 'var(--critical)';
        label.innerText = text;
    }
}

// --- INTERACTIVE CLINICAL SIMULATION (Single Source of Truth) ---
export const PW_DEMO = {
  currentScenario: 1, // Default to Scenario 2 (44m lead time)
  currentBeat: 0,
  animT: 0,
  animRunning: false,
  scenarios: SCENARIOS.map(sc => simulateScenario(sc)),

  switchScenario(idx) {
    this.currentScenario = idx;
    this.currentBeat = 0;

    for (let i = 0; i < 4; i++) {
      const tab = document.getElementById('scenario-tab-' + i);
      if (tab) {
        if (i === idx) tab.classList.add('active');
        else tab.classList.remove('active');
      }
    }

    const descEl = document.getElementById('scenario-desc-pill');
    if (descEl) descEl.textContent = this.scenarios[idx].subtitle || this.scenarios[idx].title;

    const leadTimePill = document.getElementById('lead-time-pill');
    if (leadTimePill) {
      if (this.scenarios[idx].hasLeadTime) {
        leadTimePill.style.display = 'inline-flex';
        leadTimePill.innerHTML = `<span>⏱️</span> <strong>${this.scenarios[idx].leadTimeMinutes} MINUTES GAINED</strong> <span style="font-size:11px;color:#94A3B8;font-weight:400;">(Earlier than CO₂ / SpO₂)</span>`;
      } else {
        leadTimePill.style.display = 'none';
      }
    }

    this.buildTimeline();
    this.update();
  },

  get beats() {
    return this.scenarios[this.currentScenario].beats;
  },

  buildTimeline() {
    const container = document.getElementById('demo-timeline');
    if (!container) return;
    container.innerHTML = '';

    const self = this;
    this.beats.forEach((beat, i) => {
      const isActive = (i === self.currentBeat);
      const div = document.createElement('div');

      div.style.cssText = [
        'display:flex',
        'align-items:center',
        'gap:12px',
        'padding:12px 16px',
        'border-radius:10px',
        'cursor:pointer',
        'margin-bottom:6px',
        'transition:background 0.2s, border-color 0.2s',
        isActive
          ? `background:${beat.statusColor}12;border:1px solid ${beat.statusColor}44`
          : 'background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06)'
      ].join(';');

      div.innerHTML =
        `<div style="width:10px;height:10px;border-radius:50%;background:${beat.statusColor};flex-shrink:0;${isActive ? `box-shadow:0 0 8px ${beat.statusColor};` : ''}"></div>`
        + '<div style="flex:1;min-width:0">'
        + `<div style="font-family:JetBrains Mono,monospace;font-size:11px;color:${beat.statusColor};margin-bottom:2px">${beat.time}</div>`
        + `<div style="font-family:Inter,sans-serif;font-size:13px;color:${isActive ? '#F1F5F9' : '#94A3B8'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${beat.title}</div>`
        + '</div>'
        + `<div style="font-family:monospace;font-size:9px;padding:3px 7px;border-radius:4px;border:1px solid ${beat.statusColor}33;color:${beat.statusColor};white-space:nowrap;flex-shrink:0">${beat.status}</div>`;

      div.addEventListener('click', () => {
        self.currentBeat = i;
        self.update();
        self.buildTimeline();
      });
      div.addEventListener('mouseenter', () => {
        if (i !== self.currentBeat) {
          div.style.background = 'rgba(255,255,255,0.04)';
        }
      });
      div.addEventListener('mouseleave', () => {
        if (i !== self.currentBeat) {
          div.style.background = 'rgba(255,255,255,0.02)';
        }
      });

      container.appendChild(div);
    });
  },

  update() {
    const beat = this.beats[this.currentBeat];
    if (!beat) return;

    // Status badge & desc
    const badge = document.getElementById('demo-status-badge');
    const desc  = document.getElementById('demo-status-desc');
    const card  = document.getElementById('demo-status-card');
    if (badge) {
      badge.textContent = beat.status;
      badge.style.color = beat.statusColor;
    }
    if (desc) desc.textContent = beat.desc;
    if (card) card.style.borderColor = beat.statusColor + '22';

    // Draw phone notification
    this.drawPhone();

    // Draw CO2 graph
    this.drawGraph();

    // Update insight
    const insight = document.getElementById('demo-insight-text');
    if (insight) {
      if (this.scenarios[this.currentScenario].hasLeadTime && this.currentBeat >= 2) {
        const lt = this.scenarios[this.currentScenario].leadTimeMinutes;
        insight.innerHTML = `<span style="color:#00C896;font-weight:600">Key insight:</span> `
          + `PulmoWarn detected the problem early at ${this.beats[1]?.time || '2:11 AM'} — `
          + `<strong style="color:#00C896">${lt} minutes</strong> `
          + `before critical emergency threshold was reached.`;
      } else {
        insight.innerHTML = `<span style="color:#00C896;font-weight:600">Key insight:</span> `
          + `PulmoWarn monitors dual acoustic and transcutaneous CO₂ biosensors in continuous real-time equilibrium.`;
      }
    }
  },

  drawDevice() {
    const canvas = document.getElementById('demo-device-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const beat = this.beats[this.currentBeat];
    if (!beat) return;
    const t = this.animT;

    ctx.fillStyle = '#08101E';
    ctx.fillRect(0, 0, W, H);

    // Device body
    ctx.fillStyle = '#EFEFED';
    this.rrect(ctx, 24, 16, W-48, H-32, 12);
    ctx.fill();

    // Teal trim
    ctx.strokeStyle = '#00C896';
    ctx.lineWidth = 2.5;
    this.rrect(ctx, 24, 16, W-48, H-32, 12);
    ctx.stroke();

    // OLED area
    ctx.fillStyle = '#050A12';
    this.rrect(ctx, 52, 32, W-104, H-64, 6);
    ctx.fill();

    // Sensor dot
    ctx.fillStyle = '#1A2A3A';
    ctx.beginPath();
    ctx.arc(40, H/2, 7, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = '#2A3A4A';
    ctx.lineWidth = 1;
    ctx.stroke();

    // OLED content
    const ox = 52, oy = 32, ow = W-104, oh = H-64;
    const cx = ox + ow/2, cy = oy + oh/2;

    // Scanlines
    for (let sy = oy; sy < oy+oh; sy += 3) {
      ctx.fillStyle = 'rgba(0,200,150,0.015)';
      ctx.fillRect(ox, sy, ow, 1);
    }

    if (beat.oledState === 'normal' || beat.oledState === 'detecting') {
      const pulse = 0.5 + Math.sin(t * 2.0) * 0.5;
      const gr = ctx.createRadialGradient(ox+24, cy, 0, ox+24, cy, 18+pulse*6);
      gr.addColorStop(0, `rgba(34,197,94,${0.8+pulse*0.2})`);
      gr.addColorStop(1, 'rgba(34,197,94,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(ox+24, cy, 24+pulse*6, 0, Math.PI*2);
      ctx.fill();

      ctx.fillStyle = '#22C55E';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      const label = beat.oledState === 'normal' ? 'NORMAL' : 'DETECTING';
      ctx.fillText(label, ox+50, cy-10);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#166534';
      ctx.fillText(`CO\u2082: ${beat.co2} mmHg`, ox+50, cy+6);
      ctx.fillText(`AIRWAYS: ${beat.oledState === 'normal' ? 'CLEAR' : 'PATTERN?'}`, ox+50, cy+20);
    } else if (beat.oledState === 'amber' || beat.oledState === 'yellow') {
      const col = beat.oledState === 'amber' ? '#F59E0B' : '#EAB308';
      const blk = Math.sin(t * 4.0) > 0;
      ctx.fillStyle = blk ? col : '#5A3500';
      ctx.beginPath();
      ctx.arc(ox+22, cy, 15, 0, Math.PI*2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(beat.status.includes('DUAL') ? 'DUAL ALERT' : 'ALERT', ox+46, cy-10);
      ctx.font = '9px monospace';
      ctx.fillStyle = '#8A5A00';
      ctx.fillText(`CO\u2082: ${beat.co2} mmHg`, ox+46, cy+6);
      ctx.fillText('CLEAR AIRWAY', ox+46, cy+20);
    } else if (beat.oledState === 'red') {
      const blk2 = Math.sin(t * 6.5) > 0;
      if (blk2) {
        ctx.fillStyle = 'rgba(239,68,68,0.12)';
        ctx.fillRect(ox, oy, ow, oh);
      }
      ctx.fillStyle = blk2 ? '#EF4444' : '#7F1D1D';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      const title = beat.isEmergencyDispatched ? '!! 108 DISPATCH !!' : '!! CRITICAL !!';
      ctx.fillText(title, cx, cy-12);
      ctx.font = '10px monospace';
      ctx.fillStyle = blk2 ? '#FCA5A5' : '#DC2626';
      ctx.fillText(`CO\u2082: ${beat.co2} mmHg`, cx, cy+6);
      const subtitle = beat.isEmergencyDispatched ? 'AMBULANCE CALLED' : 'CALL FOR HELP';
      ctx.fillText(subtitle, cx, cy+22);
      ctx.textAlign = 'left';
    }
  },

  drawPhone() {
    const canvas = document.getElementById('demo-phone-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const beat = this.beats[this.currentBeat];
    if (!beat) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0A1220';
    this.rrect(ctx, 0, 0, W, H, 10);
    ctx.fill();

    if (!beat.notifTitle) {
      ctx.fillStyle = '#334155';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No alerts — patient stable', W/2, H/2+4);
      ctx.textAlign = 'left';
      return;
    }

    // Notification card
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = (beat.notifColor || '#EF4444') + '30';
    ctx.lineWidth = 1;
    this.rrect(ctx, 8, 6, W-16, H-12, 8);
    ctx.fill(); ctx.stroke();

    // Dot + app name
    ctx.fillStyle = beat.notifColor || '#EF4444';
    ctx.beginPath();
    ctx.arc(20, 22, 5, 0, Math.PI*2);
    ctx.fill();
    ctx.font = 'bold 10px monospace';
    ctx.fillText('PulmoWarn', 30, 26);

    // Time
    ctx.fillStyle = '#475569';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(beat.time, W-12, 26);
    ctx.textAlign = 'left';

    // Title
    ctx.fillStyle = '#F1F5F9';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(beat.notifTitle, 14, 46);

    // Body text (wrapped)
    ctx.fillStyle = '#64748B';
    ctx.font = '10px Inter, sans-serif';
    const words = (beat.notifBody || '').split(' ');
    let line = '', ly = 62;
    for (let wi = 0; wi < words.length; wi++) {
      const test = line + words[wi] + ' ';
      if (ctx.measureText(test).width > W-28 && line) {
        ctx.fillText(line.trim(), 14, ly);
        line = words[wi] + ' '; ly += 13;
      } else { line = test; }
    }
    if (line) ctx.fillText(line.trim(), 14, ly);
  },

  drawGraph() {
    const canvas = document.getElementById('demo-co2-graph');
    if (!canvas) return;
    const W = canvas.width, H = canvas.height;
    canvas.width = W; // force redraw clear
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const P = { t: 12, r: 16, b: 24, l: 38 };
    const gW = W - P.l - P.r, gH = H - P.t - P.b;
    const minV = 36, maxV = 68;
    const beat = this.beats[this.currentBeat];
    if (!beat) return;

    const toX = (i, total) => P.l + (i / Math.max(total-1, 1)) * gW;
    const toY = (v) => P.t + gH - ((v - minV) / (maxV - minV)) * gH;

    // Dynamic thresholds derived strictly from core CONFIG
    const baselineCo2 = 42.0;
    const l1Threshold = Math.round(baselineCo2 * (1 + CONFIG.CO2.LAYER_1_THRESHOLD_PCT / 100)); // 48
    const l2Threshold = Math.round(baselineCo2 * (1 + CONFIG.CO2.LAYER_2_CRITICAL_PCT / 100));   // 55

    // Danger zone fills
    ctx.fillStyle = 'rgba(239,68,68,0.07)';
    ctx.fillRect(P.l, toY(l2Threshold), gW, toY(maxV) - toY(l2Threshold));
    ctx.fillStyle = 'rgba(245,158,11,0.07)';
    ctx.fillRect(P.l, toY(l1Threshold), gW, toY(l2Threshold) - toY(l1Threshold));

    // Threshold reference lines
    const thresholds = [
      [baselineCo2, '#22C55E', 'baseline'],
      [l1Threshold, '#EAB308', 'L1'],
      [l2Threshold, '#EF4444', 'L2']
    ];
    thresholds.forEach(th => {
      ctx.strokeStyle = th[1] + '50';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(P.l, toY(th[0]));
      ctx.lineTo(P.l + gW, toY(th[0]));
      ctx.stroke();
      ctx.fillStyle = th[1] + '80';
      ctx.font = '8px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(th[2], P.l + gW, toY(th[0]) - 3);
    });
    ctx.setLineDash([]);
    ctx.textAlign = 'left';

    // Y axis labels
    [36, baselineCo2, l1Threshold, l2Threshold, 68].forEach(v => {
      ctx.fillStyle = '#374151';
      ctx.font = '8px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(v, P.l - 3, toY(v) + 3);
    });
    ctx.textAlign = 'left';

    // Collect all points up to current beat
    const allPts = [];
    for (let b = 0; b <= this.currentBeat; b++) {
      (this.beats[b].graphPts || [this.beats[b].co2]).forEach(v => {
        allPts.push(v);
      });
    }
    if (allPts.length < 2) return;

    // Draw coloured line segments based on thresholds
    for (let i = 1; i < allPts.length; i++) {
      const v = allPts[i];
      const segCol = v >= l2Threshold ? '#EF4444'
                   : v >= l1Threshold ? '#EAB308'
                   : v >= 44 ? '#F59E0B'
                   : '#22C55E';
      ctx.strokeStyle = segCol;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(toX(i - 1, allPts.length), toY(allPts[i - 1]));
      ctx.lineTo(toX(i, allPts.length), toY(v));
      ctx.stroke();
    }

    // End dot
    const lastV = allPts[allPts.length - 1];
    const lastX = toX(allPts.length - 1, allPts.length);
    const lastY = toY(lastV);
    ctx.fillStyle = beat.statusColor;
    ctx.beginPath();
    ctx.arc(lastX, lastY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = beat.statusColor;
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`${lastV} mmHg`, lastX - 32, lastY - 8);

    // X axis time labels
    const xLabels = ['2:00', '2:11', '2:14', '2:26', '2:47', '2:55'];
    const xRatios = [0, 0.18, 0.26, 0.46, 0.70, 1.0];
    ctx.fillStyle = '#374151';
    ctx.font = '8px monospace';
    ctx.textAlign = 'center';
    xLabels.forEach((lbl, i) => {
      ctx.fillText(lbl, P.l + xRatios[i] * gW, H - 4);
    });
    ctx.textAlign = 'left';
  },

  rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x + r, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },

  startAnim() {
    this.animRunning = true;
    const loop = () => {
      if (!this.animRunning) return;
      this.animT += 0.04;
      this.drawDevice();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },

  startAutoPlay() {
    const section = document.getElementById('demo-section');
    if (!section || !('IntersectionObserver' in window)) return;

    let interval = null;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        if (!interval) {
          interval = setInterval(() => {
            this.currentBeat = (this.currentBeat + 1) % this.beats.length;
            this.update();
            this.buildTimeline();
          }, 3000);
        }
      } else {
        if (interval) {
          clearInterval(interval);
          interval = null;
        }
      }
    }, { threshold: 0.3 });
    obs.observe(section);
  },

  init() {
    this.switchScenario(this.currentScenario);
    this.startAnim();
    this.startAutoPlay();
  }
};

window.PW_DEMO = PW_DEMO;
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  PW_DEMO.init();
}

// --- REVEAL ANIMATIONS ---
function initRevealAnimations() {
    const revealElements = document.querySelectorAll('section > .container > div, .glass-card');
    revealElements.forEach(el => {
        gsap.from(el, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
                trigger: el,
                start: "top 85%"
            }
        });
    });

    gsap.from('.chain-item', {
        scale: 0.8,
        opacity: 0,
        stagger: 0.2,
        duration: 0.8,
        scrollTrigger: {
            trigger: '.chain-sequence',
            start: "top 70%"
        }
    });
}

(function initHeroCounters() {
  // Verified Indian & global epidemiology counter definitions
  const COUNTER_DEFS = [
    {
      selector: '.impact-number:nth-child(1)',
      target: 55,
      format: function(v) { return v + '.3M'; }
    },
    {
      selector: '.impact-number:nth-child(2)', 
      target: 840,
      format: function(v) { 
        return (v / 100).toFixed(1) + ' Lakh'; 
      }
    },
    {
      selector: '.impact-number:nth-child(3)',
      target: 0,
      format: function(v) { return 'Zero'; }
    },
    {
      selector: '.impact-number:nth-child(4)',
      target: 44,
      format: function(v) { return v + ' min'; }
    }
  ];

  // Also try by index on all .impact-number elements
  function runCounters() {
    const allCounters = document.querySelectorAll(
      '.impact-number'
    );
    
    if (allCounters.length === 0) {
      console.warn('No .impact-number elements found');
      return;
    }

    const DURATION = 2000; // 2 seconds

    allCounters.forEach(function(el, index) {
      var def = COUNTER_DEFS[index];
      if (!def) return;
      
      var target = def.target;
      var format = def.format;
      
      // Show zero first
      el.textContent = format(0);
      
      if (target === 0) return; // stays at 0
      
      var startTime = null;
      
      function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        var elapsed = timestamp - startTime;
        var rawProgress = Math.min(elapsed / DURATION, 1);
        
        // Ease out cubic
        var progress = 1 - Math.pow(1 - rawProgress, 3);
        var current = Math.round(progress * target);
        
        el.textContent = format(current);
        
        if (rawProgress < 1) {
          requestAnimationFrame(animate);
        } else {
          el.textContent = format(target);
        }
      }
      
      requestAnimationFrame(animate);
    });
  }

  // Method 1: IntersectionObserver
  var strip = document.getElementById('impact-strip');
  
  if (strip && 'IntersectionObserver' in window) {
    var hasRun = false;
    var obs = new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting && !hasRun) {
        hasRun = true;
        setTimeout(runCounters, 150);
        obs.disconnect();
      }
    }, { threshold: 0.1 });
    obs.observe(strip);
  }
  
  // Method 2: Fallback timer — always runs after 1.2s
  setTimeout(function() {
    var allCounters = document.querySelectorAll(
      '.impact-number'
    );
    // Check if any still show zero
    var anyZero = false;
    allCounters.forEach(function(el) {
      if (el.textContent === '0M' || 
          el.textContent === '$0' || 
          el.textContent === '0min') {
        anyZero = true;
      }
    });
    if (anyZero) runCounters();
  }, 1200);
  
  // Method 3: On scroll — if user scrolls before timer
  var scrollRan = false;
  window.addEventListener('scroll', function() {
    if (scrollRan) return;
    scrollRan = true;
    setTimeout(runCounters, 100);
  }, { once: true, passive: true });


// --- HERO DEVICE RENDERING ---
function drawHeroDevice(t) {
  var canvas = document.getElementById('hero-device-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  
  ctx.clearRect(0, 0, W, H);
  
  // Device dimensions — centred
  var dW = 280, dH = 160;
  var dX = (W - dW) / 2;
  var dY = (H - dH) / 2;
  var r  = 18; // corner radius
  
  // Shadow / depth layer
  ctx.shadowColor = 'rgba(0,200,150,0.25)';
  ctx.shadowBlur  = 40;
  ctx.shadowOffsetY = 8;
  
  // Device body — off-white medical plastic
  var bodyGrad = ctx.createLinearGradient(dX, dY, dX, dY+dH);
  bodyGrad.addColorStop(0,   '#F5F5F3');
  bodyGrad.addColorStop(0.5, '#EDEDEB');
  bodyGrad.addColorStop(1,   '#D8D8D6');
  ctx.fillStyle = bodyGrad;
  rrectHero(ctx, dX, dY, dW, dH, r);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur  = 0;
  ctx.shadowOffsetY = 0;
  
  // Teal edge highlight (top)
  ctx.strokeStyle = '#00C896';
  ctx.lineWidth   = 3;
  rrectHero(ctx, dX, dY, dW, dH, r);
  ctx.stroke();
  
  // Side depth (3D bevel effect)
  ctx.fillStyle = '#BFBFBD';
  rrectHero(ctx, dX+2, dY+dH-6, dW-4, 6, 3);
  ctx.fill();
  
  // Surface texture line (subtle)
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.moveTo(dX+20, dY+dH*0.42);
  ctx.lineTo(dX+dW-20, dY+dH*0.42);
  ctx.stroke();
  
  // OLED screen area
  var sX = dX+55, sY = dY+22;
  var sW = dW-90, sH = dH-44;
  
  // Screen bezel (dark inset)
  ctx.fillStyle = '#0A0F18';
  rrectHero(ctx, sX-2, sY-2, sW+4, sH+4, 6);
  ctx.fill();
  
  // Screen surface
  ctx.fillStyle = '#050B15';
  rrectHero(ctx, sX, sY, sW, sH, 5);
  ctx.fill();
  
  // Screen content — animated based on time
  drawDeviceScreen(ctx, sX, sY, sW, sH, t);
  
  // Sensor dot (left of screen)
  var dotX = dX + 30, dotY = dY + dH/2;
  
  // Sensor housing
  ctx.fillStyle = '#2A3040';
  ctx.beginPath();
  ctx.arc(dotX, dotY, 11, 0, Math.PI*2);
  ctx.fill();
  
  // Sensor inner
  var pulse = 0.5 + Math.sin(t*2.2)*0.5;
  var sg = ctx.createRadialGradient(dotX, dotY, 0, dotX, dotY, 9);
  sg.addColorStop(0, 'rgba(0,200,150,' + (0.7+pulse*0.3) + ')');
  sg.addColorStop(1, 'rgba(0,100,80,0.3)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 9, 0, Math.PI*2);
  ctx.fill();
  
  // USB-C port (bottom centre)
  ctx.fillStyle = '#CCCCCA';
  rrectHero(ctx, dX+dW/2-12, dY+dH-8, 24, 5, 2);
  ctx.fill();
  ctx.fillStyle = '#AAAAAA';
  rrectHero(ctx, dX+dW/2-8, dY+dH-7, 16, 3, 1);
  ctx.fill();
  
  // Annotation dots — floating labels
  var annots = [
    { x: dX+55,     y: dY+10, label: 'MEMS Mic',   side:'above' },
    { x: dX+dW-20,  y: dY+40, label: 'CO₂ Sensor', side:'right' },
    { x: dX+dW-10,  y: dY+dH-20, label: 'BLE 5.0', side:'right'},
  ];
  
  annots.forEach(function(ann) {
    var ao = 0.5 + Math.sin(t*1.3 + ann.x)*0.5;
    
    // Dot
    ctx.fillStyle = 'rgba(0,200,150,' + (0.7+ao*0.3) + ')';
    ctx.beginPath();
    ctx.arc(ann.x, ann.y, 4, 0, Math.PI*2);
    ctx.fill();
    
    // Line + label
    ctx.strokeStyle = 'rgba(0,200,150,' + (0.4+ao*0.2) + ')';
    ctx.lineWidth = 1;
    ctx.setLineDash([3,4]);
    ctx.beginPath();
    if (ann.side === 'above') {
      ctx.moveTo(ann.x, ann.y);
      ctx.lineTo(ann.x, ann.y - 28);
    } else {
      ctx.moveTo(ann.x, ann.y);
      ctx.lineTo(ann.x + 30, ann.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.fillStyle = 'rgba(0,200,150,' + (0.7+ao*0.3) + ')';
    ctx.font = '9px monospace';
    ctx.textAlign = ann.side === 'right' ? 'left' : 'center';
    if (ann.side === 'above') {
      ctx.fillText(ann.label, ann.x, ann.y - 32);
    } else {
      ctx.fillText(ann.label, ann.x + 34, ann.y + 3);
    }
    ctx.textAlign = 'left';
  });
}

function drawDeviceScreen(ctx, x, y, w, h, t) {
  var cx = x + w/2;
  var cy = y + h/2;
  
  // Scanline effect
  for (var sy = y; sy < y+h; sy += 3) {
    ctx.fillStyle = 'rgba(0,200,150,0.012)';
    ctx.fillRect(x, sy, w, 1);
  }
  
  // Status dot — green pulse
  var pulse = 0.5 + Math.sin(t*2.1)*0.5;
  var dotGlow = ctx.createRadialGradient(x+22, cy, 0, x+22, cy, 14+pulse*4);
  dotGlow.addColorStop(0, 'rgba(34,197,94,' + (0.85+pulse*0.15) + ')');
  dotGlow.addColorStop(1, 'rgba(34,197,94,0)');
  ctx.fillStyle = dotGlow;
  ctx.beginPath();
  ctx.arc(x+22, cy, 16+pulse*4, 0, Math.PI*2);
  ctx.fill();
  
  // Text content
  ctx.fillStyle = '#22C55E';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('NORMAL', x+44, cy-9);
  
  ctx.font = '9px monospace';
  ctx.fillStyle = '#166534';
  ctx.fillText('CO\u2082: 42 mmHg', x+44, cy+5);
  ctx.fillText('AIRWAYS: CLEAR', x+44, cy+18);
  ctx.fillText('LAYER 0: SILENT', x+44, cy+31);
  ctx.textAlign = 'left';
}

function rrectHero(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.lineTo(x+w-r, y);
  ctx.quadraticCurveTo(x+w, y, x+w, y+r);
  ctx.lineTo(x+w, y+h-r);
  ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  ctx.lineTo(x+r, y+h);
  ctx.quadraticCurveTo(x, y+h, x, y+h-r);
  ctx.lineTo(x, y+r);
  ctx.quadraticCurveTo(x, y, x+r, y);
  ctx.closePath();
}

// Start the hero device animation loop
var heroT = 0;
function heroDeviceLoop() {
  heroT += 0.035;
  drawHeroDevice(heroT);
  requestAnimationFrame(heroDeviceLoop);
}
heroDeviceLoop();

})();
