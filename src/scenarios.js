/**
 * PulmoWarn Clinical Scenario Input Data
 * 
 * INPUT DATA ONLY: per-minute rhonchi ratio and CO2 values.
 * All thresholds, alert states (GREEN/AMBER/YELLOW/ORANGE/RED), notifications,
 * and escalation timers are computed strictly through src/core/ (Co2Tracker,
 * AcousticAnalyzer, AlertArbiter, CONFIG) to maintain a single source of truth.
 */

export const SCENARIOS = [
  {
    id: 'stable',
    nameKey: 'scenario1Name',
    descKey: 'scenario1Desc',
    title: 'Baseline Night — Physiological Sleep',
    subtitle: 'CO₂ baseline calibrated at 42 mmHg. Tracheal airflow clean.',
    leadTimeMinutes: 0,
    hasLeadTime: false,
    beats: [
      {
        time: '2:00 AM',
        title: 'Sleep onset — Baseline established',
        desc: 'Patient Rajan is asleep. PulmoWarn completes nocturnal baseline calibration at 42 mmHg. Airways clear.',
        co2: 42.0,
        rhonchiRatio: 0.12,
        sputumIndex: 0.12,
        deltaTimeMinutes: 0,
        spO2: 97,
        co2Points: [42, 42, 41, 42, 42]
      },
      {
        time: '2:30 AM',
        title: 'Deep REM Sleep — Stable ventilation',
        desc: 'Normal minor physiological nocturnal variation. Acoustic energy ratio remains low at 0.14.',
        co2: 42.2,
        rhonchiRatio: 0.14,
        sputumIndex: 0.14,
        deltaTimeMinutes: 30,
        spO2: 97,
        co2Points: [42, 42, 41, 42, 42, 42.1, 42.2]
      },
      {
        time: '3:00 AM',
        title: 'Normal morning transition',
        desc: 'Patient wakes comfortably. Zero alarms triggered during the night.',
        co2: 41.9,
        rhonchiRatio: 0.13,
        sputumIndex: 0.13,
        deltaTimeMinutes: 30,
        spO2: 98,
        co2Points: [42, 42, 41, 42, 42, 42.1, 42.2, 42.0, 41.9]
      }
    ]
  },
  {
    id: 'sputum_cleared',
    nameKey: 'scenario2Name',
    descKey: 'scenario2Desc',
    title: 'Sputum Pooling — Layer 0 Early Clearance',
    subtitle: '44 Minutes of Alert Lead Time gained before CO₂-only device would alarm.',
    leadTimeMinutes: 44,
    hasLeadTime: true,
    beats: [
      {
        time: '2:00 AM',
        title: 'Baseline sleep',
        desc: 'Baseline normal. PulmoWarn monitors quietly on upper chest.',
        co2: 42.0,
        rhonchiRatio: 0.14,
        sputumIndex: 0.14,
        deltaTimeMinutes: 0,
        spO2: 97,
        co2Points: [42, 42, 41, 42, 42]
      },
      {
        time: '2:11 AM',
        title: 'Mucus accumulates — Rhonchi begins',
        desc: 'Turbulent airflow sound in 100–300 Hz range. Mucus pooling in bronchi. 3-minute persistence timer active.',
        co2: 42.3,
        rhonchiRatio: 0.44,
        sputumIndex: 0.44,
        deltaTimeMinutes: 0.5,
        spO2: 97,
        co2Points: [42, 42, 41, 42, 42, 42.3]
      },
      {
        time: '2:14 AM',
        title: 'Layer 0 Fires (Lead Time Window Begins)',
        desc: '3 continuous minutes of rhonchi. Gentle haptic pulse wakes patient with OLED prompt to sit upright and huff cough.',
        co2: 42.5,
        rhonchiRatio: 0.58,
        sputumIndex: 0.58,
        deltaTimeMinutes: 3,
        spO2: 97,
        co2Points: [42, 42, 41, 42, 42, 42.3, 42.5]
      },
      {
        time: '2:18 AM',
        title: 'Patient performs airway clearance',
        desc: 'Rajan performs active cycle of breathing. Sputum expectorated. Rhonchi energy drops below threshold.',
        co2: 42.2,
        rhonchiRatio: 0.22,
        sputumIndex: 0.22,
        deltaTimeMinutes: 4,
        spO2: 98,
        co2Points: [42, 42, 41, 42, 42, 42.3, 42.5, 42.2]
      },
      {
        time: '2:30 AM',
        title: 'Airway clear — Crisis averted at ₹0 cost',
        desc: 'CO₂ never exceeded normal limits. Crisis prevented at home before hypercapnic decompensation began.',
        co2: 42.0,
        rhonchiRatio: 0.12,
        sputumIndex: 0.12,
        deltaTimeMinutes: 12,
        spO2: 98,
        co2Points: [42, 42, 41, 42, 42, 42.3, 42.5, 42.2, 42.0]
      }
    ]
  },
  {
    id: 'sputum_co2_orange',
    nameKey: 'scenario3Name',
    descKey: 'scenario3Desc',
    title: 'Sputum Blockage + Rising CO₂ (Dual Layer Orange)',
    subtitle: 'Patient sleeps through Layer 0; alveolar hypoventilation elevates blood CO₂.',
    leadTimeMinutes: 20,
    hasLeadTime: true,
    beats: [
      {
        time: '2:00 AM',
        title: 'Normal sleep baseline',
        desc: 'Rajan is asleep. CO₂ baseline stable at 42 mmHg.',
        co2: 42.0,
        rhonchiRatio: 0.12,
        sputumIndex: 0.12,
        deltaTimeMinutes: 0,
        spO2: 97,
        co2Points: [42, 42, 41, 42, 42]
      },
      {
        time: '2:14 AM',
        title: 'Layer 0 fires — Patient unaroused',
        desc: 'Layer 0 haptic alert fires, but patient is in deep sleep and does not wake to clear sputum.',
        co2: 43.5,
        rhonchiRatio: 0.58,
        sputumIndex: 0.58,
        deltaTimeMinutes: 3,
        spO2: 96,
        co2Points: [42, 42, 41, 42, 42, 43.5]
      },
      {
        time: '2:26 AM',
        title: 'CO₂ crosses 15% — Dual Layer Orange Fires',
        desc: 'Secretions impede alveolar ventilation. CO₂ rises 19% above baseline. Caregiver mobile alerted with chime.',
        co2: 50.2,
        rhonchiRatio: 0.72,
        sputumIndex: 0.72,
        deltaTimeMinutes: 12,
        spO2: 95,
        co2Points: [42, 42, 41, 42, 42, 43.5, 46.0, 48.5, 50.2]
      },
      {
        time: '2:35 AM',
        title: 'Caregiver assists with chest physiotherapy',
        desc: 'Daughter Priya enters room, assists Rajan into high-Fowler position and performs postural clapping. Airways clear.',
        co2: 45.0,
        rhonchiRatio: 0.28,
        sputumIndex: 0.28,
        deltaTimeMinutes: 9,
        spO2: 97,
        co2Points: [42, 42, 41, 42, 42, 43.5, 46.0, 48.5, 50.2, 47.8, 45.0]
      }
    ]
  },
  {
    id: 'critical_red',
    nameKey: 'scenario4Name',
    descKey: 'scenario4Desc',
    title: 'Severe Decompensation — Layer 2 Emergency Escalation',
    subtitle: 'Critical hypercapnia > 60 mmHg. Continuous siren and 5-minute unacknowledged emergency dispatch.',
    leadTimeMinutes: 44,
    hasLeadTime: true,
    beats: [
      {
        time: '2:14 AM',
        title: 'Layer 0 Missed (Earliest Window)',
        desc: 'Earliest acoustic detection. Sputum blockage ignored.',
        co2: 43.8,
        rhonchiRatio: 0.60,
        sputumIndex: 0.60,
        deltaTimeMinutes: 3,
        spO2: 96,
        co2Points: [42, 42, 42, 43.8]
      },
      {
        time: '2:26 AM',
        title: 'Layer 1 Escalates — Phone on Do-Not-Disturb',
        desc: 'CO₂ reaches 50 mmHg. Push notification sent, but caregiver phone is silenced.',
        co2: 50.5,
        rhonchiRatio: 0.74,
        sputumIndex: 0.74,
        deltaTimeMinutes: 12,
        spO2: 94,
        co2Points: [42, 42, 42, 43.8, 47.0, 50.5]
      },
      {
        time: '2:47 AM',
        title: 'Layer 2 RED: Critical Siren (CO₂ > 30%)',
        desc: 'CO₂ reaches 60.8 mmHg (>44% above baseline). Continuous 85 dB siren sound. 5-minute countdown to emergency dispatch starts.',
        co2: 60.8,
        rhonchiRatio: 0.88,
        sputumIndex: 0.88,
        deltaTimeMinutes: 21,
        spO2: 89,
        co2Points: [42, 42, 42, 43.8, 47.0, 50.5, 54.0, 58.0, 60.8]
      },
      {
        time: '2:52 AM',
        title: '5-Minute Escalation — Emergency 108 Dispatched',
        desc: 'No ACK button pressed within 5 minutes. PulmoWarn triggers cellular automated voice/SMS and GPS dispatch to Emergency 108.',
        co2: 63.5,
        rhonchiRatio: 0.90,
        sputumIndex: 0.90,
        deltaTimeMinutes: 5,
        userAckPressed: false,
        spO2: 87,
        co2Points: [42, 42, 42, 43.8, 47.0, 50.5, 54.0, 58.0, 60.8, 63.5]
      }
    ]
  }
];
