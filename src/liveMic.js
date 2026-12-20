/**
 * PulmoWarn Live Web Audio API Microphone Engine
 * 
 * Directly couples the browser microphone to src/core/acoustic.js, displaying
 * live FFT power spectrum with the 100-300 Hz rhonchi band highlighted,
 * energy ratio gauges, and temporal persistence triggers.
 */

import { AcousticAnalyzer } from './core/acoustic.js';
import { CONFIG } from './core/config.js';
import { t } from './i18n.js';

export class LiveMicEngine {
  constructor() {
    this.audioCtx = null;
    this.mediaStream = null;
    this.analyser = null;
    this.sourceNode = null;
    this.animFrameId = null;
    this.isRunning = false;
    this.demoSpeed = true; // Default to demo speed (10s sustained rule) for immediate hackathon inspection

    this.analyzer = new AcousticAnalyzer({ demoMode: this.demoSpeed });

    // UI elements cache
    this.canvas = null;
    this.canvasCtx = null;
    this.startBtn = null;
    this.demoSpeedBtn = null;
    this.statusEl = null;
    this.ratioEl = null;
    this.ratioBar = null;
    this.confidenceEl = null;
    this.confidenceBar = null;
    this.sustainedBadge = null;
  }

  init(containerId = 'live-mic-section', { attachStartListener = true } = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    this.canvas = document.getElementById('live-mic-canvas');
    if (this.canvas) {
      this.canvasCtx = this.canvas.getContext('2d');
    }

    this.startBtn = document.getElementById('live-mic-toggle-btn');
    this.demoSpeedBtn = document.getElementById('live-mic-speed-btn');
    this.statusEl = document.getElementById('live-mic-status-text');
    this.ratioEl = document.getElementById('live-mic-ratio-val');
    this.ratioBar = document.getElementById('live-mic-ratio-bar');
    this.confidenceEl = document.getElementById('live-mic-conf-val');
    this.confidenceBar = document.getElementById('live-mic-conf-bar');
    this.sustainedBadge = document.getElementById('live-mic-alert-badge');

    if (this.startBtn && attachStartListener) {
      this.startBtn.addEventListener('click', () => this.toggle());
    }

    if (this.demoSpeedBtn) {
      this.demoSpeedBtn.addEventListener('click', () => {
        this.demoSpeed = !this.demoSpeed;
        this.analyzer = new AcousticAnalyzer({ demoMode: this.demoSpeed });
        this.demoSpeedBtn.textContent = this.demoSpeed ? t('demoSpeed') : t('normalSpeed');
        this.demoSpeedBtn.style.borderColor = this.demoSpeed ? '#F59E0B' : '#00C896';
      });
    }

    // Populate threshold labels dynamically from src/core/config.js
    const ratioPct = Math.round(CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD * 100);
    const normalLbl = document.getElementById('live-mic-normal-label');
    const threshLbl = document.getElementById('live-mic-threshold-label');
    if (normalLbl) normalLbl.textContent = `Normal (<${ratioPct}%)`;
    if (threshLbl) threshLbl.textContent = `Alert Threshold (${ratioPct}% / ${CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD})`;

    // Render initial idle canvas
    this.renderIdleCanvas();
  }

  async toggle() {
    if (this.isRunning) {
      this.stop();
    } else {
      await this.start();
    }
  }

