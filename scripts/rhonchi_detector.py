#!/usr/bin/env python3
"""
PulmoWarn - Python Biomedical Signal Processing: Rhonchi Detector
Applies 100-300 Hz vs 50-1000 Hz Band-Energy Spectral Ratio on input WAV files.

Usage:
  python scripts/rhonchi_detector.py data/sample/synthetic_rhonchi.wav
  python scripts/rhonchi_detector.py <path_to_icbhi_or_wav_file>

Requirements:
  pip install numpy scipy
"""

import sys
import os

try:
    import numpy as np
    from scipy.io import wavfile
    from scipy.signal import spectrogram
except ImportError:
    print("[ERROR] Missing dependencies. Run: pip install numpy scipy")
    sys.exit(1)

RHONCHI_LOW_HZ = 100
RHONCHI_HIGH_HZ = 300
TOTAL_LOW_HZ = 50
TOTAL_HIGH_HZ = 1000
RATIO_THRESHOLD = 0.35
SUSTAINED_MIN_FRAMES = 18  # 18 * 10s = 180s (3 minutes)

def evaluate_audio_file(filepath):
    if not os.path.exists(filepath):
        print(f"[ERROR] File not found: {filepath}")
        sys.exit(1)

    sr, data = wavfile.read(filepath)
    # If stereo, convert to mono
    if len(data.shape) > 1:
        data = np.mean(data, axis=1)

    # Normalize to float [-1.0, 1.0]
    data = data.astype(np.float32)
    max_val = np.max(np.abs(data)) or 1.0
    data = data / max_val

    duration_sec = len(data) / sr
    print("=" * 60)
    print(" 🫁 PulmoWarn Acoustic Rhonchi Detector (Python DSP Engine)")
    print("=" * 60)
    print(f"File: {filepath}")
    print(f"Sample Rate: {sr} Hz | Duration: {duration_sec:.2f} s | Samples: {len(data)}")
    print(f"Rhonchi Band: {RHONCHI_LOW_HZ}–{RHONCHI_HIGH_HZ} Hz | Total Band: {TOTAL_LOW_HZ}–{TOTAL_HIGH_HZ} Hz")
    print(f"Threshold: {RATIO_THRESHOLD} | Sustained Rule: >= 3 min")
    print("-" * 60)

    # Segment into frames of ~10 seconds (or shorter if sample file is short)
    frame_len_sec = min(10.0, max(2.0, duration_sec))
    frame_samples = int(frame_len_sec * sr)
    num_frames = max(1, int(len(data) // frame_samples))

    consecutive_above_thresh = 0
    alert_fired = False

    for f_idx in range(num_frames):
        start = f_idx * frame_samples
        end = start + frame_samples
        frame = data[start:end]

        # Compute power spectral density using Welch/FFT
        nperseg = min(1024, len(frame))
        freqs, times, Sxx = spectrogram(frame, fs=sr, nperseg=nperseg, noverlap=nperseg//2)
        psd = np.mean(Sxx, axis=1)

        # Total energy in 50–1000 Hz
        total_idx = np.where((freqs >= TOTAL_LOW_HZ) & (freqs <= TOTAL_HIGH_HZ))[0]
        total_energy = np.sum(psd[total_idx])

        # Rhonchi energy in 100–300 Hz
        rhonchi_idx = np.where((freqs >= RHONCHI_LOW_HZ) & (freqs <= RHONCHI_HIGH_HZ))[0]
        rhonchi_energy = np.sum(psd[rhonchi_idx])

        ratio = rhonchi_energy / total_energy if total_energy > 1e-9 else 0.0

        # Confidence (0 to 1)
        if ratio >= RATIO_THRESHOLD:
            confidence = min(1.0, 0.5 + ((ratio - RATIO_THRESHOLD) / (1.0 - RATIO_THRESHOLD)) * 0.5)
            consecutive_above_thresh += 1
        else:
            confidence = max(0.0, (ratio / RATIO_THRESHOLD) * 0.45)
            consecutive_above_thresh = max(0, consecutive_above_thresh - 1)

        status_tag = "🔴 RHONCHI DETECTED" if ratio >= RATIO_THRESHOLD else "🟢 NORMAL"
        print(f"Frame {f_idx+1:02d} [{f_idx*frame_len_sec:.1f}s–{(f_idx+1)*frame_len_sec:.1f}s]: "
              f"Ratio = {ratio:.3f} | Confidence = {confidence*100:5.1f}% | {status_tag}")

    # Check alert decision
    # If file was a short synthetic test (10s), evaluate whether frame tripped threshold
    if duration_sec <= 15:
        if ratio >= RATIO_THRESHOLD:
            print("\n[ALERT SIMULATION]: Rhonchi detected in test frame. In continuous wear, sustained >= 3 min triggers Layer 0 Amber.")
        else:
            print("\n[ALERT SIMULATION]: Normal acoustic breathing profile. Layer 0 remains silent.")
    else:
        if consecutive_above_thresh >= SUSTAINED_MIN_FRAMES:
            print("\n🚨 [ALERT FIRED]: >= 3 minutes sustained rhonchi confirmed! Layer 0 Amber Triggered.")
        else:
            print("\n[NORMAL]: No sustained rhonchi. System normal.")
    print("=" * 60)

if __name__ == '__main__':
    default_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'sample', 'synthetic_rhonchi.wav')
    target = sys.argv[1] if len(sys.argv) > 1 else default_path
    evaluate_audio_file(target)
