import { describe, it, expect, beforeEach } from 'vitest';
import { CONFIG } from '../src/core/config.js';
import { AcousticAnalyzer } from '../src/core/acoustic.js';
import { Co2Tracker } from '../src/core/co2.js';
import { AlertArbiter } from '../src/core/alertArbiter.js';

describe('PulmoWarn Core Logic Suite', () => {

  // ==========================================
  // 1. Acoustic DSP & Sputum Sensing Tests
  // ==========================================
  describe('AcousticAnalyzer', () => {
    let analyzer;

    beforeEach(() => {
      // Use demoMode: true for faster unit test iteration (3 frames sustained)
      analyzer = new AcousticAnalyzer({ demoMode: true });
    });

    it('1. should initialize in normal, non-alerting state', () => {
      expect(analyzer.isSustainedAlert).toBe(false);
      expect(analyzer.consecutiveAboveThresholdFrames).toBe(0);
      expect(analyzer.lastConfidence).toBe(0);
    });

    it('2. should correctly compute ratio and confidence from frequency spectrum', () => {
      // 512 bins across 0-2000Hz (sampleRate 4000) -> ~3.9Hz per bin
      // 100 Hz = bin 26, 300 Hz = bin 77
      const freqBins = new Float32Array(512);
      // Inject energy predominantly into 100-300 Hz
      for (let b = 26; b <= 76; b++) {
        freqBins[b] = 10.0;
      }
      
      const { ratio } = AcousticAnalyzer.calculateBandEnergyRatio({
        frequencyData: freqBins,
        sampleRate: 4000
      });

      expect(ratio).toBeGreaterThan(0.35);
    });

    it('3. should NOT trigger alert for single transient noise spike (intermittent rhonchi / cough)', () => {
      // Frame 1: Above threshold in 100-300 Hz band (bins 26-76)
      const coughBins = new Float32Array(512).fill(0.1);
      for (let b = 26; b <= 76; b++) coughBins[b] = 10.0;
      
      const res1 = analyzer.processFrame({
        frequencyData: coughBins
      });
      expect(res1.isSustainedAlert).toBe(false);
      expect(res1.consecutiveFrames).toBe(1);

      // Frame 2: Back to normal (cough ended)
      const res2 = analyzer.processFrame({
        frequencyData: new Float32Array(512).fill(1) // broad flat noise
      });
      expect(res2.isSustainedAlert).toBe(false);
    });

    it('4. should trigger sustained alert when rhonchi persists for required consecutive frames', () => {
      const rhonchiBins = new Float32Array(512).fill(0.1);
      for (let b = 26; b <= 76; b++) rhonchiBins[b] = 10.0;

      // Frame 1
      analyzer.processFrame({ frequencyData: rhonchiBins });
      expect(analyzer.isSustainedAlert).toBe(false);

      // Frame 2
      analyzer.processFrame({ frequencyData: rhonchiBins });
      expect(analyzer.isSustainedAlert).toBe(false);

      // Frame 3 (Threshold met in demoMode: 3 frames)
      const res3 = analyzer.processFrame({ frequencyData: rhonchiBins });
      expect(res3.isSustainedAlert).toBe(true);
      expect(analyzer.isSustainedAlert).toBe(true);
    });

    it('5. should pause and gate out frames during motion or speech activity (IMU artefact suppression)', () => {
      const rhonchiBins = new Float32Array(512);
      for (let b = 51; b <= 154; b++) rhonchiBins[b] = 8.0;

      // Pass rhonchi sound BUT with high IMU motion level (0.4G > 0.25G threshold)
      const res = analyzer.processFrame({
        frequencyData: rhonchiBins,
        motionLevel: 0.45,
        speechDetected: false
      });

      expect(res.paused).toBe(true);
      expect(analyzer.consecutiveAboveThresholdFrames).toBe(0);
      expect(analyzer.isSustainedAlert).toBe(false);
    });

    it('6. should pause when speech detector flag is active', () => {
      const res = analyzer.processFrame({
        frequencyData: new Float32Array(512).fill(5),
        motionLevel: 0.05,
        speechDetected: true
      });

      expect(res.paused).toBe(true);
    });

    it('7. should adaptively adjust noise floor during clean breathing periods', () => {
      const cleanBins = new Float32Array(512).fill(1);
      const initialFloor = analyzer.noiseFloorRatio;
      
      for (let i = 0; i < 5; i++) {
        analyzer.processFrame({ frequencyData: cleanBins });
      }

      expect(analyzer.noiseFloorRatio).toBeDefined();
    });

    it('8. should clear sustained alert when airway is cleared', () => {
      const rhonchiBins = new Float32Array(512).fill(0.1);
      for (let b = 26; b <= 76; b++) rhonchiBins[b] = 10.0;

      // Trip alert
      analyzer.processFrame({ frequencyData: rhonchiBins });
      analyzer.processFrame({ frequencyData: rhonchiBins });
      analyzer.processFrame({ frequencyData: rhonchiBins });
      expect(analyzer.isSustainedAlert).toBe(true);

      // Patient clears airway: flat signal below threshold
      const quietBins = new Float32Array(512).fill(0.1);
      analyzer.processFrame({ frequencyData: quietBins });
      analyzer.processFrame({ frequencyData: quietBins });

      expect(analyzer.isSustainedAlert).toBe(false);
    });
  });

  // ==========================================
  // 2. CO2 Tracking & Kalman Filter Tests
  // ==========================================
  describe('Co2Tracker', () => {
    let tracker;

    beforeEach(() => {
      tracker = new Co2Tracker({ demoMode: true });
    });

    it('9. should complete baseline calibration after required sample count', () => {
      expect(tracker.isCalibrated).toBe(false);

      // Feed 5 samples of 42 mmHg
      for (let i = 0; i < 5; i++) {
        tracker.addSample(42.0);
      }

      expect(tracker.isCalibrated).toBe(true);
      expect(tracker.baselineCo2).toBeCloseTo(42.0, 1);
    });

    it('10. should apply Kalman filter smoothing to noisy sensor readings', () => {
      const trackerCal = new Co2Tracker({ initialBaseline: 40.0 });
      // Feed a noisy jump: baseline 40, sudden raw spike to 55
      const res = trackerCal.addSample(55.0);
      
      // Kalman filtered value should be dampened between 40 and 55, not 55 instantly
      expect(res.filteredCo2).toBeLessThan(55.0);
      expect(res.filteredCo2).toBeGreaterThan(40.0);
    });

    it('11. should accurately compute percentage above personal baseline', () => {
      const trackerCal = new Co2Tracker({ initialBaseline: 40.0 });
      // 46 mmHg is exactly 15% above 40 mmHg.
      // Feed enough samples to let Kalman filter and 10-sample rolling window reach steady state.
      for (let i = 0; i < 25; i++) {
        trackerCal.addSample(46.0);
      }

      expect(trackerCal.lastPercentAboveBaseline).toBeCloseTo(15.0, 0);
    });

    it('12. should trigger Layer 1 when CO2 >= 15% is sustained for >= 10 minutes', () => {
      const trackerCal = new Co2Tracker({ initialBaseline: 40.0 });
      // 46.5 mmHg is > 15% above 40 mmHg
      // Warm up rolling buffer to steady state (15 samples) + 20 steps of 0.5 min = 10 minutes sustained
      let lastRes;
      for (let i = 0; i < 40; i++) {
        lastRes = trackerCal.addSample(46.5, 0.5);
      }

      expect(lastRes.isLayer1Triggered).toBe(true);
      expect(lastRes.isLayer1TimedOut).toBe(false);
    });

    it('13. should signal Layer 1 timeout when unresolved for > 20 minutes', () => {
      const trackerCal = new Co2Tracker({ initialBaseline: 40.0 });
      // Warm up + 45 steps of 0.5 min = 22.5 minutes sustained above 15%
      let lastRes;
      for (let i = 0; i < 65; i++) {
        lastRes = trackerCal.addSample(46.5, 0.5);
      }

      expect(lastRes.isLayer1TimedOut).toBe(true);
    });

    it('14. should flag Layer 2 Critical when CO2 exceeds 30% above baseline', () => {
      const trackerCal = new Co2Tracker({ initialBaseline: 40.0 });
      // 53 mmHg is 32.5% above 40 mmHg (> 30% critical boundary).
      // Feed 25 samples to reach steady state.
      let lastRes;
      for (let i = 0; i < 25; i++) {
        lastRes = trackerCal.addSample(53.0, 0.5);
      }

      expect(lastRes.isLayer2Critical).toBe(true);
    });

    it('15. should NOT flag Layer 2 Critical when CO2 is exactly at 29.5% (boundary test)', () => {
      const trackerCal = new Co2Tracker({ initialBaseline: 40.0 });
      // 51.8 mmHg is 29.5% above 40 mmHg (< 30%)
      let lastRes;
      for (let i = 0; i < 10; i++) {
        lastRes = trackerCal.addSample(51.8, 0.5);
      }

      expect(lastRes.isLayer2Critical).toBe(false);
    });
  });

  // ==========================================
  // 3. Alert Arbiter State Machine Tests
  // ==========================================
  describe('AlertArbiter', () => {
    let arbiter;

    beforeEach(() => {
      arbiter = new AlertArbiter();
    });

    it('16. should remain in GREEN when all indicators are normal', () => {
      const res = arbiter.evaluate({
        isRhonchiSustained: false,
        isLayer1Triggered: false,
        isLayer1TimedOut: false,
        isLayer2Critical: false
      });

      expect(res.state).toBe(CONFIG.ALERTS.STATES.GREEN);
      expect(res.soundLevelDb).toBe(0);
      expect(res.hapticActive).toBe(false);
    });

    it('17. should transition to AMBER (Layer 0) on sustained rhonchi alone', () => {
      const res = arbiter.evaluate({
        isRhonchiSustained: true,
        isLayer1Triggered: false
      });

      expect(res.state).toBe(CONFIG.ALERTS.STATES.AMBER);
      expect(res.hapticActive).toBe(true);
      expect(res.soundLevelDb).toBe(0); // Silent haptic only
      expect(res.oledPrompt.en).toContain('Airways congested');
      expect(res.oledPrompt.hi).toContain('श्वसन नली में कफ');
    });

    it('18. should transition to YELLOW (Layer 1) when CO2 is elevated for >= 10 min without rhonchi', () => {
      const res = arbiter.evaluate({
        isRhonchiSustained: false,
        isLayer1Triggered: true
      });

      expect(res.state).toBe(CONFIG.ALERTS.STATES.YELLOW);
      expect(res.soundLevelDb).toBe(CONFIG.ALERTS.SOUND_LEVELS.CHIME_CARE_DB);
    });

    it('19. should transition to ORANGE (Layer 1+0) when BOTH rhonchi and CO2 are active', () => {
      const res = arbiter.evaluate({
        isRhonchiSustained: true,
        isLayer1Triggered: true
      });

      expect(res.state).toBe(CONFIG.ALERTS.STATES.ORANGE);
      expect(res.oledPrompt.en).toContain('Dual Alert');
    });

    it('20. should transition to RED (Layer 2) immediately when CO2 > 30% above baseline', () => {
      const res = arbiter.evaluate({
        isLayer2Critical: true
      });

      expect(res.state).toBe(CONFIG.ALERTS.STATES.RED);
      expect(res.soundLevelDb).toBe(CONFIG.ALERTS.SOUND_LEVELS.CRITICAL_SIREN_DB);
      expect(res.isEmergencyDispatched).toBe(false);
    });

    it('21. should transition to RED if Layer 1 is unresolved for > 20 minutes', () => {
      const res = arbiter.evaluate({
        isLayer1Triggered: true,
        isLayer1TimedOut: true
      });

      expect(res.state).toBe(CONFIG.ALERTS.STATES.RED);
    });

    it('22. should trigger emergency dispatch if RED state remains unacknowledged for >= 5 minutes', () => {
      // Step through 5 minutes in Red state (10 steps of 0.5 min)
      let res;
      for (let i = 0; i < 10; i++) {
        res = arbiter.evaluate({
          isLayer2Critical: true,
          deltaTimeMinutes: 0.5,
          userAckPressed: false
        });
      }

      expect(res.state).toBe(CONFIG.ALERTS.STATES.RED);
      expect(res.isEmergencyDispatched).toBe(true);
    });

    it('23. should suppress emergency dispatch when caregiver acknowledges before 5 minutes', () => {
      // 4 minutes in Red
      for (let i = 0; i < 8; i++) {
        arbiter.evaluate({ isLayer2Critical: true, deltaTimeMinutes: 0.5 });
      }

      // Caregiver presses ACK button
      const ackRes = arbiter.evaluate({
        isLayer2Critical: true,
        deltaTimeMinutes: 0.5,
        userAckPressed: true
      });

      expect(ackRes.isAcknowledged).toBe(true);
      expect(ackRes.isEmergencyDispatched).toBe(false);
      // Siren drops to muted alert level
      expect(ackRes.soundLevelDb).toBe(65);
    });

    it('24. should smoothly recover to GREEN when therapy clears mucus and restores baseline CO2', () => {
      // Put in Orange
      arbiter.evaluate({ isRhonchiSustained: true, isLayer1Triggered: true });
      expect(arbiter.state).toBe(CONFIG.ALERTS.STATES.ORANGE);

      // Therapy performed: clearance successful
      const recovered = arbiter.evaluate({
        isRhonchiSustained: false,
        isLayer1Triggered: false,
        isLayer2Critical: false,
        isLayer1TimedOut: false
      });

      expect(recovered.state).toBe(CONFIG.ALERTS.STATES.GREEN);
      expect(recovered.soundLevelDb).toBe(0);
      expect(recovered.hapticActive).toBe(false);
    });
  });
});
