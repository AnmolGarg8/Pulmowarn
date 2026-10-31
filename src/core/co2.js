/**
 * PulmoWarn Transcutaneous CO2 (tcPCO2) Tracking Engine
 * 
 * Implements discrete 30s sampling, 1D Kalman smoothing, nocturnal baseline
 * calibration, 5-minute rolling average, and duration persistence counters.
 * 
 * Framework-free pure JavaScript ES module.
 */

import { CONFIG } from './config.js';

export class Co2Tracker {
  /**
   * @param {Object} options
   * @param {boolean} [options.demoMode=false] - In demo mode, calibration requires fewer samples
   * @param {number} [options.initialBaseline] - Pre-set baseline (optional)
   */
  constructor(options = {}) {
    this.demoMode = !!options.demoMode;
    
    // Kalman Filter internal state
    this.kalmanX = options.initialBaseline !== undefined ? options.initialBaseline : null; // Estimated CO2 state (mmHg)
    this.kalmanP = 1.0;  // Estimation error covariance
    this.Q = CONFIG.CO2.KALMAN.PROCESS_NOISE_Q;
    this.R = CONFIG.CO2.KALMAN.MEASUREMENT_NOISE_R;

    // Baseline Calibration
    this.baselineCalibrationRequiredSamples = this.demoMode
      ? CONFIG.CO2.BASELINE_CALIBRATION_DEMO_SAMPLES
      : Math.floor((CONFIG.CO2.BASELINE_CALIBRATION_MINUTES * 60) / CONFIG.CO2.SAMPLE_INTERVAL_SEC); // 60 samples
    
    this.calibrationBuffer = [];
    this.isCalibrated = options.initialBaseline !== undefined;
    this.baselineCo2 = options.initialBaseline ?? 40.0; // Default clinical baseline 40 mmHg until calibrated

    // Rolling 5-minute window buffer (10 samples @ 30s = 300s = 5 mins)
    this.rollingWindowSize = Math.max(1, Math.floor((CONFIG.CO2.ROLLING_WINDOW_MINUTES * 60) / CONFIG.CO2.SAMPLE_INTERVAL_SEC));
    this.rollingBuffer = [];

    // Persistence & Timers (in minutes of simulated or real time)
    this.minutesAboveLayer1 = 0; // Accumulated minutes rolling avg >= 15% above baseline
    this.lastPercentAboveBaseline = 0;
  }

  /**
   * Applies 1D Kalman smoothing to raw sensor measurement.
   * 
   * @param {number} rawMeasurement - Raw sensor value in mmHg
   * @returns {number} Filtered estimate
   */
  filterSample(rawMeasurement) {
    if (this.kalmanX === null) {
      this.kalmanX = rawMeasurement;
      return this.kalmanX;
    }

    // Predict phase
    const pPredicted = this.kalmanP + this.Q;

    // Update phase
    const K = pPredicted / (pPredicted + this.R); // Kalman gain
    this.kalmanX = this.kalmanX + K * (rawMeasurement - this.kalmanX);
    this.kalmanP = (1 - K) * pPredicted;

    return this.kalmanX;
  }

  /**
   * Feeds a single discrete sample into the CO2 engine.
   * 
   * @param {number} rawCo2 - Measured tcPCO2 reading in mmHg
   * @param {number} [deltaTimeMinutes=0.5] - Time elapsed since last sample (default 30s = 0.5 min)
   * @returns {{
   *   filteredCo2: number,
   *   rollingMean5Min: number,
   *   baseline: number,
   *   percentAboveBaseline: number,
   *   isCalibrated: boolean,
   *   minutesAboveLayer1: number,
   *   isLayer1Triggered: boolean,
   *   isLayer1TimedOut: boolean,
   *   isLayer2Critical: boolean
   * }}
   */
  addSample(rawCo2, deltaTimeMinutes = 0.5) {
    // 1. Kalman Smoothing
    const filtered = this.filterSample(rawCo2);

    // 2. Baseline Calibration Phase
    if (!this.isCalibrated) {
      this.calibrationBuffer.push(filtered);
      if (this.calibrationBuffer.length >= this.baselineCalibrationRequiredSamples) {
        const sum = this.calibrationBuffer.reduce((a, b) => a + b, 0);
        this.baselineCo2 = Number((sum / this.calibrationBuffer.length).toFixed(1));
        this.isCalibrated = true;
      }
    }

    // 3. 5-Minute Rolling Average
    this.rollingBuffer.push(filtered);
    if (this.rollingBuffer.length > this.rollingWindowSize) {
      this.rollingBuffer.shift();
    }
    const rollingSum = this.rollingBuffer.reduce((a, b) => a + b, 0);
    const rollingMean = rollingSum / this.rollingBuffer.length;

    // 4. Compute % Delta Relative to Personal Baseline
    const pctDelta = this.baselineCo2 > 0
      ? ((rollingMean - this.baselineCo2) / this.baselineCo2) * 100
      : 0;
    this.lastPercentAboveBaseline = pctDelta;

    // 5. Evaluate Thresholds & Persistence
    const isAboveL1 = pctDelta >= CONFIG.CO2.LAYER_1_THRESHOLD_PCT;
    const isAboveL2 = pctDelta > CONFIG.CO2.LAYER_2_THRESHOLD_PCT;

    if (isAboveL1) {
      this.minutesAboveLayer1 += deltaTimeMinutes;
    } else {
      // Cooldown / recovery
      this.minutesAboveLayer1 = Math.max(0, this.minutesAboveLayer1 - deltaTimeMinutes * 1.5);
    }

    // Layer 1 triggers when elevated for >= 10 minutes
    const isLayer1Triggered = this.minutesAboveLayer1 >= CONFIG.CO2.LAYER_1_PERSISTENCE_MINUTES;
    
    // Layer 1 times out and escalates when unresolved for > 20 minutes
    const isLayer1TimedOut = this.minutesAboveLayer1 > CONFIG.CO2.LAYER_1_TIMEOUT_MINUTES;

    return {
      filteredCo2: Number(filtered.toFixed(1)),
      rollingMean5Min: Number(rollingMean.toFixed(1)),
      baseline: Number(this.baselineCo2.toFixed(1)),
      percentAboveBaseline: Number(pctDelta.toFixed(1)),
      isCalibrated: this.isCalibrated,
      minutesAboveLayer1: Number(this.minutesAboveLayer1.toFixed(1)),
      isLayer1Triggered,
      isLayer1TimedOut,
      isLayer2Critical: isAboveL2
    };
  }

  /**
   * Resets CO2 tracking engine (e.g., when sensor is detached or recalibrated).
   * 
   * @param {number} [newBaseline] - Optional new baseline to adopt immediately
   */
  reset(newBaseline) {
    this.kalmanX = null;
    this.kalmanP = 1.0;
    this.rollingBuffer = [];
    this.minutesAboveLayer1 = 0;
    this.lastPercentAboveBaseline = 0;
    if (newBaseline !== undefined) {
      this.baselineCo2 = newBaseline;
      this.isCalibrated = true;
      this.calibrationBuffer = [newBaseline];
    } else {
      this.isCalibrated = false;
      this.calibrationBuffer = [];
    }
  }
}
