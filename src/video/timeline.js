import { CONFIG } from '../core/config.js';
import { SCENARIOS } from '../scenarios.js';
import { simulateScenario, NO_CO2_LEAD_TIME_TEXT } from '../core/simulator.js';

/**
 * Single source of truth for the PulmoWarn Concept Animation master timeline.
 * Reads all thresholds/durations from src/core/config.js and lead time from src/core/simulator.js.
 */

export function getSimulationFacts() {
  const leadScenario = SCENARIOS.find(s => s.id === 'sputum_cleared') || SCENARIOS[1];
  const criticalScenario = SCENARIOS.find(s => s.id === 'critical_red') || SCENARIOS[3];
  const leadSim = simulateScenario(leadScenario);
  const criticalSim = simulateScenario(criticalScenario);

  const sustainedMinutes = Math.round(
    (CONFIG.ACOUSTIC.MIN_CONSECUTIVE_FRAMES_SUSTAINED * CONFIG.ACOUSTIC.FRAME_DURATION_SEC) / 60
  );

  // Use criticalSim (which has both AMBER and CO2-only alert beats) for the parallel timeline comparison.
  const leadTimeMinutes = criticalSim.computedLeadTimeMinutes;
  const leadTimeText = leadTimeMinutes !== null
    ? `In our simulated scenario, the first alert comes ${leadTimeMinutes} minutes before a CO2-only device would alert.`
    : NO_CO2_LEAD_TIME_TEXT;

  return {
    leadTimeMinutes,
    leadTimeLabel: leadTimeMinutes !== null ? `${leadTimeMinutes} minutes` : 'n/a',
    leadTimeText,
    amberTime: criticalSim.amberTime,
    co2OnlyTime: criticalSim.co2AlertTime,
    leadScenarioSim: leadSim,
    criticalScenarioSim: criticalSim,
    sustainedMinutes,
    rhonchiLowHz: CONFIG.ACOUSTIC.RHONCHI_BAND_LOW_HZ,
    rhonchiHighHz: CONFIG.ACOUSTIC.RHONCHI_BAND_HIGH_HZ,
    ratioThreshold: CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD,
    layer1Pct: CONFIG.CO2.LAYER_1_THRESHOLD_PCT,
    layer2Pct: CONFIG.CO2.LAYER_2_THRESHOLD_PCT,
    layer1PersistenceMin: CONFIG.CO2.LAYER_1_PERSISTENCE_MINUTES,
    escalationMinutes: CONFIG.ALERTS.ESCALATION_TIMEOUT_MINUTES,
  };
}

export const MASTER_DURATION_SEC = 245; // 4:05

