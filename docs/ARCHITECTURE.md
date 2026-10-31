# 📐 PulmoWarn: Technical Architecture & System Design Document

> **Document Classification**: Engineering Specification & System Design  
> **Target Event**: Hack for Social Cause 2027 (Govt. of India, MoYAS + IIT Bombay)  
> **Theme**: Healthcare, Wellbeing & Service Delivery  
> **Notice**: Prototype / Concept Specification — Not a certified medical device.

---

## 1. System Overview

PulmoWarn is an edge-computed wearable biomedical device designed for continuous overnight monitoring in high-risk COPD patients. Unlike traditional clinical monitoring which reacts to secondary hypoxemia or late acidosis, PulmoWarn detects the **primary cause** (sputum obstruction generating acoustic rhonchi) and tracks the **dynamic consequence** (rising blood CO₂ / hypercapnia).

---

## 2. System Block Diagram

```mermaid
flowchart TB
    subgraph SENSORS["Hardware Sensor Suite"]
        MIC["Acoustic MEMS Mic<br/>Bandwidth: 50–1000 Hz<br/>High SNR (>64 dBA)"]
        ACCEL["3-Axis IMU (LIS2DW12)<br/>Motion & Speech<br/>Artefact Sensing"]
        CO2_SENS["Transcutaneous / NDIR CO₂<br/>Dynamic Range: 20–100 mmHg<br/>Accuracy: ±2 mmHg"]
    end

    subgraph MCU["Edge Processing Unit (ARM Cortex-M4 @ 64 MHz, <8 mW)"]
        direction TB
        subgraph DSP_ACOUSTIC["Acoustic DSP Pipeline"]
            BUF["Ring Buffer (10s window)"]
            STFT["STFT / Goertzel Filter<br/>(100–300 Hz Rhonchi Band)"]
            RATIO["Energy Ratio Calculation<br/>E_rhonchi / E_total"]
            GATE["Artefact Suppression Gate<br/>(Motion / Speech Inhibitor)"]
            CONF["Confidence Estimator &<br/>3-Min Persistence Counter"]
        end

        subgraph DSP_CO2["CO₂ Tracking Pipeline"]
            CO2_SAMP["30s Sample Averager"]
            KALMAN["1D Kalman Filter<br/>(Measurement Noise R=0.5)"]
            BASE_CAL["30-Min Baseline Estimator<br/>(Initial Calibration)"]
            TREND["Rolling 5-min Mean &<br/>% Baseline Delta Calculator"]
        end

        subgraph DECISION["Alert Arbiter State Engine"]
            ARBITER["Deterministic Arbiter<br/>States: Green, Amber, Yellow,<br/>Orange, Red"]
            TIMEOUT["Persistence Timers<br/>(10m, 20m, 5m Escalation)"]
        end
    end

    subgraph ACTUATION["Local Physical Interface"]
        OLED["0.96'' Monochrome OLED<br/>(Status & Action Prompts)"]
        HAPTIC["Linear Resonant Actuator<br/>(Silent Wakeup Pulse)"]
        BUZZER["Piezo Buzzer (85 dB @ 10cm)<br/>(Emergency Critical Only)"]
        BTN["Physical Ack Button<br/>(Mute / Reset Timer)"]
    end

    subgraph CONNECTIVITY["External Communication & Cloud"]
        BLE["BLE 5.0 Low Energy<br/>(GATT Telemetry Stream)"]
        APP["Companion Android/iOS App<br/>(Local Storage & Translation)"]
        SMS["Cellular SMS Gateway<br/>(GSM / 4G Fallback)"]
        AAM["Ayushman Arogya Mandir /<br/>ASHA Tele-Consult Hook"]
        EMERG["Emergency 108 Dispatch<br/>(Automated Voice & GPS)"]
    end

    %% Wiring
    MIC --> BUF --> STFT --> RATIO --> GATE --> CONF --> ARBITER
    ACCEL --> GATE
    CO2_SENS --> CO2_SAMP --> KALMAN --> TREND --> ARBITER
    KALMAN -.-> BASE_CAL -.-> TREND

    ARBITER --> TIMEOUT --> ARBITER
    ARBITER --> OLED
    ARBITER --> HAPTIC
    ARBITER --> BUZZER
    BTN --> ARBITER

    ARBITER --> BLE --> APP
    APP --> SMS
    APP --> AAM
    APP --> EMERG
```

