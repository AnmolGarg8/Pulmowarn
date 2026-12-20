import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ImpactEstimator } from './impactEstimator.js';
import { setLanguage, getLanguage } from './i18n.js';
import { SCENARIOS } from './scenarios.js';
import { CONFIG } from './core/config.js';
import { simulateScenario } from './core/simulator.js';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initThreeJS();
    initStickyScroll();
    initRevealAnimations();
    if (!prefersReducedMotion) {
      initParticles('hero-particles');
      initParticles('cta-particles');
    }
    initDynamicConfigAndSimValues();
    initLazyLiveMic();
    initPitchModeRoute();
    initBenchPhotoFallbacks();
    initHeroWaveform();
    initCauseVsConsequenceChart();

    try {
      const estimator = new ImpactEstimator();
      estimator.init('impact-estimator-container');
      window.PW_ESTIMATOR = estimator;
      initAccessibilityAndI18n();
    } catch (e) {
      console.warn('Failed to initialize interactive panels:', e);
    }

    if (window.PW_DEMO) {
      window.PW_DEMO.init();
    }
});

// Populate all threshold & simulated lead-time values from single sources of truth
function initDynamicConfigAndSimValues() {
  const ratio = CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD;
  const ratioPct = Math.round(ratio * 100);
  const sustainedMin = Math.round((CONFIG.ACOUSTIC.MIN_CONSECUTIVE_FRAMES_SUSTAINED * CONFIG.ACOUSTIC.FRAME_DURATION_SEC) / 60);

  document.querySelectorAll('[data-config-ratio]').forEach(el => {
    el.textContent = String(ratio);
  });
  document.querySelectorAll('[data-config-ratio-pct]').forEach(el => {
    el.textContent = `${ratioPct}%`;
  });
  document.querySelectorAll('[data-config-sustained-min]').forEach(el => {
    el.textContent = `${sustainedMin}`;
  });
  document.querySelectorAll('[data-config-l1-pct]').forEach(el => {
    el.textContent = `${CONFIG.CO2.LAYER_1_THRESHOLD_PCT}%`;
  });
  document.querySelectorAll('[data-config-l2-pct]').forEach(el => {
    el.textContent = `${CONFIG.CO2.LAYER_2_THRESHOLD_PCT}%`;
  });

  // Compute simulated lead time strictly from src/core/simulator.js (Default A: beat timestamps only)
  const leadScenario = SCENARIOS.find(s => s.id === 'critical_red') || SCENARIOS[3];
  const sim = simulateScenario(leadScenario);
  const leadMinutes = sim.computedLeadTimeMinutes;

  document.querySelectorAll('[data-sim-lead-time]').forEach(el => {
    el.textContent = leadMinutes !== null ? `${leadMinutes}` : 'n/a';
  });
  const heroSub = document.getElementById('hero-sim-lead-sub');
  if (heroSub) {
    heroSub.textContent = sim.leadTimeDisplay;
  }

  // Real Vitest test count injected at build time via vite.config.js define.__TEST_COUNT__
  const testCount = typeof __TEST_COUNT__ !== 'undefined' ? __TEST_COUNT__ : 0;
  document.querySelectorAll('[data-test-count]').forEach(el => {
    el.textContent = String(testCount);
  });
}

// Lazy-init the live microphone panel with a single in-flight promise (no race / double-toggle)
function initLazyLiveMic() {
  let loadPromise = null;
  const loadMic = () => {
    if (!loadPromise) {
      loadPromise = import('./liveMic.js')
        .then(({ LiveMicEngine }) => {
          const micEngine = new LiveMicEngine();
          // Main owns the single click handler on #live-mic-toggle-btn to prevent double-toggling
          micEngine.init('live-mic-section', { attachStartListener: false });
          window.PW_LIVE_MIC = micEngine;
          return micEngine;
        })
        .catch(e => {
          loadPromise = null;
          console.warn('Lazy live-mic init failed:', e);
          return null;
        });
    }
    return loadPromise;
  };

  const section = document.getElementById('live-mic-section');
  const startBtn = document.getElementById('live-mic-toggle-btn');
  if (startBtn) {
    startBtn.addEventListener('click', async () => {
      const micEngine = await loadMic();
      if (!micEngine) return;
      if (micEngine.isRunning) micEngine.stop();
      else await micEngine.start();
    });
  }
  if (section && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        loadMic();
        obs.disconnect();
      }
    }, { rootMargin: '200px' });
    obs.observe(section);
  } else {
    loadMic();
  }
}

