# 🧪 Benchmark Respiratory Acoustic & CO₂ Data

> **Notice**: All audio and numerical traces bundled in this directory are **SYNTHETIC / FOR DEMO**. In strict compliance with medical ethics and privacy regulations, no real patient auscultation records or identifiable health records are distributed in this repository.

---

## 1. Synthetic Sample Waveforms
Run `python scripts/generate_sample_audio.py` to generate the following synthetic reference WAV files:

1. `data/sample/synthetic_normal_breath.wav`
   - Simulated tracheal/vesicular airflow noise with broad high-frequency spectrum (400–900 Hz) and minimal energy in the 100–300 Hz band.
2. `data/sample/synthetic_rhonchi.wav`
   - Continuous low-frequency turbulent oscillation (120–240 Hz fundamental + harmonics) modeling bronchial mucus plugging and airway wall flutter.
3. `data/sample/synthetic_speech_artefact.wav`
   - Vocal formant bursts (200–800 Hz) with rapid amplitude transients, demonstrating the IMU/acoustic speech suppression gate.

---

## 2. Real Clinical Validation: ICBHI 2017 Benchmark Instructions
For rigorous academic and clinical validation, algorithms must be tested against the **ICBHI 2017 Respiratory Sound Database**:

- **Database Citation**:
  Rocha, B. M., et al. (2019). *An open access database for the evaluation of respiratory sound classification algorithms*. Physiological Measurement, 40(3), 035001.
- **Description**: 5.5 hours of respiratory audio (920 recordings across 126 patients) annotated by expert pulmonologists for wheezes, crackles, and continuous adventitious sounds.
- **Download Instructions**:
  1. Access the official repository: [ICBHI 2017 Challenge on PhysioNet / Kaggle](https://www.kaggle.com/datasets/vbookshelf/respiratory-sound-database) or [Kaggle ICBHI Database](https://www.kaggle.com/).
  2. Download and unpack `.wav` and `.txt` annotation files into an external folder: `data/icbhi2017/`.
  3. Run `python scripts/rhonchi_detector.py data/icbhi2017/<sample_file>.wav` to evaluate per-frame performance.

---

## 3. Synthetic Transcutaneous CO₂ Time-Series (`co2_scenarios.csv`)
The CSV file `co2_scenarios.csv` contains synthetic 30-second epoch time-series modeling three distinct nocturnal trajectories:
- **Scenario A (Stable Baseline)**: Normal physiological sleep variation (41–43 mmHg).
- **Scenario B (Cleared Rhonchi)**: Mucus accumulation at minute 11, Layer 0 alert at minute 14, successful patient airway clearance (huff coughing) at minute 17, CO₂ stays within normal limits (42–44 mmHg).
- **Scenario C (Severe Deterioration)**: Unresolved sputum blockage progressing to alveolar hypoventilation, crossing +15% at minute 26 (Layer 1/Orange), and exceeding 30% baseline (>55 mmHg) at minute 47 (Layer 2 Red Critical).