---

## 3. Data-Flow Sequence Diagram: Clinical Deterioration & Escalation

The sequence below illustrates a real-world overnight deterioration episode (2:00 AM – 3:00 AM):

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Patient (Rajan)
    participant Patch as PulmoWarn Patch
    actor Caregiver as Caregiver (Priya)
    participant App as Mobile Companion App
    participant Cloud as Arogya Mandir / Emergency 108

    Note over Patient,Patch: 02:00 AM — Baseline Stable (CO2: 42 mmHg, Rhonchi: None)
    Patch->>Patch: State = GREEN (Normal Monitoring)

    Note over Patient,Patch: 02:11 AM — Secretions pool in bronchi (100–300 Hz acoustic rattle)
    Patch->>Patch: Goertzel energy ratio > 0.35. Persistence counter ticking.
    
    Note over Patient,Patch: 02:14 AM — 3 continuous minutes of sustained rhonchi confirmed
    Patch->>Patch: State = AMBER (Layer 0 Alert Fired)
    Patch->>Patient: Gentle Haptic Buzz + OLED Prompt: "Airways congested. Sit upright & huff cough"
    Note over Patient: Patient sleeps through haptic alert; no clearance performed.

    Note over Patient,Patch: 02:26 AM — Secretion blockage impairs alveolar gas exchange
    Patch->>Patch: CO2 rises to 50 mmHg (>15% above baseline for 10 min)
    Patch->>Patch: State = ORANGE (Layer 1 + Layer 0 Active)
    Patch->>Patch: Moderate audio buzzer tone (65 dB)
    Patch->>App: BLE Alert: Layer 1 Hypercapnia Warning
    App->>Caregiver: High-priority push notification & chime: "CO2 Rising + Mucus Congested"
    
    Note over Caregiver,Patient: Caregiver phone is on 'Do Not Disturb' — no immediate response.

    Note over Patient,Patch: 02:46 AM — 20 minutes unresolved with severe CO2 rise (60 mmHg, >30% baseline)
    Patch->>Patch: State = RED (Layer 2 Critical Emergency)
    Patch->>Patient: Continuous 85 dB Piezo Siren + Urgent Strobe
    Patch->>App: Critical Escalation Packet (GPS + Vitals)
    App->>Caregiver: Urgent SMS + Continuous Phone Ringing Alarm
    App->>App: Start 5-minute Emergency Dispatch Timer

    Note over Caregiver,Patient: 02:48 AM — Caregiver awakes, enters room, presses ACK button
    Caregiver->>Patch: Press Acknowledge Button
    Patch->>App: Alert Acknowledged (Emergency Call Aborted)
    Patch->>Caregiver: Caregiver elevates patient, performs active huff coughing & suction
    
    Note over Patient,Patch: 02:55 AM — Airway cleared, ventilation normalized
    Patch->>Patch: Rhonchi energy ratio < 0.15, CO2 drops back to 44 mmHg
    Patch->>Patch: State transitions back to GREEN. Crisis averted without ICU admission.
