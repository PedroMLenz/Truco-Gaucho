/**
 * Generates silent WAV placeholders in src/assets/audio/.
 * Run once: node scripts/generate-sounds.js
 * Then replace with real audio files.
 */
const fs   = require('fs');
const path = require('path');

function silentWav(durationMs = 400) {
  const sampleRate   = 44100;
  const numSamples   = Math.floor(sampleRate * durationMs / 1000);
  const numChannels  = 1;
  const bitsPerSample = 16;
  const byteRate     = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign   = numChannels * (bitsPerSample / 8);
  const dataSize     = numSamples * blockAlign;
  const buf          = Buffer.alloc(44 + dataSize, 0);

  buf.write('RIFF', 0);               buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);              buf.writeUInt32LE(16,            16);
  buf.writeUInt16LE(1,   20);         // PCM
  buf.writeUInt16LE(numChannels, 22); buf.writeUInt32LE(sampleRate,   24);
  buf.writeUInt32LE(byteRate,    28); buf.writeUInt16LE(blockAlign,   32);
  buf.writeUInt16LE(bitsPerSample, 34);
  buf.write('data', 36);              buf.writeUInt32LE(dataSize,     40);
  // audio data stays zeroed = silence

  return buf;
}

const outDir = path.join(__dirname, '..', 'src', 'assets', 'audio');
fs.mkdirSync(outDir, { recursive: true });

const files = [
  'card_play',
  'truco', 'retruco', 'vale_quatro', 'vale_seis',
  'envido', 'real_envido', 'falta_envido',
  'win', 'lose',
];

files.forEach(name => {
  const dest = path.join(outDir, `${name}.wav`);
  if (fs.existsSync(dest)) {
    console.log(`  skip (exists): ${name}.wav`);
  } else {
    fs.writeFileSync(dest, silentWav(400));
    console.log(`  created:       ${name}.wav`);
  }
});

console.log('\nDone. Replace .wav files with real audio for production.');