// Dynamic import for Pitch Mode (#pitch)
function initPitchModeRoute() {
  const launch = async () => {
    const mod = await import('./pitchMode.js');
    mod.openPitchMode();
  };
  document.querySelectorAll('a[href="#pitch"], #nav-pitch-link').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      if (window.location.hash !== '#pitch') {
        history.pushState(null, '', '#pitch');
      }
      launch();
    });
  });
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#pitch') launch();
  });
  if (window.location.hash === '#pitch') launch();
}

// Gracefully show bench photos only if files exist; otherwise show styled placeholder card
// (uses data-bench-src so browsers never emit 404 console errors when photos are not yet added)
function initBenchPhotoFallbacks() {
  document.querySelectorAll('.bench-photo-img').forEach(img => {
    const card = img.closest('.bench-photo-slot');
    const placeholder = card ? card.querySelector('.bench-photo-placeholder') : null;
    const candidate = img.getAttribute('data-bench-src');
    if (!candidate) {
      img.style.display = 'none';
      if (placeholder) placeholder.style.display = 'flex';
      return;
    }
    img.style.display = 'none';
    if (placeholder) placeholder.style.display = 'flex';
  });
}

function initAccessibilityAndI18n() {
  const safeGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const langBtn = document.getElementById('lang-toggle-btn');
  const applyLang = (lang) => {
    setLanguage(lang);
    if (langBtn) langBtn.textContent = lang === 'en' ? '🇮🇳 हिंदी' : '🇬🇧 English';
    if (window.PW_DEMO) window.PW_DEMO.update();
    safeSet('pw_lang', lang);
  };
  const savedLang = safeGet('pw_lang');
  if (savedLang === 'hi' || savedLang === 'en') applyLang(savedLang);
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      applyLang(getLanguage() === 'en' ? 'hi' : 'en');
    });
  }

  const textBtn = document.getElementById('a11y-large-text');
  const applyTextSize = (large) => {
    if (large) {
      document.documentElement.setAttribute('data-text-size', 'large');
      if (textBtn) textBtn.classList.add('active');
    } else {
      document.documentElement.removeAttribute('data-text-size');
      if (textBtn) textBtn.classList.remove('active');
    }
    safeSet('pw_text_size', large ? 'large' : 'normal');
  };
  if (safeGet('pw_text_size') === 'large') applyTextSize(true);
  if (textBtn) {
    textBtn.addEventListener('click', () => {
      applyTextSize(document.documentElement.getAttribute('data-text-size') !== 'large');
    });
  }

  const contrastBtn = document.getElementById('a11y-high-contrast');
  const applyContrast = (high) => {
    if (high) {
      document.documentElement.setAttribute('data-contrast', 'high');
      if (contrastBtn) contrastBtn.classList.add('active');
    } else {
      document.documentElement.removeAttribute('data-contrast');
      if (contrastBtn) contrastBtn.classList.remove('active');
    }
    safeSet('pw_contrast', high ? 'high' : 'normal');
  };
  if (safeGet('pw_contrast') === 'high') applyContrast(true);
  if (contrastBtn) {
    contrastBtn.addEventListener('click', () => {
      applyContrast(document.documentElement.getAttribute('data-contrast') !== 'high');
    });
  }
}

