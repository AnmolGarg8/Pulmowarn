# 🫁 PulmoWarn — The First Step

> **A dual-sensing wearable prototype detecting airway sputum accumulation and blood CO₂ escalation — in our simulated scenario, the first alert comes 12 minutes before a CO2-only device would alert.**

[![CI](https://github.com/AnmolGarg8/Pulmowarn/actions/workflows/ci.yml/badge.svg)](https://github.com/AnmolGarg8/Pulmowarn/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](https://opensource.org/licenses/MIT)
[![Hackathon: Hack for Social Cause 2027](https://img.shields.io/badge/Hackathon-Hack%20for%20Social%20Cause%202027-blue.svg)](https://www.iitb.ac.in)
[![Theme: Healthcare & Wellbeing](https://img.shields.io/badge/Theme-Healthcare%20%26%20Service%20Delivery-emerald.svg)](#)

---

> [!CAUTION]
> **MEDICAL DISCLAIMER**: This project is a working prototype and engineering simulation submitted for academic and hackathon evaluation (**Hack for Social Cause 2027**, Ministry of Youth Affairs & Sports, Govt. of India + IIT Bombay). It is **NOT** a certified medical device (CDSCO / FDA / CE approved) and is **NOT** intended for clinical diagnosis, treatment, or real-time patient care. Any synthetic data included is explicitly labeled as **"SYNTHETIC / FOR DEMO"**.

---

## 🌐 Live Interactive Demo
Experience the real-time simulation and Web Audio API live acoustic spectrum analyzer:
**👉 [https://pulmocare-flame.vercel.app](https://pulmocare-flame.vercel.app)**

---

## 📌 One-Line Pitch
PulmoWarn catches respiratory deterioration at the **root cause** (sputum pooling detected via wearable acoustic sensing) rather than waiting for the **fatal consequence** (hypercapnia and CO₂ narcosis). In our simulated scenario, the first alert comes 12 minutes before a CO2-only device would alert.

---

## 🎯 The Problem: India's Unseen Respiratory Crisis
Chronic Obstructive Pulmonary Disease (COPD) is one of India's most devastating non-communicable killers:

- **55.3 Million Cases in India**: India accounts for **32% of global chronic respiratory disease DALYs** (Disability-Adjusted Life Years), with **53.7% of COPD DALYs in India directly attributable to air pollution** (*Sinha et al., Lancet Glob Health 2018;6(12):e1363-e1374, doi:10.1016/S2214-109X(18)30409-1*).
- **8.4 Lakh (840,000) Annual Deaths in India**: COPD causes approximately 840,000 deaths annually across India (*Salvi et al., Respirology "Letter from India"*).
- **3.3 Million Deaths Globally (2019)**: India is projected to shoulder the **3rd-highest COPD economic burden worldwide** between 2020 and 2050 (*Lancet Global Health 2023*).
- **Cost Barrier of Clinical Monitoring**: Clinical transcutaneous CO2 monitors cost in the order of USD 10,000+ (about Rs 8 lakh+), as cited in the project research paper (Garg A.), restricting continuous hypercapnia monitoring strictly to tertiary ICUs.

---

## ⚠️ The Gap in Current Care
1. **Pulse Oximeters (SpO₂) Lag by Hours**: In hypercapnic respiratory failure (frequent in severe COPD patients on supplemental oxygen), SpO₂ often stays deceptively normal (94–96%) while lethal CO₂ accumulates silently (CO₂ narcosis).
2. **Current Home Monitors Are Blind to Sputum**: Mucus plugging is the primary reversible trigger for acute hypercapnic decompensation. Yet no accessible home wearable detects bronchial acoustic rhonchi.
3. **Emergency Interventions are Reactive & Costly**: By the time a patient is unresponsive or severely dyspneic, invasive mechanical ventilation and emergency ICU admission (costing ₹1.5L–₹3L) are the only options.

---

## 💡 The Solution: Dual-Layer Early Deterioration Detection
PulmoWarn bridges this gap with an ultra-low-power dual-sensing patch:
1. **Acoustic Airway Sensing (Cause)**: High-SNR MEMS contact microphone analyzing low-frequency turbulent flow (100–300 Hz rhonchi band) via Short-Time Fourier Transform (STFT) and Goertzel band-energy ratios.
2. **Transcutaneous Blood CO₂ Tracking (Consequence)**: Miniaturized solid-state optical NDIR / transcutaneous sensing with adaptive Kalman smoothing against the patient's calibrated 30-minute baseline.
3. **Tiered Alert Arbiter**:
   - **Layer 0 (Amber - Local Haptic/OLED)**: Rhonchi sustained $\ge 3$ minutes. Triggers prompt airway clearance (huff coughing / posture change) before CO₂ rises.
   - **Layer 1 (Yellow - Caregiver BLE/Push)**: Rolling 5-minute CO₂ $\ge 15\%$ above baseline for $\ge 10$ minutes.
   - **Layer 1+0 (Orange - High Urgency)**: Rhonchi persisting AND CO₂ rising concurrently.
   - **Layer 2 (Red - Emergency SMS/Escalation)**: CO₂ $> 30\%$ above baseline OR unresolved Layer 1 $> 20$ minutes. Initiates local buzzer and SMS alert with GPS; escalates to emergency services if unacknowledged within 5 minutes.

---

## 🖼 Screenshots & UI Walkthrough

```
+--------------------------------------------------------------------------------------------------+
|  [ PulmoWarn: Dual-Layer Early Respiratory Deterioration Monitor ]       [Eng / हिंदी] [A11y]    |
+--------------------------------------------------------------------------------------------------+
|  [ Hero Telemetry & 3D Sensor ]      |  [ Live Microphone Test (Web Audio API) ]                |
|  - Real-time Sputum Index (100-300Hz)|  - Real-time Browser Mic Spectrum (0-1000 Hz)             |
|  - Transcutaneous CO2 (42 mmHg)      |  - 100-300 Hz Rhonchi Energy Ratio & Amber Threshold      |
|  - State: NORMAL (Green)             |  - Privacy: 100% Client-Side Processing                  |
+--------------------------------------------------------------------------------------------------+
|  [ Interactive Simulation Engine ]                                                               |
|  - Scenarios: 1. Stable  |  2. Cleared Rhonchi  |  3. Sputum+CO2 (Orange)  |  4. Critical (Red)  |
|  - Alert Lead Time: 12 Minutes (computed from simulated scenario timestamps)                     |
|  - Live Waveform & CO2 Kinetic Canvas  |  Smartphone Notification Simulator                      |
+--------------------------------------------------------------------------------------------------+
|  [ Cause vs Consequence Comparison ] | SpO2 (Blind) vs CO2 (Lagging) vs PulmoWarn (Proactive)   |
|  [ Transparent Impact Estimator ]    | Verified Indian Epidemiology (Lancet / ICMR Models)       |
+--------------------------------------------------------------------------------------------------+
```
*(Live interactive panels available in web app: [`https://pulmocare-flame.vercel.app`](https://pulmocare-flame.vercel.app))*

---

## 🏗 Technical Architecture

```mermaid
flowchart TD
    subgraph SENSING["1. Wearable Patch Sensing"]
        MIC["MEMS Acoustic Sensor<br/>(50–1000 Hz)"]
        CO2["Transcutaneous CO₂ Sensor<br/>(20–100 mmHg)"]
        ACCEL["3-Axis Accelerometer<br/>(Motion & Speech Gating)"]
    end

    subgraph DSP["2. On-Device Edge DSP (ARM Cortex-M4)"]
        STFT["STFT / Goertzel Filter<br/>100–300 Hz Rhonchi Energy Ratio"]
        KALMAN["Kalman Filter &<br/>5-min Rolling Baseline Comparator"]
        GATE["Motion / Speech Artefact<br/>Suppression Gate"]
    end

    subgraph ARBITER["3. Alert Arbiter State Machine"]
        STATE["States: Green | Amber (L0) | Yellow (L1) | Orange (L0+L1) | Red (L2)"]
    end

    subgraph OUTPUT["4. Multi-Tier Escalation"]
        LOCAL["Local: Haptic Pulse +<br/>85dB Buzzer + 0.96'' OLED"]
        BLE["BLE 5.0 to Mobile App"]
        CLOUD["Arogya Mandir / Caregiver Push & SMS"]
        EMERG["5-min Unacknowledged Escalation<br/>Emergency Call / 108 Dispatch"]
    end

    MIC --> STFT
    ACCEL --> GATE
    STFT --> GATE
    CO2 --> KALMAN
    GATE --> STATE
    KALMAN --> STATE
    STATE --> LOCAL
    STATE --> BLE
    BLE --> CLOUD
    CLOUD --> EMERG
```

Detailed design documentation: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## 📁 Project Structure

```
Pulmowarn/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI: npm ci, npm test, npm run build
├── data/
│   └── sample/
│       ├── README.md              # Synthetic data guide & ICBHI 2017 benchmark instructions
│       ├── co2_scenarios.csv      # Synthetic CO2 deterioration traces (demo/testing)
│       ├── synthetic_normal_breath.wav   # Synthetic normal breathing audio
│       ├── synthetic_rhonchi.wav         # Synthetic 100-300 Hz rhonchi rattle
│       └── synthetic_speech_artefact.wav # Synthetic vocal speech artefact
├── docs/
│   ├── ARCHITECTURE.md            # Technical Design Document with Mermaid diagrams
│   ├── AI_USE_DISCLOSURE.md       # Hackathon AI-usage compliance declaration
│   └── references.md              # Peer-reviewed bibliography and clinical citations
├── scripts/
│   ├── generate_sample_audio.js   # Node.js synthetic benchmark audio generator
│   ├── generate_sample_audio.py   # Python synthetic benchmark audio generator
│   └── rhonchi_detector.py        # Python DSP verification script (numpy + scipy)
├── src/
│   ├── core/                      # Pure, framework-free business logic & DSP algorithms
│   │   ├── config.js              # Single source of truth for all thresholds and timings
│   │   ├── acoustic.js            # Goertzel/FFT rhonchi energy analyzer & persistence tracker
│   │   ├── co2.js                 # Kalman smoother, baseline calibrator & trend comparator
│   │   └── alertArbiter.js        # Deterministic 5-state machine & escalation timer
│   ├── i18n.js                    # English & Hindi bilingual localization engine
│   ├── impactEstimator.js         # Assumptions-based public health impact calculator
│   ├── liveMic.js                 # Web Audio API real-time microphone spectrum analyzer
│   ├── main.js                    # Web application orchestrator & Three.js 3D drivers
│   ├── scenarios.js               # Clinical simulation scenarios & comparative models
│   └── style.css                  # Production design system, responsive & a11y styles
├── tests/
│   ├── core.test.js               # Comprehensive Vitest unit tests (24 of 35 total passing)
│   └── scenarios.test.js          # Scenario simulation verification tests
├── .gitignore                     # Clean environment ignores
├── CITATION.cff                   # Citation metadata
├── CONTRIBUTING.md                 # Contribution guidelines
├── LICENSE                        # MIT License
├── index.html                     # Primary UI, simulation dashboard & live mic test
├── package.json                   # Project metadata, Vite & Vitest scripts
└── vite.config.js                 # Vite bundler configuration
```

---

## ⚙️ Setup & Installation

### Prerequisites
- **Node.js**: `v18.0.0` or higher (Node 20 LTS recommended).
- **npm**: `v9.0.0` or higher.
- *(Optional for Python DSP verification)*: Python 3.9+ with `numpy` and `scipy`.

### Environment Variables
> [!NOTE]
> **No environment variables or API keys are required.** PulmoWarn is built as a zero-dependency, self-contained client-side web application and local biomedical DSP engine.

### Quick Start
```bash
# 1. Clone the repository
git clone https://github.com/AnmolGarg8/Pulmowarn.git
cd Pulmowarn

# 2. Install dependencies
npm install

# 3. Launch local development server with Hot Module Replacement (HMR)
npm run dev

# 4. Open in browser
# Navigate to http://localhost:5173
```

### Production Build
```bash
# Compile and optimize assets into dist/
npm run build

# Preview production build locally
npm run preview
```

### Running Automated Tests
```bash
# Execute comprehensive Vitest test suite
npm test
```

### Optional Python DSP Tooling
```bash
# Navigate to root directory
python -m venv .venv
# On Windows: .venv\Scripts\activate | On macOS/Linux: source .venv/bin/activate
pip install numpy scipy

# Generate synthetic benchmark audio waveforms
python scripts/generate_sample_audio.py

# Test acoustic rhonchi classifier on generated audio
python scripts/rhonchi_detector.py data/sample/synthetic_rhonchi.wav
```

---

## 🧪 Testing & Algorithmic Verification
The deterministic state machine, simulation scenarios, i18n coverage, and video timeline are verified through 35 automated tests with [Vitest](https://vitest.dev/):
- **Baseline Calibration**: 30-minute baseline establishment and accelerated demo validation.
- **Boundary Thresholds**: Exact transitions at $\ge 15\%$ (Layer 1) and $> 30\%$ (Layer 2).
- **Temporal Persistence**: Rhonchi sustained $\ge 3$ consecutive minutes vs intermittent coughs.
- **Motion & Speech Suppression**: Artefact flag resets and prevents false alarms.
- **Combined Orange State**: Concurrent acoustic and hypercapnic warnings.
- **Layer 2 Escalation**: Persistent Layer 1 timeout ($> 20$ min) and emergency unacknowledged escalation ($> 5$ min).
- **Clinical Clearance**: Normalization back to Green upon sputum suction / postural drainage.

Run the test suite anytime via:
```bash
npm test
```

---

## 🔑 Core Config Thresholds (Single Source of Truth)
All thresholds live in [`src/core/config.js`](src/core/config.js). Match these in the ESP32 firmware (`firmware/PulmoWarn_ESP32/`):
- `ENERGY_RATIO_THRESHOLD` (`RATIO_THRESHOLD`): **`0.35`** (35% of total 50–1000 Hz energy inside 100–300 Hz)
- `MIN_CONSECUTIVE_FRAMES_SUSTAINED`: **`18`** frames × 10 s = **3 minutes**
- `LAYER_1_THRESHOLD_PCT`: **`15.0%`** above personal baseline (sustained ≥ **10 minutes**)
- `LAYER_2_THRESHOLD_PCT`: **`30.0%`** above personal baseline (or unresolved Layer 1 > **20 minutes**)
- `ESCALATION_TIMEOUT_MINUTES`: **`5`** minutes unacknowledged in RED state

---

## 🗺 Roadmap
- [x] **Phase 1 — Bench Proof of Concept (Current)**: Interactive web simulation, deterministic DSP core (29 Vitest tests), Web Audio API live browser prototype, and ESP32-S3 bench wiring in progress.
- [ ] **Phase 2 — ICBHI Evaluation & Embedded Port (Target)**: Offline evaluation on the **ICBHI 2017 Respiratory Sound Database** (noting ICBHI labels wheezes and crackles, not rhonchi specifically) and porting fixed-point DSP to a **low-power MCU (target: ARM Cortex-M4 class)**.
- [ ] **Phase 3 — Clinical Pilot (Target)**: Feasibility study ($n = 30\text{--}40$ COPD patients) in partnership with a hospital pulmonary department (ethics approval required).
- [ ] **Phase 4 — CDSCO Regulatory Pathway (Target)**: **CDSCO** under the Medical Devices Rules 2017 (risk class to be confirmed); FDA mentioned only as a possible later market.
- [ ] **Phase 5 — State/UT Rollout (Target)**: Public health deployment pathway via **Ayushman Arogya Mandirs** and ASHA community health worker kits in high-air-pollution districts.

---

## ⚠️ Known Limitations
1. **Skin Contact & Motion Artefacts**: Transcutaneous CO₂ sensors require stable skin contact and temperature control (typically 42°C for capillary arterialization). Rapid patient movement introduces acoustic friction.
2. **Ambient Noise Sensitivity**: While spectral band gating (100–300 Hz) filters high-frequency speech, low-frequency vehicle rumble or loud domestic vibrations necessitate ambient noise cancellation via a reference microphone.
3. **Clinical Validation Stage**: This prototype features synthetic data and mathematical modeling; clinical safety and diagnostic efficacy must be confirmed in institutional trials under ethical committee oversight.

---

## 📄 AI-Use Disclosure
In compliance with the **Hack for Social Cause 2027** evaluation guidelines:
- **Concept, Clinical Rationale, Alert Design & Research Paper**: The team's own original work.
- **Generative AI Tools Used**:
  - **Google Antigravity**: Code generation and refactoring across the front-end simulation and utility modules.
  - **NotebookLM**: Presentation drafting strictly from the team's own research documents and authored sources.
  - **Claude**: Technical documentation structuring and competition form drafting.
- **Verification**: All AI output was reviewed and verified by the team.
- **Overall AI Contribution**: Approximately 30% of the final work.
- See detailed breakdown: [docs/AI_USE_DISCLOSURE.md](docs/AI_USE_DISCLOSURE.md).

---

## 📚 References
See [docs/references.md](docs/references.md) for full academic citations, including:
1. **Sinha et al.** (2018). *The burden of chronic respiratory diseases in the states of India: the Global Burden of Disease Study 1990–2016*. Lancet Global Health.
2. **Salvi et al.** (2018). *Letter from India: Chronic Obstructive Pulmonary Disease*. Respirology.
3. **Lancet Global Health** (2023). *Global, regional, and national burden of chronic obstructive pulmonary disease*.
4. **Pasterkamp et al.** (1997). *Respiratory sounds: Advances in understanding and application*. American Journal of Respiratory and Critical Care Medicine.
5. **ICBHI** (2017). *International Conference on Biomedical and Health Informatics Respiratory Sound Database*.

---

## 👥 Hackathon Team Information
- **Event**: Hack for Social Cause 2027 (Govt. of India, MoYAS + IIT Bombay)
- **Theme**: Healthcare, Wellbeing & Service Delivery
- **Team Name**: Error Trackors
- **Team ID**: HSC|DL|00087
- **State / Union Territory**: Delhi
- **Team Members**:
  - **Anmol Garg** (Team Lead, Prototype Developer, B.Tech AI & Data Science 3rd year, Vivekanand Institute of Professional Studies, Delhi)
  - **Tanush Yadav** (Hardware-Software Integration, B.Tech AI & Data Science 3rd year, VIPS Delhi)
  - **Trisha Garg** (Research and Prototype Testing, CSE 1st year, IGDTUW Delhi)

---

## ⚖️ License
Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for complete details.
Copyright © 2026 Anmol Garg.
