/**
 * Node.js Synthetic Audio Generator
 * Generates valid 16-bit PCM WAV files labeled SYNTHETIC / FOR DEMO.
 */
import fs from 'fs';
import path from 'path';

const SAMPLE_RATE = 4000;
const DURATION_SEC = 10;
const NUM_SAMPLES = SAMPLE_RATE * DURATION_SEC;

function createWavBuffer(samples, sampleRate = SAMPLE_RATE) {
  const byteRate = sampleRate * 2; // 16-bit mono = 2 bytes per sample
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF chunk descriptor
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt sub-chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);          // Subchunk1Size (16 for PCM)
  buffer.writeUInt16LE(1, 20);           // AudioFormat (1 for PCM)
  buffer.writeUInt16LE(1, 22);           // NumChannels (1 = Mono)
  buffer.writeUInt32LE(sampleRate, 24);  // SampleRate
  buffer.writeUInt32LE(byteRate, 28);    // ByteRate
  buffer.writeUInt16LE(2, 32);           // BlockAlign
  buffer.writeUInt16LE(16, 34);          // BitsPerSample

  // data sub-chunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  // Normalize samples
  let maxVal = 0;
  for (let i = 0; i < samples.length; i++) {
    const abs = Math.abs(samples[i]);
    if (abs > maxVal) maxVal = abs;
  }
  const scale = maxVal > 0 ? 32000 / maxVal : 1;

  for (let i = 0; i < samples.length; i++) {
    let intVal = Math.floor(samples[i] * scale);
    intVal = Math.max(-32767, Math.min(32767, intVal));
    buffer.writeInt16LE(intVal, 44 + i * 2);
  }

  return buffer;
}

function generateNormal() {
  const samples = new Float32Array(NUM_SAMPLES);
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    const envelope = Math.pow(Math.sin(2 * Math.PI * 0.2 * t), 2);
    const highNoise = (Math.random() * 2 - 1) * 0.8;
    const lowNoise = Math.sin(2 * Math.PI * 180 * t) * 0.05;
    samples[i] = (highNoise + lowNoise) * envelope;
  }
  return samples;
}

function generateRhonchi() {
  const samples = new Float32Array(NUM_SAMPLES);
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    const envelope = Math.pow(Math.sin(2 * Math.PI * 0.2 * t), 2);
    const f1 = Math.sin(2 * Math.PI * 140 * t) * 0.60;
    const f2 = Math.sin(2 * Math.PI * 220 * t) * 0.35;
    const flutter = Math.sin(2 * Math.PI * 35 * t) * 0.15;
    const ambient = (Math.random() * 2 - 1) * 0.15;
    samples[i] = (f1 + f2 + flutter + ambient) * (envelope + 0.2);
  }
  return samples;
}

function generateSpeech() {
  const samples = new Float32Array(NUM_SAMPLES);
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    const inSpeech = (t >= 2.0 && t <= 5.0) || (t >= 7.0 && t <= 8.5);
    if (inSpeech) {
      const voiceF0 = Math.sin(2 * Math.PI * 125 * t) * 0.4;
      const formant1 = Math.sin(2 * Math.PI * 500 * t) * 0.5;
      const formant2 = Math.sin(2 * Math.PI * 850 * t) * 0.3;
      samples[i] = voiceF0 + formant1 + formant2;
    } else {
      samples[i] = (Math.random() * 2 - 1) * 0.05;
    }
  }
  return samples;
}

const outDir = path.resolve('data/sample');
fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(path.join(outDir, 'synthetic_normal_breath.wav'), createWavBuffer(generateNormal()));
fs.writeFileSync(path.join(outDir, 'synthetic_rhonchi.wav'), createWavBuffer(generateRhonchi()));
fs.writeFileSync(path.join(outDir, 'synthetic_speech_artefact.wav'), createWavBuffer(generateSpeech()));

console.log('Successfully generated SYNTHETIC benchmark WAVs into data/sample/');