export const SCENES = [
  {
    id: 'hook',
    number: 1,
    title: 'Hook',
    start: 0,
    duration: 15,
    end: 15,
    captionEn: 'Rajan has COPD. Tonight his lungs are quietly getting worse, and nobody in the house can see it.',
    captionHi: 'राजन को सीओपीडी है। आज रात उनके फेफड़े चुपचाप बिगड़ रहे हैं, और घर में कोई इसे देख नहीं सकता।',
  },
  {
    id: 'problem',
    number: 2,
    title: 'Problem',
    start: 15,
    duration: 25,
    end: 40,
    captionEn: 'In India, 55.3 million people live with COPD. Patients do not collapse suddenly. They slide down a chain, and at home none of it is visible.',
    captionHi: 'भारत में 5.53 करोड़ लोग सीओपीडी के साथ जी रहे हैं। मरीज़ अचानक नहीं गिरते। वे एक श्रृंखला में नीचे फिसलते हैं, और घर पर कुछ भी दिखाई नहीं देता।',
  },
  {
    id: 'gap',
    number: 3,
    title: 'The Gap',
    start: 40,
    duration: 25,
    end: 65,
    captionEn: 'A pulse oximeter can look normal while CO2 rises. Hospital CO2 monitors are too costly for a bedroom. And no home device listens for the very first sign: sputum.',
    captionHi: 'CO2 बढ़ने पर भी पल्स ऑक्सीमीटर सामान्य दिख सकता है। अस्पताल के CO2 मॉनिटर घर के लिए बहुत महंगे हैं। और कोई घरेलू उपकरण पहले संकेत — कफ — को नहीं सुनता।',
  },
  {
    id: 'device',
    number: 4,
    title: 'The Device (3D)',
    start: 65,
    duration: 25,
    end: 90,
    captionEn: 'PulmoWarn is a small throat patch with two jobs: listen for the cause, and track the consequence.',
    captionHi: 'पल्मोवॉर्न गले पर लगने वाला एक छोटा पैच है जिसके दो काम हैं: कारण को सुनना, और परिणाम पर नज़र रखना।',
  },
  {
    id: 'layer0',
    number: 5,
    title: 'Layer 0 — Listening',
    start: 90,
    duration: 30,
    end: 120,
    captionEn: 'Mucus in the airways creates a low rattle between 100 and 300 hertz. If it stays for three minutes, PulmoWarn speaks up, before carbon dioxide has changed at all.',
    captionHi: 'श्वास नली में बलगम 100 से 300 हर्ट्ज़ के बीच एक धीमी घरघराहट पैदा करता है। यदि यह तीन मिनट तक रहे, तो CO2 बदलने से पहले ही पल्मोवॉर्न चेतावनी देता है।',
  },
  {
    id: 'firstAlert',
    number: 6,
    title: 'First Alert',
    start: 120,
    duration: 20,
    end: 140,
    captionEn: 'A gentle vibration. Rajan sits up, coughs, and the problem ends at home.',
    captionHi: 'एक हल्का कंपन। राजन सीधे बैठते हैं, खांसते हैं, और समस्या घर पर ही समाप्त हो जाती है।',
  },
  {
    id: 'safetyNet',
    number: 7,
    title: 'Safety Net',
    start: 140,
    duration: 30,
    end: 170,
    captionEn: "If the cause is missed, PulmoWarn tracks CO2 against Rajan's own baseline and escalates step by step: caregiver first, then urgent SMS, then emergency services if nobody responds.",
    captionHi: 'यदि कारण छूट जाए, तो पल्मोवॉर्न राजन के अपने बेसलाइन के मुकाबले CO2 को ट्रैक करता है और कदम-दर-कदम आगे बढ़ता है: पहले देखभालकर्ता, फिर अत्यावश्यक SMS, फिर कोई जवाब न मिलने पर आपातकालीन सेवा।',
  },
  {
    id: 'leadTime',
    number: 8,
    title: 'Lead Time',
    start: 170,
    duration: 20,
    end: 190,
    captionEn: 'In our simulation, PulmoWarn raises the first alert earlier than a CO2-only device would. Real-world lead time is what our pilot will measure.',
    captionHi: 'हमारे सिमुलेशन में, पल्मोवॉर्न केवल CO2 वाले उपकरण की तुलना में पहले चेतावनी देता है। वास्तविक अग्रिम समय हमारा पायलट अध्ययन मापेगा।',
  },
  {
    id: 'scale',
    number: 9,
    title: 'Scale',
    start: 190,
    duration: 20,
    end: 210,
    captionEn: 'Built to be affordable and simple, it can reach families through ASHA workers and Arogya Mandirs across India.',
    captionHi: 'किफायती और सरल होने के लिए निर्मित, यह आशा कार्यकर्ताओं और आरोग्य मंदिरों के माध्यम से पूरे भारत के परिवारों तक पहुंच सकता है।',
  },
  {
    id: 'roadmap',
    number: 10,
    title: 'Roadmap & Ask',
    start: 210,
    duration: 20,
    end: 230,
    captionEn: 'Today we have working alert logic and a bench prototype. Next: clinical evidence, regulation, and a pilot.',
    captionHi: 'आज हमारे पास कार्यशील अलर्ट लॉजिक और बेंच प्रोटोटाइप है। अगला कदम: नैदानिक प्रमाण, नियामक प्रक्रिया और पायलट अध्ययन।',
  },
  {
    id: 'close',
    number: 11,
    title: 'Close',
    start: 230,
    duration: 15,
    end: 245,
    captionEn: 'Every deterioration has a first step. PulmoWarn finds it.',
    captionHi: 'हर गिरावट का एक पहला कदम होता है। पल्मोवॉर्न उसे पहचानता है।',
  },
];

export function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function getSceneAtTime(sec) {
  const clamped = Math.max(0, Math.min(MASTER_DURATION_SEC - 0.001, sec));
  return SCENES.find(sc => clamped >= sc.start && clamped < sc.end) || SCENES[SCENES.length - 1];
}