```

---

## 4. Alert Arbiter State Machine

The arbitration logic is deterministic, prioritizing patient safety while eliminating alarm fatigue:

```mermaid
stateDiagram-v2
    [*] --> GREEN : Power On & 30-min Calibration

    state GREEN {
        [*] --> BaselineMonitoring
        BaselineMonitoring: All vitals normal
        BaselineMonitoring: CO2 within ±10% baseline
        BaselineMonitoring: Rhonchi score < 0.35
    }

    state AMBER_LAYER_0 {
        [*] --> SputumDetected
        SputumDetected: Rhonchi >= 3 min sustained
        SputumDetected: Local haptic pulse + OLED text
        SputumDetected: Patient-only prompt
    }

    state YELLOW_LAYER_1 {
        [*] --> CO2Rising
        CO2Rising: Rolling 5-min CO2 >= 15% above baseline
        CO2Rising: Sustained >= 10 min
        CO2Rising: BLE Push to caregiver app
    }

    state ORANGE_LAYER_1_0 {
        [*] --> DualWarning
        DualWarning: Sustained Rhonchi AND CO2 >= 15%
        DualWarning: Urgent caregiver chime
        DualWarning: Airway obstruction active
    }

    state RED_LAYER_2 {
        [*] --> CriticalEmergency
        CriticalEmergency: CO2 > 30% baseline OR Layer 1 unresolved > 20 min
        CriticalEmergency: Continuous 85 dB buzzer
        CriticalEmergency: Urgent SMS to all registered contacts
        CriticalEmergency: 5-minute countdown to Emergency 108 Dispatch
    }

    GREEN --> AMBER_LAYER_0 : Rhonchi sustained >= 3 min
    GREEN --> YELLOW_LAYER_1 : CO2 >= 15% above baseline for >= 10 min
    
    AMBER_LAYER_0 --> GREEN : Airway cleared (rhonchi drops < 2 min)
    AMBER_LAYER_0 --> ORANGE_LAYER_1_0 : CO2 rises >= 15% above baseline
    
    YELLOW_LAYER_1 --> GREEN : CO2 returns to baseline (< 10%)
    YELLOW_LAYER_1 --> ORANGE_LAYER_1_0 : Rhonchi detected >= 3 min
    YELLOW_LAYER_1 --> RED_LAYER_2 : CO2 > 30% OR unresolved > 20 min

    ORANGE_LAYER_1_0 --> RED_LAYER_2 : CO2 > 30% OR unresolved > 20 min
    ORANGE_LAYER_1_0 --> AMBER_LAYER_0 : CO2 normalized, rhonchi remains
    ORANGE_LAYER_1_0 --> YELLOW_LAYER_1 : Rhonchi cleared, CO2 remains elevated
    ORANGE_LAYER_1_0 --> GREEN : Both rhonchi and CO2 resolved

    RED_LAYER_2 --> GREEN : ACK button pressed AND CO2 < 15% above baseline
