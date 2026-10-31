#!/usr/bin/env python3
"""
PulmoWarn - Synthetic Respiratory Audio Generator
Generates benchmark 16-bit PCM WAV audio files labeled SYNTHETIC / FOR DEMO.

Outputs:
  data/sample/synthetic_normal_breath.wav  (Broadband white/pink noise 400-800Hz)
  data/sample/synthetic_rhonchi.wav        (Low-frequency turbulent rattle 120-220Hz)
  data/sample/synthetic_speech_artefact.wav(Formant speech bursts + transients)
"""

import os
import wave
import struct
import math
import random

SAMPLE_RATE = 4000  # 4 kHz sampling rate
DURATION_SEC = 10   # 10 second standard analysis frame

def write_wav(filename, samples, sample_rate=SAMPLE_RATE):
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with wave.open(filename, 'wb') as wav_file:
        wav_file.setnchannels(1)       # Mono
        wav_file.setsampwidth(2)       # 16-bit
        wav_file.setframerate(sample_rate)
        # Normalize to 16-bit integer range [-32767, 32767]
        max_val = max(abs(s) for s in samples) or 1.0
        scale = 32000.0 / max_val
        raw_bytes = bytearray()
        for s in samples:
            val = int(s * scale)
            val = max(-32767, min(32767, val))
            raw_bytes.extend(struct.pack('<h', val))
        wav_file.writeframes(raw_bytes)
    print(f"[OK] Generated SYNTHETIC benchmark audio: {filename}")

def generate_normal_breathing():
    """Generates synthetic normal vesicular breathing noise (dominant > 400 Hz)."""
    samples = []
    num_samples = SAMPLE_RATE * DURATION_SEC
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        # Breathing envelope (approx 12 breaths per min -> 5 sec per respiratory cycle)
        envelope = math.sin(2 * math.pi * 0.2 * t) ** 2
        # Higher-frequency noise component (simulating air turbulence in bronchioles)
        high_noise = (random.random() * 2 - 1) * 0.8
        # Minimal low-frequency component (clean airway)
        low_noise = math.sin(2 * math.pi * 180 * t) * 0.05
        samples.append((high_noise + low_noise) * envelope)
    return samples

def generate_rhonchi():
    """Generates synthetic rhonchi sound: prominent low-frequency 100-300 Hz flutter."""
    samples = []
    num_samples = SAMPLE_RATE * DURATION_SEC
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        # Respiratory cycle envelope
        envelope = math.sin(2 * math.pi * 0.2 * t) ** 2
        # Dominant rhonchi tones (140 Hz fundamental + 280 Hz second harmonic + noise)
        f1 = math.sin(2 * math.pi * 140 * t) * 0.60
        f2 = math.sin(2 * math.pi * 220 * t) * 0.35
        flutter = math.sin(2 * math.pi * 35 * t) * 0.15 # amplitude modulation from wall flutter
        ambient = (random.random() * 2 - 1) * 0.15
        samples.append((f1 + f2 + flutter + ambient) * (envelope + 0.2))
    return samples

def generate_speech_artefact():
    """Generates synthetic speech burst (vocal cords + sharp stop transients)."""
    samples = []
    num_samples = SAMPLE_RATE * DURATION_SEC
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        # Periodic speech bursts (e.g., patient speaking for 3 seconds)
        in_speech = (2.0 <= t <= 5.0) or (7.0 <= t <= 8.5)
        if in_speech:
            voice_f0 = math.sin(2 * math.pi * 125 * t) * 0.4
            formant1 = math.sin(2 * math.pi * 500 * t) * 0.5
            formant2 = math.sin(2 * math.pi * 850 * t) * 0.3
            samples.append(voice_f0 + formant1 + formant2)
        else:
            samples.append((random.random() * 2 - 1) * 0.05)
    return samples

if __name__ == '__main__':
    base_dir = os.path.join(os.path.dirname(__file__), '..', 'data', 'sample')
    
    write_wav(os.path.join(base_dir, 'synthetic_normal_breath.wav'), generate_normal_breathing())
    write_wav(os.path.join(base_dir, 'synthetic_rhonchi.wav'), generate_rhonchi())
    write_wav(os.path.join(base_dir, 'synthetic_speech_artefact.wav'), generate_speech_artefact())
    print("\nAll benchmark waveforms labeled 'SYNTHETIC / FOR DEMO'.")
