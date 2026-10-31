/**
 * PulmoWarn Acoustic DSP Engine
 * 
 * Provides discrete Goertzel / band-energy spectral analysis, rhonchi confidence
 * scoring, artefact gating (speech/motion), and temporal persistence verification.
 * 
 * Framework-free pure JavaScript ES module.
 */

import { CONFIG } from './config.js';

export class AcousticAnalyzer {
  /**
   * @param {Object} options
   * @param {boolean} [options.demoMode=false] - Compress sustained detection window for testing/demo
   * @param {number} [options.customThreshold] - Override default energy ratio threshold
   */
  constructor(options = {}) {
    this.demoMode = !!options.demoMode;
    this.threshold = options.customThreshold ?? CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD;
    
    // Sustained frame threshold (18 frames in normal = 3 mins; 3 frames in demo = ~30s or test)
    this.requiredConsecutiveFrames = this.demoMode
      ? CONFIG.ACOUSTIC.DEMO_ACCELERATION_FRAMES
      : CONFIG.ACOUSTIC.MIN_CONSECUTIVE_FRAMES_SUSTAINED;

    this.consecutiveAboveThresholdFrames = 0;
    this.noiseFloorRatio = 0.10; // Rolling estimate of background energy ratio
    this.lastRatio = 0;
    this.lastConfidence = 0;
    this.isSustainedAlert = false;
    this.isSpeechOrMotionPaused = false;
  }

  /**
   * Computes discrete energy using the Goertzel algorithm for a target frequency.
   * Efficient for targeted band evaluation on embedded microcontrollers or in browser.
   * 
   * @param {Float32Array|Array<number>} samples - Time-domain audio buffer
   * @param {number} targetFreq - Target frequency in Hz
   * @param {number} sampleRate - Sampling rate in Hz
   * @returns {number} Normalized power
   */
  static goertzelMagnitudeSquared(samples, targetFreq, sampleRate) {
    const N = samples.length;
    if (N === 0) return 0;
    
    const k = Math.round((N * targetFreq) / sampleRate);
    const omega = (2 * Math.PI * k) / N;
    const coeff = 2 * Math.cos(omega);

    let q0 = 0;
    let q1 = 0;
    let q2 = 0;

    for (let i = 0; i < N; i++) {
      q0 = coeff * q1 - q2 + samples[i];
      q2 = q1;
      q1 = q0;
    }

    const real = q1 - q2 * Math.cos(omega);
    const imag = q2 * Math.sin(omega);
    return (real * real + imag * imag) / (N * N);
  }

  /**
   * Evaluates energy in the 100-300 Hz rhonchi band relative to the total 50-1000 Hz respiratory band.
   * Can evaluate from raw audio samples OR directly from FFT frequency-domain magnitude spectrum.
   * 
   * @param {Object} input
   * @param {Float32Array|Array<number>} [input.samples] - Raw audio time-domain array
   * @param {Float32Array|Uint8Array|Array<number>} [input.frequencyData] - FFT magnitude bins
   * @param {number} [input.sampleRate=4000] - Sample rate if passing samples
   * @param {number} [input.fftSize=1024] - FFT size if passing frequencyData
   * @returns {{ rhonchiEnergy: number, totalEnergy: number, ratio: number }}
   */
  static calculateBandEnergyRatio({ samples, frequencyData, sampleRate = CONFIG.ACOUSTIC.SAMPLE_RATE, fftSize = 1024 }) {
    let rhonchiEnergy = 0;
    let totalEnergy = 0;

    if (frequencyData) {
      // Evaluation directly from Web Audio AnalyserNode frequency bins
      const binWidth = (sampleRate / 2) / frequencyData.length;
      const lowBin = Math.max(1, Math.floor(CONFIG.ACOUSTIC.TOTAL_BAND_LOW_HZ / binWidth));
      const rhonchiStartBin = Math.floor(CONFIG.ACOUSTIC.RHONCHI_BAND_LOW_HZ / binWidth);
      const rhonchiEndBin = Math.ceil(CONFIG.ACOUSTIC.RHONCHI_BAND_HIGH_HZ / binWidth);
      const highBin = Math.min(frequencyData.length - 1, Math.ceil(CONFIG.ACOUSTIC.TOTAL_BAND_HIGH_HZ / binWidth));

      for (let i = lowBin; i <= highBin; i++) {
        // frequencyData is either 0-255 (Uint8Array) or dB (Float32Array)
        const val = frequencyData[i];
        const mag = typeof val === 'number' && val < 0 
          ? Math.pow(10, val / 20) // Convert dB to linear magnitude if float dB
          : val;
        const pwr = mag * mag;
        totalEnergy += pwr;

        if (i >= rhonchiStartBin && i <= rhonchiEndBin) {
          rhonchiEnergy += pwr;
        }
      }
    } else if (samples && samples.length > 0) {
      // Evaluate discrete bins across 50 to 1000 Hz in steps of 25 Hz
      const step = 25;
      for (let f = CONFIG.ACOUSTIC.TOTAL_BAND_LOW_HZ; f <= CONFIG.ACOUSTIC.TOTAL_BAND_HIGH_HZ; f += step) {
        const pwr = AcousticAnalyzer.goertzelMagnitudeSquared(samples, f, sampleRate);
        totalEnergy += pwr;
        if (f >= CONFIG.ACOUSTIC.RHONCHI_BAND_LOW_HZ && f <= CONFIG.ACOUSTIC.RHONCHI_BAND_HIGH_HZ) {
          rhonchiEnergy += pwr;
        }
      }
    }

    const ratio = totalEnergy > 1e-9 ? Math.min(1.0, rhonchiEnergy / totalEnergy) : 0;
    return { rhonchiEnergy, totalEnergy, ratio };
  }

