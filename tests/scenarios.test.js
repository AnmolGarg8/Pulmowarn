import { describe, it, expect } from 'vitest';
import { CONFIG } from '../src/core/config.js';
import { SCENARIOS } from '../src/scenarios.js';
import { simulateScenario, NO_CO2_LEAD_TIME_TEXT } from '../src/core/simulator.js';

describe('PulmoWarn Clinical Scenarios Integration Suite', () => {

  it('1. should verify scenario definitions are purely input data without hardcoded status fields', () => {
    expect(SCENARIOS).toHaveLength(4);
    for (const sc of SCENARIOS) {
      expect(sc.id).toBeDefined();
      expect(sc.beats).toBeDefined();
      for (const beat of sc.beats) {
        expect(beat.co2).toBeTypeOf('number');
        expect(beat.rhonchiRatio).toBeTypeOf('number');
        // Confirm no duplicated hardcoded states inside input beats
        expect(beat.status).toBeUndefined();
        expect(beat.statusColor).toBeUndefined();
        expect(beat.stateBadge).toBeUndefined();
      }
    }
  });

  it('2. Scenario 1 (Stable Sleep): should maintain GREEN state and null lead time throughout', () => {
    const sc = SCENARIOS.find(s => s.id === 'stable');
    expect(sc).toBeDefined();

    const sim = simulateScenario(sc);
    expect(sim.leadTimeMinutes).toBeNull();
    expect(sim.computedLeadTimeMinutes).toBeNull();
    expect(sim.hasLeadTime).toBe(false);
    expect(sim.leadTimeDisplay).toBe(NO_CO2_LEAD_TIME_TEXT);
    expect(sim.finalState).toBe(CONFIG.ALERTS.STATES.GREEN);
    expect(sim.finalEmergencyDispatched).toBe(false);

    for (const b of sim.beats) {
      expect(b.state).toBe(CONFIG.ALERTS.STATES.GREEN);
      expect(b.hapticActive).toBe(false);
      expect(b.soundLevelDb).toBe(0);
      expect(b.notifTitle).toBeNull();
    }
  });

  it('3. Scenario 2 (Sputum Cleared): should fire AMBER Layer 0 at 2:14 AM, return null lead time since CO2 never rose, and recover', () => {
    const sc = SCENARIOS.find(s => s.id === 'sputum_cleared');
    expect(sc).toBeDefined();

    const sim = simulateScenario(sc);
    expect(sim.amberTime).toBe('2:14 AM');
    expect(sim.co2AlertTime).toBeNull();
    expect(sim.leadTimeMinutes).toBeNull();
    expect(sim.hasLeadTime).toBe(false);
    expect(sim.leadTimeDisplay).toBe(NO_CO2_LEAD_TIME_TEXT);

    // Step 0: 2:00 AM - Baseline GREEN
    expect(sim.beats[0].state).toBe(CONFIG.ALERTS.STATES.GREEN);

    // Step 1: 2:11 AM - Rhonchi detecting (<3 min, not yet sustained alert)
    expect(sim.beats[1].state).toBe(CONFIG.ALERTS.STATES.GREEN);
    expect(sim.beats[1].status).toBe('ACOUSTIC DETECTING');

    // Step 2: 2:14 AM - Rhonchi sustained >= 3 min -> AMBER Layer 0 fires!
    expect(sim.beats[2].state).toBe(CONFIG.ALERTS.STATES.AMBER);
    expect(sim.beats[2].status).toBe('SPUTUM ALERT');
    expect(sim.beats[2].hapticActive).toBe(true);
    expect(sim.beats[2].notifTitle).toBe('Airways sound congested.');

    // Step 3: 2:18 AM - Patient clears airway -> recovers
    expect(sim.beats[3].state).toBe(CONFIG.ALERTS.STATES.GREEN);

    // Step 4: 2:30 AM - Final state clean
    expect(sim.finalState).toBe(CONFIG.ALERTS.STATES.GREEN);
    expect(sim.finalEmergencyDispatched).toBe(false);
  });

  it('4. Scenario 3 (Dual Layer Orange): should compute 12 min lead time matching 2:14 AM -> 2:26 AM markers', () => {
    const sc = SCENARIOS.find(s => s.id === 'sputum_co2_orange');
    expect(sc).toBeDefined();

    const sim = simulateScenario(sc);
    expect(sim.amberTime).toBe('2:14 AM');
    expect(sim.co2AlertTime).toBe('2:26 AM');
    expect(sim.leadTimeMinutes).toBe(12);
    expect(sim.computedLeadTimeMinutes).toBe(12);
    expect(sim.leadTimeDisplay).toBe('In our simulated scenario, the first alert comes 12 minutes before a CO2-only device would alert.');

    // Beat 1: Layer 0 Amber
    expect(sim.beats[1].state).toBe(CONFIG.ALERTS.STATES.AMBER);

    // Beat 2: 2:26 AM -> CO2 >= 15% elevated + Sputum sustained -> ORANGE
    expect(sim.beats[2].state).toBe(CONFIG.ALERTS.STATES.ORANGE);
    expect(sim.beats[2].status).toBe('DUAL ALERT (ORANGE)');
    expect(sim.beats[2].notifTitle).toBe('URGENT: Sputum Blockage + Rising CO₂');

    // Beat 3: 2:35 AM -> Chest physiotherapy recovers airway
    expect(sim.beats[3].state).toBe(CONFIG.ALERTS.STATES.GREEN);
    expect(sim.finalState).toBe(CONFIG.ALERTS.STATES.GREEN);
  });

  it('5. Scenario 4 (Critical Red): should compute 12 min lead time matching 2:14 AM -> 2:26 AM markers and trigger 108 dispatch', () => {
    const sc = SCENARIOS.find(s => s.id === 'critical_red');
    expect(sc).toBeDefined();

    const sim = simulateScenario(sc);
    expect(sim.amberTime).toBe('2:14 AM');
    expect(sim.co2AlertTime).toBe('2:26 AM');
    expect(sim.leadTimeMinutes).toBe(12);
    expect(sim.computedLeadTimeMinutes).toBe(12);

    // Beat 0: Layer 0 Amber
    expect(sim.beats[0].state).toBe(CONFIG.ALERTS.STATES.AMBER);

    // Beat 2: 2:47 AM -> CO2 reaches 60.8 mmHg (> 30% above 42 mmHg) -> RED
    expect(sim.beats[2].state).toBe(CONFIG.ALERTS.STATES.RED);
    expect(sim.beats[2].soundLevelDb).toBe(CONFIG.ALERTS.SOUND_LEVELS.CRITICAL_SIREN_DB);
    expect(sim.beats[2].isEmergencyDispatched).toBe(false);

    // Beat 3: 2:52 AM -> 5 minutes in unacknowledged RED -> Emergency 108 Dispatched!
    expect(sim.beats[3].state).toBe(CONFIG.ALERTS.STATES.RED);
    expect(sim.beats[3].isEmergencyDispatched).toBe(true);
    expect(sim.beats[3].status).toBe('108 DISPATCHED');
    expect(sim.beats[3].notifTitle).toBe('108 EMERGENCY SERVICES DISPATCHED');

    expect(sim.finalState).toBe(CONFIG.ALERTS.STATES.RED);
    expect(sim.finalEmergencyDispatched).toBe(true);
  });

  it('6. renders exact scenario-aware Key Insight strings from simulator output', () => {
    const stableSim = simulateScenario(SCENARIOS.find(s => s.id === 'stable'));
    expect(stableSim.insightText).toBe('Stable night in this simulated scenario: no alerts.');

    const clearedSim = simulateScenario(SCENARIOS.find(s => s.id === 'sputum_cleared'));
    expect(clearedSim.insightText).toBe(
      `In this simulated scenario, the airway was cleared after the AMBER alert at ${clearedSim.amberTime}, so CO2 never rose and a CO2-only device would never have alerted.`
    );

    const orangeSim = simulateScenario(SCENARIOS.find(s => s.id === 'sputum_co2_orange'));
    expect(orangeSim.insightText).toBe(
      `In this simulated scenario, the first alert (Layer 0 AMBER at ${orangeSim.amberTime}) comes ${orangeSim.computedLeadTimeMinutes} minutes before a CO2-only device would alert (${orangeSim.co2AlertTime}).`
    );

    const redSim = simulateScenario(SCENARIOS.find(s => s.id === 'critical_red'));
    expect(redSim.insightText).toBe(
      `In this simulated scenario, the first alert (Layer 0 AMBER at ${redSim.amberTime}) comes ${redSim.computedLeadTimeMinutes} minutes before a CO2-only device would alert (${redSim.co2AlertTime}).`
    );
  });
});
