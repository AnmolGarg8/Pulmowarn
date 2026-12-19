import { describe, it, expect } from 'vitest';
import { SCENES, MASTER_DURATION_SEC, getSimulationFacts, getSceneAtTime } from '../src/video/timeline.js';
import { SCENARIOS } from '../src/scenarios.js';
import { simulateScenario } from '../src/core/simulator.js';
import { CONFIG } from '../src/core/config.js';

describe('PulmoWarn Concept Animation Timeline', () => {
  it('1. scene durations sum exactly to MASTER_DURATION_SEC and stay under 5:00', () => {
    const total = SCENES.reduce((sum, sc) => sum + sc.duration, 0);
    expect(total).toBe(MASTER_DURATION_SEC);
    expect(MASTER_DURATION_SEC).toBeLessThanOrEqual(300);
    expect(SCENES).toHaveLength(11);
  });

  it('2. scenes are contiguous with no gaps or overlaps', () => {
    expect(SCENES[0].start).toBe(0);
    for (let i = 0; i < SCENES.length; i++) {
      const sc = SCENES[i];
      expect(sc.end - sc.start).toBe(sc.duration);
      if (i > 0) {
        expect(sc.start).toBe(SCENES[i - 1].end);
      }
    }
    expect(SCENES[SCENES.length - 1].end).toBe(MASTER_DURATION_SEC);
    expect(getSceneAtTime(0).id).toBe('hook');
    expect(getSceneAtTime(175).id).toBe('leadTime');
    expect(getSceneAtTime(MASTER_DURATION_SEC).id).toBe('close');
  });

  it('3. lead-time and thresholds come strictly from src/core/simulator.js and src/core/config.js', () => {
    const facts = getSimulationFacts();
    const sc = SCENARIOS.find(s => s.id === 'critical_red');
    const sim = simulateScenario(sc);

    expect(facts.leadTimeMinutes).toBe(sim.computedLeadTimeMinutes);
    expect(facts.amberTime).toBe(sim.amberTime);
    expect(facts.co2OnlyTime).toBe(sim.co2AlertTime);
    expect(facts.ratioThreshold).toBe(CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD);
    expect(facts.layer1Pct).toBe(CONFIG.CO2.LAYER_1_THRESHOLD_PCT);
    expect(facts.layer2Pct).toBe(CONFIG.CO2.LAYER_2_THRESHOLD_PCT);
    expect(facts.escalationMinutes).toBe(CONFIG.ALERTS.ESCALATION_TIMEOUT_MINUTES);
    expect(facts.sustainedMinutes).toBe(
      Math.round((CONFIG.ACOUSTIC.MIN_CONSECUTIVE_FRAMES_SUSTAINED * CONFIG.ACOUSTIC.FRAME_DURATION_SEC) / 60)
    );
  });

  it('4. every scene has both English and Hindi captions', () => {
    for (const sc of SCENES) {
      expect(sc.captionEn.length).toBeGreaterThan(10);
      expect(sc.captionHi.length).toBeGreaterThan(10);
    }
  });
});
