/**
 * PulmoWarn Simulation Engine
 * 
 * Single source of truth that executes clinical scenario input data
 * through the tested core modules (Co2Tracker, AcousticAnalyzer, AlertArbiter, CONFIG)
 * and produces deterministic UI presentation states.
 */

import { CONFIG } from './config.js';
import { AcousticAnalyzer } from './acoustic.js';
import { Co2Tracker } from './co2.js';
import { AlertArbiter } from './alertArbiter.js';

function parseClockMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let hh = Number(m[1]) % 12;
  const mm = Number(m[2]);
  if (m[3].toUpperCase() === 'PM') hh += 12;
  return hh * 60 + mm;
}

export const NO_CO2_LEAD_TIME_TEXT = 'n/a: CO₂ never rose in this scenario';

export function simulateScenario(scenario, options = {}) {
  const acoustic = new AcousticAnalyzer({ demoMode: true });
  const co2 = new Co2Tracker({ initialBaseline: 42.0, demoMode: true });
  const arbiter = new AlertArbiter();

  const beats = [];

  for (let i = 0; i < scenario.beats.length; i++) {
    const rawBeat = scenario.beats[i];
    const duration = rawBeat.deltaTimeMinutes ?? 0;
    const targetCo2 = rawBeat.co2;
    const ratio = rawBeat.rhonchiRatio ?? rawBeat.sputumIndex ?? 0;

    // 1. Acoustic processing
    let acousticRes;
    if (ratio >= CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD) {
      const frames = duration >= 3 ? 3 : 1;
      for (let f = 0; f < frames; f++) {
        acousticRes = acoustic.processFrame({
          ratio,
          motionLevel: rawBeat.motionLevel ?? 0,
          speechDetected: rawBeat.speechDetected ?? false
        });
      }
    } else {
      for (let f = 0; f < 10; f++) {
        acousticRes = acoustic.processFrame({
          ratio,
          motionLevel: rawBeat.motionLevel ?? 0,
          speechDetected: rawBeat.speechDetected ?? false
        });
      }
    }

    // 2. Transcutaneous CO2 processing
    let co2Res;
    const co2Elevated = targetCo2 >= (42.0 * (1 + CONFIG.CO2.LAYER_1_THRESHOLD_PCT / 100));
    const co2Samples = (co2Elevated && duration >= 10) ? 30 : 10;
    for (let s = 0; s < co2Samples; s++) {
      co2Res = co2.addSample(targetCo2, 0.5);
    }

    // 3. Multi-tier alert arbitration
    // If the arbiter was already in RED state prior to this beat and remains in RED without ACK,
    // evaluate the time spent in RED for unacknowledged 108 emergency dispatch escalation.
    let arbiterRes;
    if (arbiter.state === CONFIG.ALERTS.STATES.RED && duration > 0) {
      const dispatchSteps = Math.max(1, Math.round(duration / 0.5));
      for (let d = 0; d < dispatchSteps; d++) {
        arbiterRes = arbiter.evaluate({
          isRhonchiSustained: acousticRes.isSustainedAlert,
          isLayer1Triggered: co2Res.isLayer1Triggered,
          isLayer1TimedOut: co2Res.isLayer1TimedOut,
          isLayer2Critical: co2Res.isLayer2Critical,
          deltaTimeMinutes: 0.5,
          userAckPressed: rawBeat.userAckPressed ?? false
        });
      }
    } else {
      arbiterRes = arbiter.evaluate({
        isRhonchiSustained: acousticRes.isSustainedAlert,
        isLayer1Triggered: co2Res.isLayer1Triggered,
        isLayer1TimedOut: co2Res.isLayer1TimedOut,
        isLayer2Critical: co2Res.isLayer2Critical,
        deltaTimeMinutes: 0,
        userAckPressed: rawBeat.userAckPressed ?? false
      });
    }

    // 4. Derive presentation state based solely on arbiter output
    const state = arbiterRes.state;
    let statusColor = '#22C55E';
    let statusText = 'NORMAL';
    let stateBadge = '🟢 NORMAL';
    let oledState = 'normal';

    switch (state) {
      case CONFIG.ALERTS.STATES.RED:
        statusColor = '#EF4444';
        statusText = arbiterRes.isEmergencyDispatched ? '108 DISPATCHED' : '!! CRITICAL RED !!';
        stateBadge = arbiterRes.isEmergencyDispatched ? '🚨 108 DISPATCHED' : '🔴 LAYER 2 (CRITICAL RED)';
        oledState = 'red';
        break;
      case CONFIG.ALERTS.STATES.ORANGE:
        statusColor = '#F97316';
        statusText = 'DUAL ALERT (ORANGE)';
        stateBadge = '🟧 LAYER 1+0 (ORANGE)';
        oledState = 'amber';
        break;
      case CONFIG.ALERTS.STATES.YELLOW:
        statusColor = '#EAB308';
        statusText = 'CO₂ RISING';
        stateBadge = '🟡 LAYER 1 (YELLOW)';
        oledState = 'yellow';
        break;
      case CONFIG.ALERTS.STATES.AMBER:
        statusColor = '#F59E0B';
        statusText = 'SPUTUM ALERT';
        stateBadge = '🟠 LAYER 0 (AMBER)';
        oledState = 'amber';
        break;
      case CONFIG.ALERTS.STATES.GREEN:
      default:
        if ((rawBeat.rhonchiRatio ?? rawBeat.sputumIndex ?? 0) >= CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD) {
          statusColor = '#F59E0B';
          statusText = 'ACOUSTIC DETECTING';
          stateBadge = '🟠 DETECTING';
          oledState = 'detecting';
        } else if (rawBeat.title && rawBeat.title.toLowerCase().includes('clear')) {
          statusColor = '#00C896';
          statusText = 'CLEARING';
          stateBadge = '🟢 CLEARING';
          oledState = 'normal';
        } else {
          statusColor = '#22C55E';
          statusText = 'NORMAL';
          stateBadge = '🟢 NORMAL';
          oledState = 'normal';
        }
        break;
    }

    // Notifications generated from arbiter's clinical output
    let notifTitle = null;
    let notifBody = null;
    let notifColor = null;

    if (state !== CONFIG.ALERTS.STATES.GREEN) {
      notifColor = statusColor;
      notifBody = arbiterRes.oledPrompt.en;
      if (state === CONFIG.ALERTS.STATES.RED) {
        notifTitle = arbiterRes.isEmergencyDispatched ? '108 EMERGENCY SERVICES DISPATCHED' : 'CRITICAL EMERGENCY ALERT';
      } else if (state === CONFIG.ALERTS.STATES.ORANGE) {
        notifTitle = 'URGENT: Sputum Blockage + Rising CO₂';
      } else if (state === CONFIG.ALERTS.STATES.YELLOW) {
        notifTitle = 'Airways congested + CO₂ rising.';
      } else if (state === CONFIG.ALERTS.STATES.AMBER) {
        notifTitle = 'Airways sound congested.';
      }
    }

    beats.push({
      ...rawBeat,
      state,
      status: statusText,
      statusColor,
      stateBadge,
      oledState,
      soundLevelDb: arbiterRes.soundLevelDb,
      hapticActive: arbiterRes.hapticActive,
      isEmergencyDispatched: arbiterRes.isEmergencyDispatched,
      oledPrompt: arbiterRes.oledPrompt,
      notifTitle,
      notifBody,
      notifColor,
      graphPts: rawBeat.co2Points ?? [rawBeat.co2],
      co2Res,
      acousticRes,
      arbiterRes
    });
  }

  const finalBeat = beats[beats.length - 1];
  const amberBeat = beats.find(
    b => b.state === CONFIG.ALERTS.STATES.AMBER || b.state === CONFIG.ALERTS.STATES.ORANGE
  );
  const co2OnlyBeat = beats.find(
    b => b.co2Res?.isLayer1Triggered || b.co2Res?.isLayer2Critical
  );

  // Lead time is computed purely from beat timestamps:
  // minutes from the first AMBER/ORANGE beat to the first beat where a CO2-only device would alert.
  // If either beat does not exist, return null.
  let computedLeadTimeMinutes = null;
  if (amberBeat && co2OnlyBeat) {
    const amberMin = parseClockMinutes(amberBeat.time);
    const co2Min = parseClockMinutes(co2OnlyBeat.time);
    if (amberMin !== null && co2Min !== null) {
      computedLeadTimeMinutes = Math.max(0, co2Min - amberMin);
    }
  }

  const hasLeadTime = computedLeadTimeMinutes !== null;
  const leadTimeDisplay = hasLeadTime
    ? `In our simulated scenario, the first alert comes ${computedLeadTimeMinutes} minutes before a CO2-only device would alert.`
    : NO_CO2_LEAD_TIME_TEXT;

  let insightText;
  if (hasLeadTime) {
    insightText = `In this simulated scenario, the first alert (Layer 0 AMBER at ${amberBeat.time}) comes ${computedLeadTimeMinutes} minutes before a CO2-only device would alert (${co2OnlyBeat.time}).`;
  } else if (amberBeat) {
    insightText = `In this simulated scenario, the airway was cleared after the AMBER alert at ${amberBeat.time}, so CO2 never rose and a CO2-only device would never have alerted.`;
  } else {
    insightText = 'Stable night in this simulated scenario: no alerts.';
  }

  return {
    id: scenario.id,
    title: scenario.title,
    subtitle: scenario.subtitle,
    leadTimeMinutes: computedLeadTimeMinutes,
    computedLeadTimeMinutes,
    leadTimeDisplay,
    insightText,
    amberTime: amberBeat ? amberBeat.time : null,
    co2AlertTime: co2OnlyBeat ? co2OnlyBeat.time : null,
    hasLeadTime,
    beats,
    finalState: finalBeat.state,
    finalEmergencyDispatched: finalBeat.isEmergencyDispatched
  };
}