  async start() {
    try {
      if (this.statusEl) {
        this.statusEl.textContent = 'Requesting browser microphone access...';
        this.statusEl.style.color = '#F59E0B';
      }

      // Check getUserMedia support
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Web Audio getUserMedia is not supported in this browser environment.');
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false
      });

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
      
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }

      this.sourceNode = this.audioCtx.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.65;

      this.sourceNode.connect(this.analyser);

      this.isRunning = true;
      if (this.startBtn) {
        this.startBtn.textContent = t('stopMic');
        this.startBtn.classList.add('btn-active-red');
      }
      if (this.statusEl) {
        this.statusEl.textContent = 'Listening live · Local processing in browser RAM';
        this.statusEl.style.color = '#22C55E';
      }

      this.loop();
    } catch (err) {
      console.warn('Microphone permission or audio context failure:', err);
      this.stop();
      if (this.statusEl) {
        this.statusEl.textContent = `${t('micDenied')} (${err.message || 'Access Denied'})`;
        this.statusEl.style.color = '#EF4444';
      }
    }
  }

  stop() {
    this.isRunning = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }

    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }

    if (this.startBtn) {
      this.startBtn.textContent = t('startMic');
      this.startBtn.classList.remove('btn-active-red');
    }

    if (this.statusEl) {
      this.statusEl.textContent = 'Microphone standby · Click Start to analyze acoustics';
      this.statusEl.style.color = '#94A3B8';
    }

    if (this.sustainedBadge) {
      this.sustainedBadge.style.display = 'none';
    }

    this.renderIdleCanvas();
  }

  loop() {
    if (!this.isRunning || !this.analyser) return;

    const bufferLength = this.analyser.frequencyBinCount; // 512 bins for 1024 fft
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);

    // Feed FFT magnitudes into src/core/acoustic.js analyzer
    const sampleRate = this.audioCtx.sampleRate || 44100;
    const res = this.analyzer.processFrame({
      frequencyData: dataArray,
      sampleRate: sampleRate
    });

    // Update Telemetry Meters
    if (this.ratioEl) {
      this.ratioEl.textContent = `${(res.ratio * 100).toFixed(1)}%`;
    }
    if (this.ratioBar) {
      this.ratioBar.style.width = `${Math.min(100, res.ratio * 100)}%`;
      this.ratioBar.style.background = res.ratio >= CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD ? '#F59E0B' : '#00C896';
    }

    if (this.confidenceEl) {
      this.confidenceEl.textContent = `${(res.confidence * 100).toFixed(0)}%`;
    }
    if (this.confidenceBar) {
      this.confidenceBar.style.width = `${Math.min(100, res.confidence * 100)}%`;
    }

    if (this.sustainedBadge) {
      if (res.isSustainedAlert) {
        this.sustainedBadge.style.display = 'inline-flex';
        this.sustainedBadge.textContent = '🚨 LAYER 0 SUSTAINED AMBER (SPUTUM DETECTED)';
      } else if (res.ratio >= CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD) {
        this.sustainedBadge.style.display = 'inline-flex';
        this.sustainedBadge.textContent = `⚠️ RHONCHI DETECTING (${res.consecutiveFrames}/${this.analyzer.requiredConsecutiveFrames} frames)`;
      } else {
        this.sustainedBadge.style.display = 'none';
      }
    }

    // Draw Spectrum on Canvas
    this.drawSpectrum(dataArray, sampleRate, res);

    this.animFrameId = requestAnimationFrame(() => this.loop());
  }

  drawSpectrum(dataArray, sampleRate, analysisResult) {
    if (!this.canvasCtx || !this.canvas) return;
    const ctx = this.canvasCtx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Highlight the 100-300 Hz Rhonchi Band Zone
    const maxFreq = 1000; // Display 0 to 1000 Hz
    const x100 = (100 / maxFreq) * W;
    const x300 = (300 / maxFreq) * W;
    const isAboveThreshold = analysisResult.ratio >= CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD;

    ctx.fillStyle = isAboveThreshold
      ? 'rgba(245, 158, 11, 0.12)'
      : 'rgba(0, 200, 150, 0.08)';
    ctx.fillRect(x100, 0, x300 - x100, H);

    ctx.strokeStyle = isAboveThreshold
      ? 'rgba(245, 158, 11, 0.5)'
      : 'rgba(0, 200, 150, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(x100, 0, x300 - x100, H);
    ctx.setLineDash([]);

    // Band Label in highlighted region
    ctx.fillStyle = isAboveThreshold ? '#F59E0B' : '#00C896';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText('100–300 Hz RHONCHI BAND', x100 + 8, 18);

    // Draw Frequency Bars (0 to 1000 Hz)
    const binWidth = (sampleRate / 2) / dataArray.length;
    const maxBinsToDisplay = Math.min(dataArray.length, Math.ceil(maxFreq / binWidth));
    const barWidth = W / maxBinsToDisplay;

    for (let i = 0; i < maxBinsToDisplay; i++) {
      const freq = i * binWidth;
      const mag = dataArray[i]; // 0 to 255
      const barH = (mag / 255) * (H - 30);
      const x = i * barWidth;
      const y = H - barH;

      const inRhonchiBand = freq >= 100 && freq <= 300;
      if (inRhonchiBand) {
        ctx.fillStyle = isAboveThreshold ? '#F59E0B' : '#00C896';
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
      }

      ctx.fillRect(x, y, Math.max(1, barWidth - 1), barH);
    }

    // Frequency Axis ticks
    ctx.fillStyle = '#64748B';
    ctx.font = '9px JetBrains Mono, monospace';
    ctx.fillText('50Hz', (50 / maxFreq) * W - 10, H - 6);
    ctx.fillText('100Hz', x100 - 12, H - 6);
    ctx.fillText('300Hz', x300 - 12, H - 6);
    ctx.fillText('500Hz', (500 / maxFreq) * W - 12, H - 6);
    ctx.fillText('1000Hz', W - 38, H - 6);
  }

  renderIdleCanvas() {
    if (!this.canvasCtx || !this.canvas) return;
    const ctx = this.canvasCtx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#060E1C';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#475569';
    ctx.font = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Live Spectrum Analyzer Standby', W / 2, H / 2 - 10);

    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = '#334155';
    ctx.fillText('Click "Start Live Microphone" above to stream 0–1000 Hz acoustics', W / 2, H / 2 + 14);
    ctx.textAlign = 'left';
  }
}
