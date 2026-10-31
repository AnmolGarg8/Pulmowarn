/**
 * PulmoWarn Clinical Scenario Definitions & Comparison Models
 * Single source of truth for the interactive simulation dashboard.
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
        status: 'NORMAL',
        stateColor: '#22C55E',
        stateBadge: '🟢 NORMAL',
        co2: 42.0,
        sputumIndex: 0.12,
        spO2: 97,
        co2OnlyState: 'NORMAL',
        pulseOxState: 'NORMAL',
        desc: 'Patient Rajan is asleep. PulmoWarn completes 30-minute nocturnal baseline calibration. Airways clear.',
        co2Points: [42, 42, 41, 42, 42],
        notification: null
      },
      {
        time: '2:30 AM',
        title: 'Deep REM Sleep — Stable ventilation',
        status: 'NORMAL',
        stateColor: '#22C55E',
        stateBadge: '🟢 NORMAL',
        co2: 42.2,
        sputumIndex: 0.14,
        spO2: 97,
        co2OnlyState: 'NORMAL',
        pulseOxState: 'NORMAL',
        desc: 'Normal minor physiological nocturnal variation. Acoustic energy ratio remains low at 0.14.',
        co2Points: [42, 42, 41, 42, 42, 42.1, 42.2],
        notification: null
      },
      {
        time: '3:00 AM',
        title: 'Normal morning transition',
        status: 'NORMAL',
        stateColor: '#22C55E',
        stateBadge: '🟢 NORMAL',
        co2: 41.9,
        sputumIndex: 0.13,
        spO2: 98,
        co2OnlyState: 'NORMAL',
        pulseOxState: 'NORMAL',
        desc: 'Patient wakes comfortably. Zero alarms triggered during the night.',
        co2Points: [42, 42, 41, 42, 42, 42.1, 42.2, 42.0, 41.9],
        notification: null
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
        status: 'NORMAL',
        stateColor: '#22C55E',
        stateBadge: '🟢 NORMAL',
        co2: 42.0,
        sputumIndex: 0.14,
        spO2: 97,
        co2OnlyState: 'NORMAL (Silent)',
        pulseOxState: 'NORMAL 97%',
        desc: 'Baseline normal. PulmoWarn monitors quietly on upper chest.',
        co2Points: [42, 42, 41, 42, 42],
        notification: null
      },
      {
        time: '2:11 AM',
        title: 'Mucus accumulates — Rhonchi begins',
        status: 'ACOUSTIC DETECTING',
        stateColor: '#F59E0B',
        stateBadge: '🟠 DETECTING',
        co2: 42.3,
        sputumIndex: 0.44,
        spO2: 97,
        co2OnlyState: 'NORMAL (Blind to mucus)',
        pulseOxState: 'NORMAL 97% (Blind)',
        desc: 'Turbulent airflow sound in 100–300 Hz range. Mucus pooling in bronchi. 3-minute persistence timer active.',
        co2Points: [42, 42, 41, 42, 42, 42.3],
        notification: null
      },
      {
        time: '2:14 AM',
        title: 'Layer 0 Fires (Lead Time Window Begins)',
        status: 'SPUTUM ALERT',
        stateColor: '#F59E0B',
        stateBadge: '🟠 LAYER 0 (AMBER)',
        co2: 42.5,
        sputumIndex: 0.58,
        spO2: 97,
        co2OnlyState: 'NORMAL (Silent — 44m lag)',
        pulseOxState: 'NORMAL 97% (Deceptive)',
        desc: '3 continuous minutes of rhonchi. Gentle haptic pulse wakes patient with OLED prompt to sit upright and huff cough.',
        co2Points: [42, 42, 41, 42, 42, 42.3, 42.5],
        notification: {
          title: 'Airways sound congested.',
          body: 'Try airway clearance now — sit upright, slow deep breath, huff coughing.',
          color: '#F59E0B'
        }
      },
      {
        time: '2:18 AM',
        title: 'Patient performs airway clearance',
        status: 'CLEARING',
        stateColor: '#00C896',
        stateBadge: '🟢 CLEARING',
        co2: 42.2,
        sputumIndex: 0.22,
        spO2: 98,
        co2OnlyState: 'NORMAL',
        pulseOxState: 'NORMAL',
        desc: 'Rajan performs active cycle of breathing. Sputum expectorated. Rhonchi energy drops below threshold.',
        co2Points: [42, 42, 41, 42, 42, 42.3, 42.5, 42.2],
        notification: null
      },
      {
        time: '2:30 AM',
        title: 'Airway clear — Crisis averted at ₹0 cost',
        status: 'NORMAL',
        stateColor: '#22C55E',
        stateBadge: '🟢 NORMAL',
        co2: 42.0,
        sputumIndex: 0.12,
        spO2: 98,
        co2OnlyState: 'NORMAL',
        pulseOxState: 'NORMAL',
        desc: 'CO₂ never exceeded normal limits. Crisis prevented at home before hypercapnic decompensation began.',
        co2Points: [42, 42, 41, 42, 42, 42.3, 42.5, 42.2, 42.0],
        notification: {
          title: 'Airways clear.',
          body: 'Acoustic breathing normal. Resuming continuous baseline monitoring.',
          color: '#22C55E'
        }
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
        status: 'NORMAL',
        stateColor: '#22C55E',
        stateBadge: '🟢 NORMAL',
        co2: 42.0,
        sputumIndex: 0.12,
        spO2: 97,
        co2OnlyState: 'NORMAL',
        pulseOxState: 'NORMAL',
        desc: 'Rajan is asleep. CO₂ baseline stable at 42 mmHg.',
        co2Points: [42, 42, 41, 42, 42],
        notification: null
      },
      {
        time: '2:14 AM',
        title: 'Layer 0 fires — Patient unaroused',
        status: 'SPUTUM ALERT',
        stateColor: '#F59E0B',
        stateBadge: '🟠 LAYER 0 (AMBER)',
        co2: 43.5,
        sputumIndex: 0.58,
        spO2: 96,
        co2OnlyState: 'NORMAL (Delayed)',
        pulseOxState: 'NORMAL 96%',
        desc: 'Layer 0 haptic alert fires, but patient is in deep sleep and does not wake to clear sputum.',
        co2Points: [42, 42, 41, 42, 42, 43.5],
        notification: {
          title: 'Airways sound congested.',
          body: 'Try airway clearance now — sit upright, slow deep breath, huff coughing.',
          color: '#F59E0B'
        }
      },
      {
        time: '2:26 AM',
        title: 'CO₂ crosses 15% — Dual Layer Orange Fires',
        status: 'DUAL ALERT (ORANGE)',
        stateColor: '#F97316',
        stateBadge: '🟧 LAYER 1+0 (ORANGE)',
        co2: 50.2,
        sputumIndex: 0.72,
        spO2: 95,
        co2OnlyState: 'YELLOW (Late alarm)',
        pulseOxState: 'NORMAL 95% (Deceptive)',
        desc: 'Secretions impede alveolar ventilation. CO₂ rises 19% above baseline. Caregiver mobile alerted with chime.',
        co2Points: [42, 42, 41, 42, 42, 43.5, 46.0, 48.5, 50.2],
        notification: {
          title: 'URGENT: Sputum Blockage + Rising CO₂',
          body: 'Caregiver intervention required. Patient not clearing mucus. Assist immediately.',
          color: '#F97316'
        }
      },
      {
        time: '2:35 AM',
        title: 'Caregiver assists with chest physiotherapy',
        status: 'RECOVERING',
        stateColor: '#22C55E',
        stateBadge: '🟢 RECOVERING',
        co2: 45.0,
        sputumIndex: 0.28,
        spO2: 97,
        co2OnlyState: 'RECOVERING',
        pulseOxState: 'NORMAL',
        desc: 'Daughter Priya enters room, assists Rajan into high-Fowler position and performs postural clapping. Airways clear.',
        co2Points: [42, 42, 41, 42, 42, 43.5, 46.0, 48.5, 50.2, 47.8, 45.0],
        notification: {
          title: 'Patient recovering.',
          body: 'CO₂ dropping back toward baseline. Continue monitoring.',
          color: '#22C55E'
        }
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
        status: 'SPUTUM ALERT',
        stateColor: '#F59E0B',
        stateBadge: '🟠 LAYER 0 (AMBER)',
        co2: 43.8,
        sputumIndex: 0.60,
        spO2: 96,
        co2OnlyState: 'NORMAL',
        pulseOxState: 'NORMAL 96%',
        desc: 'Earliest acoustic detection. Sputum blockage ignored.',
        co2Points: [42, 42, 42, 43.8],
        notification: null
      },
      {
        time: '2:26 AM',
        title: 'Layer 1 Escalates — Phone on Do-Not-Disturb',
        status: 'CO₂ RISING',
        stateColor: '#EAB308',
        stateBadge: '🟡 LAYER 1 (YELLOW)',
        co2: 50.5,
        sputumIndex: 0.74,
        spO2: 94,
        co2OnlyState: 'YELLOW',
        pulseOxState: 'NORMAL 94%',
        desc: 'CO₂ reaches 50 mmHg. Push notification sent, but caregiver phone is silenced.',
        co2Points: [42, 42, 42, 43.8, 47.0, 50.5],
        notification: null
      },
      {
        time: '2:47 AM',
        title: 'Layer 2 RED: Critical Siren (CO₂ > 30%)',
        status: '!! CRITICAL RED !!',
        stateColor: '#EF4444',
        stateBadge: '🔴 LAYER 2 (CRITICAL RED)',
        co2: 60.8,
        sputumIndex: 0.88,
        spO2: 89,
        co2OnlyState: 'CRITICAL RED (44m Late)',
        pulseOxState: 'DESATURATING 89%',
        desc: 'CO₂ reaches 60.8 mmHg (>44% above baseline). Continuous 85 dB siren sound. 5-minute countdown to emergency dispatch starts.',
        co2Points: [42, 42, 42, 43.8, 47.0, 50.5, 54.0, 58.0, 60.8],
        notification: {
          title: 'CRITICAL EMERGENCY ALERT',
          body: 'Severe CO₂ narcosis risk. Continuous buzzer active. Caregiver enter room immediately.',
          color: '#EF4444'
        }
      },
      {
        time: '2:52 AM',
        title: '5-Minute Escalation — Emergency 108 Dispatched',
        status: 'EMERGENCY DISPATCHED',
        stateColor: '#EF4444',
        stateBadge: '🚨 108 DISPATCHED',
        co2: 63.5,
        sputumIndex: 0.90,
        spO2: 87,
        co2OnlyState: 'CRITICAL',
        pulseOxState: 'CRITICAL',
        desc: 'No ACK button pressed within 5 minutes. PulmoWarn triggers cellular automated voice/SMS and GPS dispatch to Emergency 108.',
        co2Points: [42, 42, 42, 43.8, 47.0, 50.5, 54.0, 58.0, 60.8, 63.5],
        notification: {
          title: '108 EMERGENCY SERVICES DISPATCHED',
          body: 'Unacknowledged respiratory failure. Ambulance summoned to registered home coordinates.',
          color: '#EF4444'
        }
      }
    ]
  }
];