```

---

## 5. Hardware Specification Table

| Subsystem | Component Specification | Operating Parameters | Justification / Engineering Rationale |
|---|---|---|---|
| **Acoustic Sensor** | Knowles SPH0645LM4H or TDK ICS-43434 MEMS | 50 Hz – 1000 Hz, I2S Digital output, 65 dBA SNR | Captures bronchial rhonchi (100–300 Hz) with direct skin contact coupling while resisting airborne noise. |
| **CO₂ Sensing Engine** | Solid-state NDIR / transcutaneous optical module | 20 – 100 mmHg dynamic range, ±2 mmHg resolution | Tracks cutaneous capillary $P_{\text{tc}}\text{CO}_2$ equilibrium without arterial blood draws. |
| **Motion & Artefact IMU**| STMicroelectronics LIS2DW12 3-axis accelerometer | Low-power mode (3 µA @ 12.5 Hz ODR) | Detects body rolling, chest motion, and vocal cords vibration to gate out speech and movement artefacts. |
| **Microcontroller (MCU)**| Nordic Semiconductor nRF5340 / STM32WB55 (ARM Cortex-M4) | 64 MHz, DSP FPU instruction set, < 8 mW active | Executes on-device Goertzel/FFT band energy ratios and Kalman filtering without cloud dependency. |
| **Wireless Interface** | Bluetooth 5.2 Low Energy (integrated) | 2.4 GHz, +4 dBm TX power, range 15m | Low duty-cycle packet transmission to bedside phone/hub. |
| **Local Display** | 0.96-inch Monochrome PMOLED (SSD1306) | 128 × 64 pixels, SPI interface, < 15 mA @ full white | Instant bedside visual instructions in vernacular languages (English / Hindi). |
| **Haptic Actuator** | Linear Resonant Actuator (LRA) 10 mm | 170 Hz resonant frequency, 1.5 G peak acceleration | Gentle tactile alert capable of waking patient without disturbing household. |
| **Audio Buzzer** | Miniature SMD Piezoelectric Buzzer | 85 dB @ 10 cm, 2.7 kHz resonant frequency | Fail-safe loud acoustic alarm reserved exclusively for Layer 2 emergency escalation. |
| **Power Source** | Medical-grade Li-Polymer Rechargeable Cell | 3.7 V, 1400 mAh, Qi wireless charging | Provides > 24 hours of continuous multi-sensor operation between charges. |
| **Enclosure** | Biocompatible Medical Silicone & Polycarbonate (IP67) | Weight: ~48g, Dimensions: 62 × 42 × 12 mm | Hypoallergenic adhesive patch worn over the manubrium sterni / upper anterior chest. |

---

## 6. False-Alarm Mitigation Strategy

In home healthcare, false alarms lead directly to alarm fatigue and device abandonment. PulmoWarn employs a multi-tiered mitigation protocol:

1. **Motion & Speech Artefact Gating**:
   - The 3-axis accelerometer continuously evaluates chest wall activity. If gross motor displacement (e.g., tossing in bed) or high-frequency vocal cord resonance (>300 Hz accompanied by IMU energy) is detected, the acoustic analyzer temporarily suspends accumulation for 15 seconds.
2. **Adaptive Ambient Noise-Floor Calibration**:
   - The system computes the spectral ratio $\frac{E_{100-300\text{Hz}}}{E_{\text{total}}}$. Broadband ambient noises (fans, traffic, street noise) increase total spectral energy evenly across frequencies, automatically lowering the ratio below the rhonchi trigger threshold ($0.35$).
3. **Temporal Persistence Rule ($\ge 3$ Minutes)**:
   - Isolated coughs, clearing of the throat, or snoring create transient spectral spikes lasting 0.5–3 seconds. PulmoWarn requires rhonchi energy to remain consistently above threshold for $\ge 18$ consecutive 10-second analysis frames ($\ge 3$ minutes) before tripping Layer 0.
4. **Personalized 30-Minute Baseline Calibration**:
   - During the first 30 minutes of wear after bedtime settling, the device measures the patient's resting $P_{\text{tc}}\text{CO}_2$. All escalation triggers ($\ge 15\%$, $> 30\%$) are calculated relative to this personal baseline rather than population averages.

---

## 7. Data Privacy, Storage & Edge Architecture

- **100% On-Device DSP**: Raw acoustic waveforms from the MEMS microphone are held strictly in circular volatile RAM for FFT processing. **No raw audio is ever recorded, stored to flash memory, or transmitted over BLE/Internet.**
- **Telemetry Minimalism**: Only computed numerical metadata (Rhonchi Index, Smoothed CO₂ mmHg, Battery, Alert Status) is streamed via encrypted BLE.
- **Offline First**: All alert thresholds, state transitions, and buzzer actuations function autonomously even if the companion phone is powered off, out of battery, or disconnected from the internet.

---

## 8. Scalability & Public Health Integration (India Focus)

PulmoWarn is designed to align with the **National Health Mission (NHM)** and India's healthcare infrastructure:
- **Ayushman Arogya Mandirs (AAMs)**: Primary health centers can maintain loaner devices for newly diagnosed or recovering COPD patients during vulnerable winter months.
- **ASHA & ANM Community Health Worker Enablement**: Simple color-coded state indicators (Green / Amber / Yellow / Orange / Red) and vernacular audio prompts allow ASHA workers with basic digital literacy to monitor compliance and teach airway clearance techniques.
- **Tele-Consultation Integration (eSanjeevani)**: Layer 1 warnings generate standard HL7/FHIR telemetry bundles that can be forwarded to eSanjeevani physicians for tele-triage before recommending emergency hospitalization.

---

## 9. Regulatory Pathway (India CDSCO)

- **Medical Device Classification**: Regulated under CDSCO Medical Device Rules 2017 as **Class B / Class C** (active wearable monitoring device).
- **Standards Conformance**:
  - **IEC 60601-1**: Basic safety and essential performance of medical electrical equipment.
  - **IEC 60601-1-2**: Electromagnetic compatibility (EMC).
  - **ISO 10993**: Biological evaluation of medical devices (skin contact irritation and sensitization).
  - **ISO 80601-2-55**: Particular requirements for respiratory gas monitors.
- **Clinical Investigation Strategy**: 2-stage clinical evaluation:
  1. Retrospective bench validation using the **ICBHI 2017 Respiratory Sound Database**.
  2. Institutional Ethics Committee (IEC) approved prospective pilot ($n = 30\text{--}40$) comparing PulmoWarn against bench arterial blood gas (ABG) and clinical polysomnography.
