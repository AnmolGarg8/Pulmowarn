/**
 * PulmoWarn Core Configuration & Clinical Thresholds
 * 
 * Single source of truth for all DSP parameters, biomedical thresholds,
 * and escalation timers across edge algorithms, tests, and simulation.
 * 
 * Note: Prototype parameters based on clinical literature (Pasterkamp et al., Storre et al.).
 */

export const CONFIG = {
  // Acoustic / Sputum Analysis Parameters
  ACOUSTIC: {
    SAMPLE_RATE: 4000,                  // Hz (Nyquist covers up to 2000 Hz, sufficient for lung acoustics)
    FRAME_DURATION_SEC: 10,             // Frame length for discrete spectral evaluation
    RHONCHI_BAND_LOW_HZ: 100,           // Lower boundary of rhonchi bronchial acoustic energy (Hz)
    RHONCHI_BAND_HIGH_HZ: 300,          // Upper boundary of rhonchi bronchial acoustic energy (Hz)
    TOTAL_BAND_LOW_HZ: 50,              // Total evaluation band lower limit (filters DC drift/heart rumble)
    TOTAL_BAND_HIGH_HZ: 1000,           // Total evaluation band upper limit (filters airborne high freqs)
    ENERGY_RATIO_THRESHOLD: 0.35,       // E(100-300Hz) / E_total ratio indicating probable rhonchi
    MIN_CONSECUTIVE_FRAMES_SUSTAINED: 18, // 18 frames * 10s = 180s (3 minutes) sustained rule
    DEMO_ACCELERATION_FRAMES: 3,        // In accelerated demo mode: 3 frames (~30s real or 3s compressed)
    ADAPTIVE_NOISE_ALPHA: 0.05,         // Smoothing factor for rolling ambient noise floor
    SPEECH_IMU_G_THRESHOLD: 0.25,       // IMU chest vibration threshold indicative of speech/movement
  },

  // Transcutaneous CO2 (tcPCO2) Tracking Parameters
  CO2: {
    BASELINE_CALIBRATION_MINUTES: 30,   // Standard nocturnal baseline calibration window
    BASELINE_CALIBRATION_DEMO_SAMPLES: 5, // Samples required in accelerated demo mode
    SAMPLE_INTERVAL_SEC: 30,            // Transcutaneous sensor sampling period (30s)
    ROLLING_WINDOW_MINUTES: 5,          // 5-minute rolling window for trend smoothing (10 samples @ 30s)
    LAYER_1_THRESHOLD_PCT: 15.0,        // CO2 >= 15% above personal baseline triggers Yellow warning
    LAYER_2_THRESHOLD_PCT: 30.0,        // CO2 > 30% above baseline triggers Red emergency
    LAYER_1_PERSISTENCE_MINUTES: 10,    // CO2 must remain elevated for >= 10 min before Layer 1 fires
    LAYER_1_TIMEOUT_MINUTES: 20,        // Unresolved Layer 1 for > 20 min escalates to Layer 2 Red
    KALMAN: {
      PROCESS_NOISE_Q: 0.05,            // Estimated physiological variance per sample
      MEASUREMENT_NOISE_R: 0.50,        // Sensor noise variance
    }
  },

  // Alert Arbiter States & Timers
  ALERTS: {
    STATES: {
      GREEN: 'GREEN',                   // Baseline / Normal (No alert)
      AMBER: 'AMBER',                   // Layer 0: Sputum / Rhonchi sustained >= 3 min
      YELLOW: 'YELLOW',                 // Layer 1: CO2 >= 15% above baseline sustained >= 10 min
      ORANGE: 'ORANGE',                 // Layer 1+0: Dual active (Sputum + CO2 rising)
      RED: 'RED',                       // Layer 2: CO2 > 30% OR Layer 1 unresolved > 20 min
    },
    ESCALATION_TIMEOUT_MINUTES: 5,      // Unacknowledged Red alert triggers 108 Emergency dispatch
    SOUND_LEVELS: {
      HAPTIC_ONLY: 0,
      CHIME_CARE_DB: 65,
      CRITICAL_SIREN_DB: 85,
    }
  }
};
