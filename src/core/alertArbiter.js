/**
 * PulmoWarn Alert Arbiter State Engine
 * 
 * Deterministic multi-tier arbitration state machine combining acoustic
 * sputum indicators and transcutaneous CO2 kinetics.
 * 
 * Framework-free pure JavaScript ES module.
 */

import { CONFIG } from './config.js';

export class AlertArbiter {
  constructor() {
    this.state = CONFIG.ALERTS.STATES.GREEN;
    this.isAcknowledged = false;
    this.minutesInRedState = 0;
    this.emergencyDispatchTriggered = false;
    this.lastTransitionReason = 'System initialized';
  }

  /**
   * Evaluates the current clinical state given acoustic and CO2 inputs.
   * 
   * @param {Object} inputs
   * @param {boolean} inputs.isRhonchiSustained - Sputum detected >= 3 min
   * @param {boolean} inputs.isLayer1Triggered - CO2 >= 15% sustained >= 10 min
   * @param {boolean} inputs.isLayer1TimedOut - CO2 >= 15% unresolved > 20 min
   * @param {boolean} inputs.isLayer2Critical - CO2 > 30% above baseline
   * @param {number} [inputs.deltaTimeMinutes=0.5] - Time step in minutes
   * @param {boolean} [inputs.userAckPressed=false] - Acknowledge button pressed during this frame
   * @returns {{
   *   state: string,
   *   soundLevelDb: number,
   *   hapticActive: boolean,
   *   oledPrompt: { en: string, hi: string },
   *   isEmergencyDispatched: boolean,
   *   isAcknowledged: boolean,
   *   reason: string
   * }}
   */
  evaluate({
    isRhonchiSustained = false,
    isLayer1Triggered = false,
    isLayer1TimedOut = false,
    isLayer2Critical = false,
    deltaTimeMinutes = 0.5,
    userAckPressed = false
  } = {}) {
    if (userAckPressed) {
      this.isAcknowledged = true;
    }

    const previousState = this.state;
    let nextState = CONFIG.ALERTS.STATES.GREEN;
    let reason = 'Vitals within normal limits';

    // 1. Evaluate Red (Critical Priority)
    if (isLayer2Critical || isLayer1TimedOut) {
      nextState = CONFIG.ALERTS.STATES.RED;
      reason = isLayer2Critical
        ? 'Critical hypercapnia: CO2 > 30% above baseline'
        : 'Layer 1 alert unresolved for > 20 minutes';
    } 
    // 2. Evaluate Orange (Dual Layer Active)
    else if (isLayer1Triggered && isRhonchiSustained) {
      nextState = CONFIG.ALERTS.STATES.ORANGE;
      reason = 'Airway sputum obstruction active AND CO2 rising (>= 15%)';
    } 
    // 3. Evaluate Yellow (Layer 1 CO2 Warning)
    else if (isLayer1Triggered) {
      nextState = CONFIG.ALERTS.STATES.YELLOW;
      reason = 'CO2 >= 15% above personal baseline for >= 10 minutes';
    } 
    // 4. Evaluate Amber (Layer 0 Sputum Warning)
    else if (isRhonchiSustained) {
      nextState = CONFIG.ALERTS.STATES.AMBER;
      reason = 'Acoustic rhonchi sustained >= 3 minutes (sputum pooling)';
    }

    // State transition tracking
    if (nextState !== previousState) {
      this.state = nextState;
      this.lastTransitionReason = reason;
      // Reset acknowledgment when transitioning to Red
      if (nextState === CONFIG.ALERTS.STATES.RED && previousState !== CONFIG.ALERTS.STATES.RED) {
        this.isAcknowledged = false;
        this.minutesInRedState = 0;
        this.emergencyDispatchTriggered = false;
      }
    }

    // Handle Red State 5-minute Emergency Escalation Timer
    if (this.state === CONFIG.ALERTS.STATES.RED) {
      if (!this.isAcknowledged) {
        this.minutesInRedState += deltaTimeMinutes;
        if (this.minutesInRedState >= CONFIG.ALERTS.ESCALATION_TIMEOUT_MINUTES) {
          this.emergencyDispatchTriggered = true;
        }
      }
    } else {
      this.minutesInRedState = 0;
      this.emergencyDispatchTriggered = false;
    }

    // Determine Physical Outputs & Vernacular Prompts
    const outputs = AlertArbiter.getOutputsForState(this.state, this.isAcknowledged);

    return {
      state: this.state,
      soundLevelDb: outputs.soundLevelDb,
      hapticActive: outputs.hapticActive,
      oledPrompt: outputs.oledPrompt,
      isEmergencyDispatched: this.emergencyDispatchTriggered,
      isAcknowledged: this.isAcknowledged,
      reason: this.lastTransitionReason
    };
  }