function initParticles(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles = [];
    const count = 80;

    const resize = () => {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.life = Math.random() * 0.5 + 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }
        draw() {
            ctx.fillStyle = `rgba(0, 200, 150, ${this.life * 0.35})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < count; i++) particles.push(new Particle());

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    };
    animate();
}

// Subtle animated waveform behind the hero reacting to active simulator state
function initHeroWaveform() {
  const canvas = document.getElementById('hero-waveform-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    canvas.width = canvas.clientWidth || 1200;
    canvas.height = canvas.clientHeight || 220;
  };
  window.addEventListener('resize', resize);
  resize();

  let phase = 0;
  const draw = () => {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const activeBeat = window.PW_DEMO?.beats?.[window.PW_DEMO.currentBeat];
    const color = activeBeat?.statusColor || '#00C896';
    const ratio = activeBeat?.rhonchiRatio ?? 0.14;
    const amp = 10 + ratio * 42;

    ctx.strokeStyle = color + '44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 6) {
      const y = H / 2 + Math.sin(x * 0.012 + phase) * amp * Math.sin((x / W) * Math.PI);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = color + '22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 6) {
      const y = H / 2 + Math.sin(x * 0.02 + phase * 1.4 + 1.2) * (amp * 0.65) * Math.sin((x / W) * Math.PI);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!prefersReducedMotion) {
      phase += 0.03 + ratio * 0.04;
      requestAnimationFrame(draw);
    }
  };
  draw();
}

// Animated Cause vs Consequence mini-chart driven by simulator data
function initCauseVsConsequenceChart() {
  const canvas = document.getElementById('cvc-mini-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const sim = simulateScenario(SCENARIOS.find(s => s.id === 'critical_red') || SCENARIOS[3]);
  const pts = [
    { label: '2:00 AM', rhonchi: 0.12, co2: 42, spo2: 97 },
    ...sim.beats.map(b => ({ label: b.time, rhonchi: b.rhonchiRatio, co2: b.co2, spo2: b.spO2 ?? 96 }))
  ];

  let progress = prefersReducedMotion ? 1 : 0;

  const drawChart = () => {
    const W = canvas.width;
    const H = canvas.height;
    const P = { t: 28, r: 24, b: 36, l: 46 };
    const gW = W - P.l - P.r;
    const gH = H - P.t - P.b;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#050C18';
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = P.t + (gH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(P.l, y);
      ctx.lineTo(P.l + gW, y);
      ctx.stroke();
    }

    const toX = i => P.l + (i / (pts.length - 1)) * gW;
    // Normalized 0..100 display scale:
    // Rhonchi: ratio * 100
    // CO2: mapped 35..70 -> 10..95
    // SpO2: mapped 80..100 -> 10..95
    const drawSeries = (getter, color, label, legendX) => {
      const maxIdx = Math.max(1, Math.floor(progress * (pts.length - 1)));
      const frac = progress * (pts.length - 1) - (maxIdx - 1);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= Math.min(maxIdx, pts.length - 1); i++) {
        const x = toX(i);
        const y = P.t + gH - (getter(pts[i]) / 100) * gH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Legend
      ctx.fillStyle = color;
      ctx.fillRect(legendX, 10, 14, 4);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText(label, legendX + 20, 16);
      void frac;
    };

    // Rhonchi ratio threshold reference line from CONFIG
    const threshY = P.t + gH - ((CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD * 100) / 100) * gH;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(245,158,11,0.45)';
    ctx.beginPath();
    ctx.moveTo(P.l, threshY);
    ctx.lineTo(P.l + gW, threshY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#F59E0B';
    ctx.font = '10px monospace';
    ctx.fillText(`Rhonchi rule (${Math.round(CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD * 100)}%)`, P.l + 6, threshY - 5);

    drawSeries(p => Math.min(100, p.spo2), '#38BDF8', 'SpO₂ (stays flat early)', P.l);
    drawSeries(p => ((p.co2 - 35) / 35) * 90 + 5, '#EF4444', 'CO₂ (rises later)', P.l + 170);
    drawSeries(p => p.rhonchi * 100, '#F59E0B', 'Rhonchi score (rises FIRST)', P.l + 300);

    // X labels
    ctx.fillStyle = '#64748B';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    pts.forEach((p, i) => ctx.fillText(p.label, toX(i), H - 12));
    ctx.textAlign = 'left';

    if (!prefersReducedMotion) {
      progress += 0.004;
      if (progress > 1.25) progress = 0;
      requestAnimationFrame(drawChart);
    }
  };

  drawChart();
}

// --- NAVIGATION ---
function initNavigation() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  // Mobile hamburger toggle
  const burger = document.getElementById('nav-hamburger-btn');
  const navLinks = document.getElementById('nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', String(open));
      burger.textContent = open ? '✕' : '☰';
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.textContent = '☰';
      });
    });
  }

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }, { passive: true });

  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        const matchingLink = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (matchingLink) matchingLink.classList.add('active');
      }
    });
  }, { threshold: 0.4, rootMargin: '-64px 0px 0px 0px' });

  ['problem-section', 'solution-section', 'demo-section', 'bench-prototype', 'business-model', 'research-section'].forEach(id => {
    const el = document.getElementById(id);
    if (el) navObserver.observe(el);
  });

  document.querySelectorAll('.nav-link, #nav-cta').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#') && href !== '#pitch') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.body.style.paddingTop = '64px';
}

// --- LAZY THREE.JS DEVICE RENDER (only loaded when scrolled into view) ---
function draw2DFallbackDevice(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width || 320;
  const H = canvas.height || 200;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#00C896';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(W * 0.15, H * 0.2, W * 0.7, H * 0.6, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#00C896';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PulmoWarn Patch', W / 2, H / 2 + 5);
}

function initThreeJS() {
    let threePromise = null;
    const loadThree = () => {
      if (!threePromise) threePromise = import('three');
      return threePromise;
    };

    const createDevice = async (canvasId) => {
        const canvas = document.getElementById(canvasId);
        if (!canvas || canvas.dataset.threeMounted) return;
        canvas.dataset.threeMounted = '1';
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return;

        let THREE;
        try {
          THREE = await loadThree();
        } catch {
          draw2DFallbackDevice(canvas);
          return;
        }

        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        } catch {
          draw2DFallbackDevice(canvas);
          return;
        }
        renderer.setSize(width, height, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 1000);
        camera.position.z = 5;
        camera.position.y = 0.5;
        camera.lookAt(0, 0, 0);

        const device = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 1.6, 0.6),
          new THREE.MeshPhysicalMaterial({ color: 0x777777, roughness: 0.4, metalness: 0.8, clearcoat: 1.0, clearcoatRoughness: 0.1 })
        );
        scene.add(device);

        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(2.2, 1.2),
          new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x00C896, emissiveIntensity: 0.05, roughness: 0.1, metalness: 0.2 })
        );
        screen.position.z = 0.301;
        device.add(screen);

        const innerGlow = new THREE.PointLight(0x00C896, 1, 3);
        innerGlow.position.set(0, 0, 0.4);
        device.add(innerGlow);

        const mainLight = new THREE.DirectionalLight(0xffffff, 5);
        mainLight.position.set(5, 5, 10);
        scene.add(mainLight);

        let targetRotationX = -0.2;
        let targetRotationY = 0.5;

        const animate = () => {
            if (!prefersReducedMotion) requestAnimationFrame(animate);
            device.position.y = Math.sin(Date.now() * 0.001) * 0.08;
            device.rotation.x += (targetRotationX - device.rotation.x) * 0.05;
            device.rotation.y += (targetRotationY - device.rotation.y) * 0.05;
            renderer.render(scene, camera);
        };
        animate();

        window.addEventListener('mousemove', (e) => {
            targetRotationY = ((e.clientX / window.innerWidth) - 0.5) * 0.8;
            targetRotationX = ((e.clientY / window.innerHeight) - 0.5) * 0.4;
        }, { passive: true });

        window.addEventListener('resize', () => {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (!w || !h) return;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
        });
    };

    ['device-canvas-hero', 'solution-device-canvas'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(entries => {
          if (entries[0].isIntersecting) {
            createDevice(id);
            obs.disconnect();
          }
        }, { rootMargin: '0px' });
        obs.observe(el);
      } else {
        createDevice(id);
      }
    });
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
    dot.style.background = state === 'safe' ? 'var(--safe)' : state === 'warning' ? 'var(--warning)' : 'var(--critical)';
    label.innerText = text;
}

// --- CAREGIVER SMS/PUSH COPY (EN + HI) ---
const CAREGIVER_MESSAGES = {
  GREEN: {
    en: 'No alert — patient breathing within baseline.',
    hi: 'कोई चेतावनी नहीं — सांस सामान्य स्तर पर है।'
  },
  AMBER: {
    en: 'Layer 0 (Amber): Possible airway congestion heard for 3 min. Please sit upright and try gentle huff coughing.',
    hi: 'लेयर 0 (अंबर): 3 मिनट से कफ की ध्वनि। कृपया सीधे बैठें और हल्की हफ कफिंग करें।'
  },
  YELLOW: {
    en: 'Layer 1 (Yellow): CO₂ trend is ≥15% above baseline for 10 min. Check on the patient and contact their doctor.',
    hi: 'लेयर 1 (पीला): 10 मिनट से CO₂ सामान्य से ≥15% अधिक। मरीज की जांच करें और डॉक्टर से संपर्क करें।'
  },
  ORANGE: {
    en: 'Urgent (Orange): Airway congestion + rising CO₂ detected together. Immediate caregiver check needed.',
    hi: 'अत्यावश्यक (नारंगी): कफ रुकावट और बढ़ता CO₂ दोनों सक्रिय। तुरंत देखभाल की आवश्यकता है।'
  },
  RED: {
    en: 'CRITICAL (Red): CO₂ >30% above baseline. Unacknowledged 5-min escalation to 108 emergency services (simulated).',
    hi: 'गंभीर (लाल): CO₂ सामान्य से >30% अधिक। 5 मिनट तक प्रतिक्रिया न मिलने पर 108 आपातकालीन एस्केलेशन (सिम्युलेटेड)।'
  }
};

// --- INTERACTIVE CLINICAL SIMULATION (Single Source of Truth) ---
export const PW_DEMO = {
  currentScenario: 1, // Default to Scenario 2
  currentBeat: 0,
  animT: 0,
  animRunning: false,
  isPlaying: true,
  speed: 1, // 1x, 4x, 12x
  playInterval: null,
  scenarios: SCENARIOS.map(sc => simulateScenario(sc)),

  switchScenario(idx) {
    this.currentScenario = idx;
    this.currentBeat = 0;

    for (let i = 0; i < 4; i++) {
      const tab = document.getElementById('scenario-tab-' + i);
      if (tab) {
        tab.classList.toggle('active', i === idx);
        tab.setAttribute('aria-selected', String(i === idx));
      }
    }

    const sc = this.scenarios[idx];
    const descEl = document.getElementById('scenario-desc-pill');
    if (descEl) descEl.textContent = sc.subtitle || sc.title;

    const leadTimePill = document.getElementById('lead-time-pill');
    if (leadTimePill) {
      leadTimePill.style.display = 'inline-flex';
      if (sc.hasLeadTime) {
        leadTimePill.innerHTML = `<span>⏱️</span> <strong>${sc.computedLeadTimeMinutes} MIN (SIMULATED)</strong> <span style="font-size:11px;color:#94A3B8;font-weight:400;">(${sc.amberTime} → ${sc.co2AlertTime})</span>`;
      } else {
        leadTimePill.innerHTML = `<span>⏱️</span> <strong>n/a: CO₂ never rose in this scenario</strong>`;
      }
    }

    this.buildTimeline();
    this.updateLeadComparisonBar();
    this.update();
  },

  get beats() {
    return this.scenarios[this.currentScenario].beats;
  },

  setSpeed(mult) {
    this.speed = mult;
    document.querySelectorAll('.sim-speed-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.speed) === mult);
    });
    if (this.isPlaying) {
      this.stopTimer();
      this.startTimer();
    }
  },

  togglePlay() {
    this.isPlaying = !this.isPlaying;
    const btn = document.getElementById('sim-play-pause-btn');
    if (btn) btn.textContent = this.isPlaying ? '⏸ Pause' : '▶ Play';
    if (this.isPlaying) this.startTimer();
    else this.stopTimer();
  },

  restart() {
    this.currentBeat = 0;
    this.update();
    this.buildTimeline();
    if (this.isPlaying) {
      this.stopTimer();
      this.startTimer();
    }
  },

  startTimer() {
    const baseMs = 3600;
    const intervalMs = Math.max(300, Math.round(baseMs / this.speed));
    this.playInterval = setInterval(() => {
      this.currentBeat = (this.currentBeat + 1) % this.beats.length;
      this.update();
      this.buildTimeline();
    }, intervalMs);
  },

  stopTimer() {
    if (this.playInterval) {
      clearInterval(this.playInterval);
      this.playInterval = null;
    }
  },

  updateLeadComparisonBar() {
    const bar = document.getElementById('sim-amber-vs-co2-bar');
    if (!bar) return;
    const sc = this.scenarios[this.currentScenario];
    if (!sc.hasLeadTime) {
      bar.innerHTML = `<span style="color:#94A3B8;">Lead time: <strong style="color:#F59E0B;">n/a: CO₂ never rose in this scenario</strong>${sc.amberTime ? ` (Layer 0 AMBER fired at ${sc.amberTime})` : ''}</span>`;
      return;
    }
    const lt = sc.computedLeadTimeMinutes;
    bar.innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:12px;margin-bottom:8px;">
        <span style="color:#F59E0B;"><strong>Layer 0 AMBER:</strong> ${sc.amberTime}</span>
        <span style="color:#00C896;font-family:var(--font-mono);font-weight:700;">${lt} min before CO₂-only alert</span>
        <span style="color:#EF4444;"><strong>CO₂-only alarm:</strong> ${sc.co2AlertTime}</span>
      </div>
      <div style="height:8px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;display:flex;">
        <div style="width:24%;background:#22C55E;" title="Normal"></div>
        <div style="width:52%;background:linear-gradient(90deg,#F59E0B,#00C896);" title="Computed Simulated Lead Time Window (${lt} min)"></div>
        <div style="width:24%;background:#EF4444;" title="CO₂-only alert at ${sc.co2AlertTime}"></div>
      </div>
    `;
  },

  buildTimeline() {
    const container = document.getElementById('demo-timeline');
    if (!container) return;
    container.innerHTML = '';

    this.beats.forEach((beat, i) => {
      const isActive = (i === this.currentBeat);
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
        this.currentBeat = i;
        this.update();
        this.buildTimeline();
      });
      container.appendChild(div);
    });
  },

  update() {
    const beat = this.beats[this.currentBeat];
    if (!beat) return;

    const badge = document.getElementById('demo-status-badge');
    const desc  = document.getElementById('demo-status-desc');
    const card  = document.getElementById('demo-status-card');
    if (badge) {
      badge.textContent = beat.status;
      badge.style.color = beat.statusColor;
    }
    if (desc) desc.textContent = beat.desc;
    if (card) card.style.borderColor = beat.statusColor + '22';

    // Update bilingual caregiver SMS/push mock
    const cgEn = document.getElementById('caregiver-msg-en');
    const cgHi = document.getElementById('caregiver-msg-hi');
    const cgState = document.getElementById('caregiver-msg-state');
    const copy = CAREGIVER_MESSAGES[beat.state] || CAREGIVER_MESSAGES.GREEN;
    if (cgEn) cgEn.textContent = copy.en;
    if (cgHi) cgHi.textContent = copy.hi;
    if (cgState) {
      cgState.textContent = `${beat.state} · ${beat.time}`;
      cgState.style.color = beat.statusColor;
    }

    this.drawPhone();
    this.drawGraph();

    const insight = document.getElementById('demo-insight-text');
    const sc = this.scenarios[this.currentScenario];
    if (insight && sc) {
      insight.textContent = sc.insightText;
    }

    const statLeadVal = document.getElementById('demo-stat-lead-val');
    if (statLeadVal && sc) {
      statLeadVal.textContent = sc.hasLeadTime ? `${sc.computedLeadTimeMinutes} min` : 'n/a';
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
    ctx.fillStyle = '#EFEFED';
    this.rrect(ctx, 24, 16, W-48, H-32, 12);
    ctx.fill();
    ctx.strokeStyle = '#00C896';
    ctx.lineWidth = 2.5;
    this.rrect(ctx, 24, 16, W-48, H-32, 12);
    ctx.stroke();
    ctx.fillStyle = '#050A12';
    this.rrect(ctx, 52, 32, W-104, H-64, 6);
    ctx.fill();

    const ox = 52, oy = 32, ow = W-104, oh = H-64;
    const cx = ox + ow/2, cy = oy + oh/2;

    if (beat.oledState === 'normal' || beat.oledState === 'detecting') {
      const pulse = 0.5 + Math.sin(t * 2.0) * 0.5;
      const gr = ctx.createRadialGradient(ox+24, cy, 0, ox+24, cy, 18+pulse*6);
      gr.addColorStop(0, `rgba(34,197,94,${0.8+pulse*0.2})`);
      gr.addColorStop(1, 'rgba(34,197,94,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(ox+24, cy, 24+pulse*6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#22C55E'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
      ctx.fillText(beat.oledState === 'normal' ? 'NORMAL' : 'DETECTING', ox+50, cy-10);
      ctx.font = '10px monospace'; ctx.fillStyle = '#166534';
      ctx.fillText(`CO\u2082: ${beat.co2} mmHg`, ox+50, cy+6);
      ctx.fillText(`AIRWAYS: ${beat.oledState === 'normal' ? 'CLEAR' : 'PATTERN?'}`, ox+50, cy+20);
    } else if (beat.oledState === 'amber' || beat.oledState === 'yellow') {
      const col = beat.oledState === 'amber' ? '#F59E0B' : '#EAB308';
      const blk = Math.sin(t * 4.0) > 0;
      ctx.fillStyle = blk ? col : '#5A3500';
      ctx.beginPath(); ctx.arc(ox+22, cy, 15, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = col; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
      ctx.fillText(beat.status.includes('DUAL') ? 'DUAL ALERT' : 'ALERT', ox+46, cy-10);
      ctx.font = '9px monospace'; ctx.fillStyle = '#8A5A00';
      ctx.fillText(`CO\u2082: ${beat.co2} mmHg`, ox+46, cy+6);
      ctx.fillText('CLEAR AIRWAY', ox+46, cy+20);
    } else {
      const blk2 = Math.sin(t * 6.5) > 0;
      if (blk2) { ctx.fillStyle = 'rgba(239,68,68,0.12)'; ctx.fillRect(ox, oy, ow, oh); }
      ctx.fillStyle = blk2 ? '#EF4444' : '#7F1D1D'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText(beat.isEmergencyDispatched ? '!! 108 DISPATCH !!' : '!! CRITICAL !!', cx, cy-12);
      ctx.font = '10px monospace'; ctx.fillStyle = blk2 ? '#FCA5A5' : '#DC2626';
      ctx.fillText(`CO\u2082: ${beat.co2} mmHg`, cx, cy+6);
      ctx.fillText(beat.isEmergencyDispatched ? 'AMBULANCE CALLED' : 'CALL FOR HELP', cx, cy+22);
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
      ctx.fillStyle = '#64748B';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No alerts — patient stable (simulated)', W/2, H/2+4);
      ctx.textAlign = 'left';
      return;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = (beat.notifColor || '#EF4444') + '44';
    ctx.lineWidth = 1;
    this.rrect(ctx, 8, 6, W-16, H-12, 8);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = beat.notifColor || '#EF4444';
    ctx.beginPath(); ctx.arc(20, 22, 5, 0, Math.PI*2); ctx.fill();
    ctx.font = 'bold 10px monospace'; ctx.fillText('PulmoWarn', 30, 26);

    ctx.fillStyle = '#64748B'; ctx.font = '9px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(beat.time, W-12, 26); ctx.textAlign = 'left';

    ctx.fillStyle = '#F1F5F9'; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(beat.notifTitle, 14, 46);

    ctx.fillStyle = '#94A3B8'; ctx.font = '10px Inter, sans-serif';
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
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const P = { t: 12, r: 16, b: 24, l: 38 };
    const gW = W - P.l - P.r, gH = H - P.t - P.b;
    const minV = 36, maxV = 68;
    const beat = this.beats[this.currentBeat];
    if (!beat) return;

    const toX = (i, total) => P.l + (i / Math.max(total-1, 1)) * gW;
    const toY = (v) => P.t + gH - ((v - minV) / (maxV - minV)) * gH;

    const baselineCo2 = 42.0;
    const l1Threshold = Math.round(baselineCo2 * (1 + CONFIG.CO2.LAYER_1_THRESHOLD_PCT / 100));
    const l2Threshold = Math.round(baselineCo2 * (1 + CONFIG.CO2.LAYER_2_THRESHOLD_PCT / 100));

    ctx.fillStyle = 'rgba(239,68,68,0.07)';
    ctx.fillRect(P.l, toY(l2Threshold), gW, toY(maxV) - toY(l2Threshold));
    ctx.fillStyle = 'rgba(245,158,11,0.07)';
    ctx.fillRect(P.l, toY(l1Threshold), gW, toY(l2Threshold) - toY(l1Threshold));

    [[baselineCo2, '#22C55E', 'baseline'], [l1Threshold, '#EAB308', 'L1'], [l2Threshold, '#EF4444', 'L2']].forEach(th => {
      ctx.strokeStyle = th[1] + '50'; ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.moveTo(P.l, toY(th[0])); ctx.lineTo(P.l + gW, toY(th[0])); ctx.stroke();
      ctx.fillStyle = th[1] + '99'; ctx.font = '8px monospace'; ctx.textAlign = 'right';
      ctx.fillText(th[2], P.l + gW, toY(th[0]) - 3);
    });
    ctx.setLineDash([]); ctx.textAlign = 'left';

    [36, baselineCo2, l1Threshold, l2Threshold, 68].forEach(v => {
      ctx.fillStyle = '#64748B'; ctx.font = '8px monospace'; ctx.textAlign = 'right';
      ctx.fillText(v, P.l - 3, toY(v) + 3);
    });
    ctx.textAlign = 'left';

    const allPts = [];
    for (let b = 0; b <= this.currentBeat; b++) {
      (this.beats[b].graphPts || [this.beats[b].co2]).forEach(v => allPts.push(v));
    }
    if (allPts.length < 2) return;

    for (let i = 1; i < allPts.length; i++) {
      const v = allPts[i];
      ctx.strokeStyle = v >= l2Threshold ? '#EF4444' : v >= l1Threshold ? '#EAB308' : v >= 44 ? '#F59E0B' : '#22C55E';
      ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(toX(i - 1, allPts.length), toY(allPts[i - 1])); ctx.lineTo(toX(i, allPts.length), toY(v)); ctx.stroke();
    }
  },

  rrect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  },

  startAnim() {
    this.animRunning = true;
    const loop = () => {
      if (!this.animRunning) return;
      this.animT += 0.04;
      this.drawDevice();
      if (!prefersReducedMotion) requestAnimationFrame(loop);
    };
    loop();
  },

  startAutoPlay() {
    const section = document.getElementById('demo-section');
    if (!section || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        if (this.isPlaying && !this.playInterval) this.startTimer();
      } else {
        this.stopTimer();
      }
    }, { threshold: 0.25 });
    obs.observe(section);
  },

  init() {
    this.switchScenario(this.currentScenario);
    this.startAnim();
    this.startAutoPlay();
  }
};

window.PW_DEMO = PW_DEMO;

// --- REVEAL ANIMATIONS ---
function initRevealAnimations() {
    if (prefersReducedMotion) return;
    document.querySelectorAll('section > .container > div, .glass-card').forEach(el => {
        gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 88%" }
        });
    });
}
