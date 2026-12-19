/**
 * PulmoWarn Bilingual Localization Engine (English & Hindi)
 * Supports dynamic switching for alerts, clinical prompts, hero, sections, and telemetry.
 */

export const TRANSLATIONS = {
  en: {
    // Nav & Controls
    navProblem: 'Problem',
    navSolution: 'Solution',
    navHowItWorks: 'How It Works',
    navDemo: 'Demo',
    navLiveMic: 'Live Mic',
    navCauseVsConsequence: 'Lead Time & Gap',
    navImpact: 'Public Health Impact',
    navRoadmap: 'Roadmap',
    navResearch: 'Research',
    navBench: 'Bench PoC',
    navBusiness: 'Business',
    navPitch: 'Pitch Mode',
    watchDemo: 'Watch Video →',
    liveMicButton: '🎙️ Test Live Mic',

    // Hero
    heroCategory: 'Advanced Respiratory Monitoring',
    heroTitle: 'What if a wearable patch could warn you earlier than a CO₂ monitor?',
    heroSubline: 'To our knowledge, no home device detects the cause before the consequence. PulmoWarn monitors airway sputum accumulation and blood CO₂ simultaneously.',
    heroCtaDemo: '▶ Watch the Demo',
    heroCtaResearch: 'Read the Research →',

    // Stat Strip
    statLeadLabel: 'Simulated Lead Time',
    statLeadSub: 'before CO₂-only alarm',
    statOutcomeVal: '0',
    statOutcomeLabel: 'Hospital Visits',
    statOutcomeSub: 'No hospital visit in this simulated scenario',

    // Section Headings
    problemHeading: 'A silent chain of deterioration.',
    solutionHeading: 'Two sensors. One early warning.',
    benchHeading: 'Bench proof of concept — in progress',
    businessHeading: 'How PulmoWarn reaches patients',
    sroiHeading: 'Transparent value calculation',
    startupHeading: 'Next milestones & ecosystems to explore',
    roadmapHeading: 'Validation & Roadmap',
    faqHeading: 'Questions we always get',
    cvcChartHeading: 'Cause vs Consequence: Signal Timing',

    // Simulation Scenarios
    scenariosTitle: 'CLINICAL SIMULATION SCENARIOS',
    scenariosSubtitle: 'Select a deterioration trajectory to observe sensor fusion and alert cascade:',
    scenario1Name: '1. Stable Sleep (Baseline)',
    scenario1Desc: 'Normal nocturnal breathing. CO₂ stable at 42 mmHg. Airways clear.',
    scenario2Name: '2. Sputum Clearance (simulated)',
    scenario2Desc: 'Mucus accumulates at 2:11 AM. Layer 0 fires at 2:14 AM. Airway cleared in this simulated scenario; CO₂ never rose.',
    scenario3Name: '3. Sputum + CO₂ Rise (Orange Dual Alert)',
    scenario3Desc: 'Mucus blockage unaddressed; alveolar hypoventilation drives CO₂ to 50.2 mmHg at 2:26 AM.',
    scenario4Name: '4. Critical Decompensation (Red Alert)',
    scenario4Desc: 'CO₂ crosses 60 mmHg (>30% above baseline). Siren active. 5-min 108 emergency dispatch.',

    // Lead Time Metrics
    alertLeadTimeTitle: 'INNOVATION METRIC: ALERT LEAD TIME (SIMULATED)',
    alertLeadTimeBadge: 'SIMULATED LEAD TIME',
    leadTimeExplanation: 'In our simulated scenario, the first alert comes before a CO₂-only device would alert.',

    // Comparison View
    compTitle: 'CAUSE VS. CONSEQUENCE: CLINICAL MONITORING COMPARISON',
    compOximeterTitle: 'Pulse Oximeter Alone',
    compOximeterDesc: 'SpO₂ reads 96–98% normal while CO₂ accumulates silently. Reassures falsely until respiratory arrest.',
    compCo2OnlyTitle: 'CO₂ Monitor Alone',
    compCo2OnlyDesc: 'Accurate but blind to secretions. Only alarms after CO₂ has climbed.',
    compPulmoWarnTitle: 'PulmoWarn Dual Layer',
    compPulmoWarnDesc: 'Acoustic sensor alerts at earliest sputum pooling (Layer 0), prompting clearance before blood gas destabilizes.',

    // Prompts
    layer0Prompt: 'Airways sound congested. Sit upright, take a slow deep breath and do huff coughing.',
    layer1Prompt: 'CO₂ rising. Airway clearance needed. Caregiver notified via mobile push.',
    layerOrangePrompt: 'Dual Alert: Airway blockage + rising CO₂. Urgent caregiver intervention required.',
    layer2Prompt: 'CRITICAL ALERT: Severe hypercapnia. Emergency services dispatched.',
    greenPrompt: 'System Normal. Airways clear, CO₂ stable at baseline.',

    // Live Mic Panel
    liveMicTitle: 'LIVE WEARABLE ACOUSTIC TEST (WEB AUDIO API)',
    liveMicSubtitle: 'Test the embedded rhonchi classification algorithm using your microphone in real-time.',
    startMic: 'Start Live Microphone',
    stopMic: 'Stop Microphone',
    demoSpeed: 'Demo Speed (10s = 3 min)',
    normalSpeed: 'Real-Time (3 min Rule)',
    confidenceMeter: 'Rhonchi Confidence Score:',
    bandLabel: '100–300 Hz Rhonchi Band Energy Ratio:',
    privacyNote: '🔒 Privacy Notice: Audio is processed locally in your browser RAM using Web Audio API and is never recorded or uploaded.',
    micDenied: 'Microphone access was denied. Please allow microphone permissions in your browser to test live acoustic sensing.',

    // Impact Estimator
    estimatorTitle: 'TRANSPARENT ASSUMPTIONS-BASED IMPACT ESTIMATOR',
    estimatorSubtitle: 'Public health projection for Ayushman Arogya Mandir & district COPD cohorts:',
    patientsLabel: 'High-Risk COPD Patients Covered:',
    admissionsLabel: 'Baseline Annual ICU/ER Admissions per Patient:',
    reductionLabel: 'Assumed Reduction with Early Detection (%):',
    admissionsAvoidedLabel: 'Admissions Avoided Annually:',
    savingsLabel: 'Estimated Healthcare Expenditure Saved:',
    disclaimerLabel: 'ILLUSTRATIVE ESTIMATE — to be validated in institutional pilot studies.',

    // Footer disclaimer
    footerDisclaimer: '⚠️ MEDICAL DISCLAIMER: This application is a working engineering prototype and biomedical simulation created for the Hack for Social Cause 2027 (Ministry of Youth Affairs & Sports, Govt. of India + IIT Bombay). It is NOT a certified medical device and is not intended for clinical diagnosis, treatment, or real patient care. All included sample datasets are labeled SYNTHETIC / FOR DEMO.'
  },

  hi: {
    // Nav & Controls
    navProblem: 'समस्या',
    navSolution: 'समाधान',
    navHowItWorks: 'कार्यप्रणाली',
    navDemo: 'डेमो',
    navLiveMic: 'लाइव माइक',
    navCauseVsConsequence: 'लीड टाइम व अंतर',
    navImpact: 'सामाजिक प्रभाव',
    navRoadmap: 'रोडमैप',
    navResearch: 'शोध',
    navBench: 'बेंच प्रोटोटाइप',
    navBusiness: 'व्यवसाय',
    navPitch: 'पिच मोड',
    watchDemo: 'वीडियो देखें →',
    liveMicButton: '🎙️ माइक परीक्षण',

    // Hero
    heroCategory: 'उन्नत श्वसन निगरानी',
    heroTitle: 'क्या हो अगर एक पहनने योग्य पैच आपको CO₂ मॉनिटर से पहले चेतावनी दे सके?',
    heroSubline: 'हमारी जानकारी के अनुसार, कोई भी घरेलू उपकरण परिणाम से पहले कारण की पहचान नहीं करता। पल्मोवॉर्न श्वसन मार्ग में कफ जमाव और रक्त CO₂ दोनों की एक साथ निगरानी करता है।',
    heroCtaDemo: '▶ डेमो देखें',
    heroCtaResearch: 'शोध पढ़ें →',

    // Stat Strip
    statLeadLabel: 'सिम्युलेटेड अग्रिम समय',
    statLeadSub: 'CO₂ मॉनिटर की चेतावनी से पहले',
    statOutcomeVal: '0',
    statOutcomeLabel: 'अस्पताल भर्ती',
    statOutcomeSub: 'इस सिम्युलेटेड परिदृश्य में कोई अस्पताल भर्ती नहीं',

    // Section Headings
    problemHeading: 'गिरावट की एक खामोश श्रृंखला।',
    solutionHeading: 'दो सेंसर। एक प्रारंभिक चेतावनी।',
    benchHeading: 'बेंच प्रूफ ऑफ कॉन्सेप्ट — प्रगति पर',
    businessHeading: 'पल्मोवॉर्न मरीजों तक कैसे पहुंचता है',
    sroiHeading: 'पारदर्शी मूल्य गणना',
    startupHeading: 'अगले चरण और संभावित कार्यक्रम',
    roadmapHeading: 'मान्यता और रोडमैप',
    faqHeading: 'अक्सर पूछे जाने वाले प्रश्न',
    cvcChartHeading: 'कारण बनाम परिणाम: सिग्नल समय',

    // Simulation Scenarios
    scenariosTitle: 'नैदानिक अनुकरण परिदृश्य (सिमुलेशन)',
    scenariosSubtitle: 'सेंसर प्रतिक्रिया और चेतावनी प्रणाली देखने के लिए परिदृश्य चुनें:',
    scenario1Name: '१. स्थिर नींद (सामान्य स्थिति)',
    scenario1Desc: 'सामान्य श्वसन। CO₂ स्तर 42 mmHg पर स्थिर। श्वसन मार्ग पूरी तरह साफ।',
    scenario2Name: '२. कफ सफाई (सिम्युलेटेड)',
    scenario2Desc: 'रात 2:11 बजे कफ जमा। 2:14 बजे लेयर 0 चेतावनी। इस सिम्युलेटेड परिदृश्य में कफ साफ हुआ; CO₂ नहीं बढ़ा।',
    scenario3Name: '३. कफ + CO₂ वृद्धि (ऑरेंज दोहरी चेतावनी)',
    scenario3Desc: 'कफ नहीं निकाला गया; रात 2:26 बजे CO₂ स्तर 50.2 mmHg तक बढ़ गया।',
    scenario4Name: '४. गंभीर आपातकाल (रेड अलर्ट)',
    scenario4Desc: 'CO₂ स्तर 60 mmHg के पार (>30% वृद्धि)। सायरन सक्रिय। 5 मिनट में 108 आपातकालीन कॉल।',

    // Lead Time Metrics
    alertLeadTimeTitle: 'प्रमुख नवाचार: चेतावनी अग्रिम समय (सिम्युलेटेड)',
    alertLeadTimeBadge: 'सिम्युलेटेड अग्रिम समय',
    leadTimeExplanation: 'हमारे सिम्युलेटेड परिदृश्य में, पहली चेतावनी केवल CO₂ वाले उपकरण से पहले आती है।',

    // Comparison View
    compTitle: 'कारण बनाम परिणाम: श्वसन निगरानी की तुलना',
    compOximeterTitle: 'केवल पल्स ऑक्सीमीटर',
    compOximeterDesc: 'SpO₂ 96–98% सामान्य दिखता रहता है जबकि अंदर CO₂ जहर बनता है। झूठी तसल्ली खतरनाक होती है।',
    compCo2OnlyTitle: 'केवल CO₂ मॉनिटर',
    compCo2OnlyDesc: 'सटीक है पर कफ नहीं सुन सकता। CO₂ बढ़ने के बाद ही चेतावनी देता है।',
    compPulmoWarnTitle: 'पल्मोवॉर्न दोहरा स्तर',
    compPulmoWarnDesc: 'कफ जमा होते ही लेयर 0 वाइब्रेशन चेतावनी देता है, जिससे मरीज खांसकर कफ निकाल लेता है।',

    // Prompts
    layer0Prompt: 'श्वसन नली में कफ जमा हो रहा है। सीधे बैठें, धीमी गहरी सांस लें और हफ कफिंग करें।',
    layer1Prompt: 'CO₂ स्तर बढ़ रहा है। कफ साफ करने की जरूरत है। देखभालकर्ता को सूचित किया गया।',
    layerOrangePrompt: 'दोहरी चेतावनी: कफ रुकावट और बढ़ता हुआ CO₂। तुरंत ध्यान देने की आवश्यकता है।',
    layer2Prompt: 'गंभीर चेतावनी: CO₂ का स्तर अत्यधिक बढ़ा हुआ है। आपातकालीन सहायता बुलाई जा रही है।',
    greenPrompt: 'सिस्टम सामान्य। श्वसन मार्ग साफ है, CO₂ सामान्य स्तर पर है।',

    // Live Mic Panel
    liveMicTitle: 'लाइव ध्वनिक परीक्षण (वेब ऑडियो एपीआई)',
    liveMicSubtitle: 'अपने कंप्यूटर/फोन के माइक्रोफोन से रीयल-टाइम में रोंकाई (कफ ध्वनि) डिटेक्शन एल्गोरिदम का परीक्षण करें।',
    startMic: 'लाइव माइक शुरू करें',
    stopMic: 'माइक बंद करें',
    demoSpeed: 'डेमो गति (10 सेकंड = 3 मिनट)',
    normalSpeed: 'सामान्य गति (3 मिनट नियम)',
    confidenceMeter: 'कफ ध्वनि विश्वास स्कोर:',
    bandLabel: '100–300 Hz रोंकाई आवृत्ति ऊर्जा अनुपात:',
    privacyNote: '🔒 गोपनीयता सूचना: ऑडियो आपके ब्राउज़र में सुरक्षित रूप से प्रोसेस होता है, कहीं रिकॉर्ड या अपलोड नहीं होता।',
    micDenied: 'माइक्रोफोन की अनुमति अस्वीकार कर दी गई। कृपया लाइव परीक्षण के लिए ब्राउज़र सेटिंग्स में माइक्रोफोन की अनुमति दें।',

    // Impact Estimator
    estimatorTitle: 'पारदर्शी सार्वजनिक स्वास्थ्य प्रभाव कैलकुलेटर',
    estimatorSubtitle: 'आयुष्मान आरोग्य मंदिर और जिला स्वास्थ्य कार्यक्रमों के लिए अनुमान:',
    patientsLabel: 'सीओपीडी रोगियों की संख्या:',
    admissionsLabel: 'प्रति रोगी वार्षिक आपातकालीन भर्ती दर:',
    reductionLabel: 'प्रारंभिक चेतावनी से भर्ती में अनुमानित कमी (%):',
    admissionsAvoidedLabel: 'प्रतिवर्ष रोकी गई आईसीयू/अस्पताल भर्तियां:',
    savingsLabel: 'अनुमानित स्वास्थ्य व्यय की बचत:',
    disclaimerLabel: 'सांकेतिक अनुमान — संस्थागत पायलट अध्ययनों में मान्य किया जाना शेष है।',

    // Footer disclaimer
    footerDisclaimer: '⚠️ चिकित्सा अस्वीकरण: यह एप्लिकेशन हैक फॉर सोशल कॉज़ 2027 (युवा मामले और खेल मंत्रालय, भारत सरकार + आईआईटी बॉम्बे) के लिए बनाया गया एक इंजीनियरिंग प्रोटोटाइप और बायोमेडिकल सिमुलेशन है। यह प्रमाणित चिकित्सा उपकरण नहीं है और नैदानिक निदान, उपचार या वास्तविक रोगी देखभाल के लिए अभिप्रेत नहीं है। सभी नमूना डेटासेट SYNTHETIC / FOR DEMO के रूप में चिह्नित हैं।'
  }
};

let currentLang = 'en';

export function getLanguage() {
  return currentLang;
}

export function setLanguage(lang) {
  if (TRANSLATIONS[lang]) {
    currentLang = lang;
    document.documentElement.lang = lang;
    updatePageLanguage();
  }
}

export function t(key) {
  return TRANSLATIONS[currentLang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
}

export function updatePageLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const text = t(key);
    if (text) {
      if (el.tagName === 'INPUT' && el.type === 'button') {
        el.value = text;
      } else {
        el.textContent = text;
      }
    }
  });
}