  /**
   * Maps an arbiter state to physical hardware actuation and bilingual display prompts.
   * 
   * @param {string} state
   * @param {boolean} isAcknowledged
   * @returns {{ soundLevelDb: number, hapticActive: boolean, oledPrompt: { en: string, hi: string } }}
   */
  static getOutputsForState(state, isAcknowledged = false) {
    switch (state) {
      case CONFIG.ALERTS.STATES.AMBER:
        return {
          soundLevelDb: CONFIG.ALERTS.SOUND_LEVELS.HAPTIC_ONLY,
          hapticActive: true,
          oledPrompt: {
            en: 'Airways congested. Sit upright, take slow deep breath & huff cough.',
            hi: 'श्वसन नली में कफ जमा हो रहा है। सीधे बैठें, धीमी गहरी सांस लें और हफ कफिंग करें।'
          }
        };

      case CONFIG.ALERTS.STATES.YELLOW:
        return {
          soundLevelDb: isAcknowledged ? 0 : CONFIG.ALERTS.SOUND_LEVELS.CHIME_CARE_DB,
          hapticActive: true,
          oledPrompt: {
            en: 'CO2 rising. Airway clearance needed. Caregiver notified.',
            hi: 'CO2 स्तर बढ़ रहा है। कफ साफ करने की जरूरत है। देखभालकर्ता को सूचित किया गया।'
          }
        };

      case CONFIG.ALERTS.STATES.ORANGE:
        return {
          soundLevelDb: isAcknowledged ? 0 : CONFIG.ALERTS.SOUND_LEVELS.CHIME_CARE_DB,
          hapticActive: true,
          oledPrompt: {
            en: 'Dual Alert: Airway blockage + rising CO2. Urgent intervention required.',
            hi: 'दोहरी चेतावनी: कफ रुकावट और बढ़ता हुआ CO2। तुरंत ध्यान देने की आवश्यकता है।'
          }
        };

      case CONFIG.ALERTS.STATES.RED:
        return {
          soundLevelDb: isAcknowledged ? 65 : CONFIG.ALERTS.SOUND_LEVELS.CRITICAL_SIREN_DB,
          hapticActive: true,
          oledPrompt: {
            en: 'CRITICAL ALERT: Severe hypercapnia. Emergency services dispatched.',
            hi: 'गंभीर चेतावनी: CO2 का स्तर अत्यधिक बढ़ा हुआ है। आपातकालीन सहायता बुलाई जा रही है।'
          }
        };

      case CONFIG.ALERTS.STATES.GREEN:
      default:
        return {
          soundLevelDb: 0,
          hapticActive: false,
          oledPrompt: {
            en: 'System Normal. Airways clear, CO2 stable at baseline.',
            hi: 'सिस्टम सामान्य। श्वसन मार्ग साफ है, CO2 सामान्य स्तर पर है।'
          }
        };
    }
  }

  /**
   * Resets arbiter state to GREEN.
   */
  reset() {
    this.state = CONFIG.ALERTS.STATES.GREEN;
    this.isAcknowledged = false;
    this.minutesInRedState = 0;
    this.emergencyDispatchTriggered = false;
    this.lastTransitionReason = 'System reset';
  }
}