  /**
   * Processes a single ~10-second analysis frame or discrete scenario ratio.
   * 
   * @param {Object} frameData
   * @param {Float32Array|Array<number>} [frameData.samples] - Time-domain audio buffer
   * @param {Float32Array|Uint8Array} [frameData.frequencyData] - FFT magnitude bins
   * @param {number} [frameData.sampleRate=4000] - Sample rate
   * @param {number} [frameData.motionLevel=0] - Measured IMU motion/vibration level (in G)
   * @param {boolean} [frameData.speechDetected=false] - External voice activity detector flag
   * @param {number} [frameData.ratio] - Directly provided rhonchi band energy ratio (0.0 to 1.0)
   * @param {number} [frameData.durationMinutes=0] - Elapsed duration for scenario stepping
   * @returns {{
   *   ratio: number,
   *   confidence: number,
   *   isSustainedAlert: boolean,
   *   consecutiveFrames: number,
   *   paused: boolean,
   *   noiseFloor: number
   * }}
   */
  processFrame({ samples, frequencyData, sampleRate = CONFIG.ACOUSTIC.SAMPLE_RATE, motionLevel = 0, speechDetected = false, ratio: directRatio, durationMinutes = 0 } = {}) {
    // 1. Motion & Speech Artefact Gating
    const isMotionArtefact = motionLevel > CONFIG.ACOUSTIC.SPEECH_IMU_G_THRESHOLD;
    if (isMotionArtefact || speechDetected) {
      this.isSpeechOrMotionPaused = true;
      // Do not clear history immediately; suspend count increment to prevent false alarms
      return {
        ratio: this.lastRatio,
        confidence: this.lastConfidence,
        isSustainedAlert: this.isSustainedAlert,
        consecutiveFrames: this.consecutiveAboveThresholdFrames,
        paused: true,
        noiseFloor: this.noiseFloorRatio
      };
    }

    this.isSpeechOrMotionPaused = false;

    // 2. Compute Band Energy Ratio
    const ratio = typeof directRatio === 'number'
      ? directRatio
      : AcousticAnalyzer.calculateBandEnergyRatio({ samples, frequencyData, sampleRate }).ratio;
    this.lastRatio = ratio;

    // 3. Adaptive Noise-Floor Tracking
    // When no rhonchi is suspected, gently adapt baseline noise floor
    if (ratio < this.threshold) {
      this.noiseFloorRatio = (1 - CONFIG.ACOUSTIC.ADAPTIVE_NOISE_ALPHA) * this.noiseFloorRatio +
                             CONFIG.ACOUSTIC.ADAPTIVE_NOISE_ALPHA * ratio;
    }

    // 4. Rhonchi Confidence Score (0.0 to 1.0)
    // Non-linear sigmoid-like response above threshold
    let confidence = 0;
    if (ratio >= this.threshold) {
      // Maps threshold .. 1.0 -> 0.5 .. 1.0
      confidence = Math.min(1.0, 0.5 + ((ratio - this.threshold) / (1.0 - this.threshold)) * 0.5);
    } else {
      // Maps 0 .. threshold -> 0.0 .. 0.5
      confidence = Math.max(0.0, (ratio / this.threshold) * 0.45);
    }
    this.lastConfidence = confidence;

    // 5. Temporal Persistence Rule
    const frameInc = durationMinutes > 0
      ? (this.demoMode ? Math.max(1, Math.round(durationMinutes)) : Math.max(1, Math.round(durationMinutes * 6)))
      : 1;

    if (ratio >= this.threshold) {
      this.consecutiveAboveThresholdFrames += frameInc;
      if (this.consecutiveAboveThresholdFrames >= this.requiredConsecutiveFrames) {
        this.isSustainedAlert = true;
      }
    } else {
      // Rapid reset on clear signal: if below threshold for 2 frames, drop alert
      if (this.consecutiveAboveThresholdFrames > 0) {
        this.consecutiveAboveThresholdFrames = Math.max(0, this.consecutiveAboveThresholdFrames - 2 * frameInc);
      }
      if (this.consecutiveAboveThresholdFrames === 0) {
        this.isSustainedAlert = false;
      }
    }

    return {
      ratio: Number(ratio.toFixed(4)),
      confidence: Number(confidence.toFixed(4)),
      isSustainedAlert: this.isSustainedAlert,
      consecutiveFrames: this.consecutiveAboveThresholdFrames,
      paused: false,
      noiseFloor: Number(this.noiseFloorRatio.toFixed(4))
    };
  }

  /**
   * Resets analyzer state (e.g. after patient coughs or clears airway).
   */
  reset() {
    this.consecutiveAboveThresholdFrames = 0;
    this.isSustainedAlert = false;
    this.isSpeechOrMotionPaused = false;
    this.lastRatio = 0;
    this.lastConfidence = 0;
  }
}
