import fs from "fs";
import path from "path";

function createWavFile(
  filePath: string,
  durationSeconds: number,
  generator: (t: number, sampleIndex: number, totalSamples: number) => number,
  sampleRate = 44100
) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const numChannels = 2; // Stereo
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const totalSamples = Math.floor(sampleRate * durationSeconds);
  const dataSize = totalSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);

  // fmt chunk
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);

  // data chunk
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const s = Math.max(-1, Math.min(1, generator(t, i, totalSamples)));
    const intSample = Math.floor(s * 32767);
    buffer.writeInt16LE(intSample, offset); // Left
    buffer.writeInt16LE(intSample, offset + 2); // Right
    offset += 4;
  }

  fs.writeFileSync(filePath, buffer);
  console.log(`Generated: ${filePath} (${durationSeconds}s)`);
}

// 1. Synthesize 32-second K-pop Electro/Future Pop BGM (BPM ~128)
function synthBgm(t: number): number {
  const bpm = 126;
  const beat = (t * (bpm / 60)) % 1;
  const beatIndex = Math.floor(t * (bpm / 60));

  // Kick on beats 0, 1, 2, 3
  const kickEnv = Math.exp(-beat * 14);
  const kick = Math.sin(2 * Math.PI * (55 + 80 * kickEnv) * t) * kickEnv * 0.45;

  // Snare on 2nd and 4th beats
  const isSnare = beatIndex % 2 === 1;
  const snareEnv = isSnare ? Math.exp(-beat * 18) : 0;
  const noise = (Math.random() * 2 - 1) * 0.15;
  const snare = (Math.sin(2 * Math.PI * 180 * t) + noise) * snareEnv * 0.35;

  // Synth Arp / Bassline (Future pop chords: Am - F - C - G)
  const chordNotes = [
    [220, 261, 330], // Am
    [174, 220, 261], // F
    [261, 330, 392], // C
    [196, 246, 293], // G
  ];
  const chordIdx = Math.floor(beatIndex / 4) % 4;
  const notes = chordNotes[chordIdx];
  const subBeat = Math.floor(beat * 4) % 3;
  const freq = notes[subBeat];
  const synthEnv = Math.exp(-((beat * 4) % 1) * 6);
  const synth = (Math.sin(2 * Math.PI * freq * t) + 0.3 * Math.sin(2 * Math.PI * freq * 2 * t)) * synthEnv * 0.15;

  return (kick + snare + synth) * 0.5;
}

// 2. Synthesize SFX
function synthPop(t: number): number {
  const env = Math.exp(-t * 28);
  return Math.sin(2 * Math.PI * (880 + 300 * env) * t) * env * 0.7;
}

function synthWhoosh(t: number): number {
  const env = Math.sin(Math.PI * (t / 0.5));
  const noise = Math.random() * 2 - 1;
  return noise * env * 0.4;
}

function synthImpact(t: number): number {
  const env = Math.exp(-t * 7);
  const bass = Math.sin(2 * Math.PI * (90 * Math.exp(-t * 5)) * t);
  const sub = Math.sin(2 * Math.PI * 45 * t);
  return (bass * 0.7 + sub * 0.3) * env * 0.8;
}

function synthBassHit(t: number): number {
  const env = Math.exp(-t * 8);
  return Math.sin(2 * Math.PI * 65 * t) * env * 0.75;
}

function synthClick(t: number): number {
  const env = Math.exp(-t * 80);
  return (Math.sin(2 * Math.PI * 2400 * t) + (Math.random() * 2 - 1) * 0.4) * env * 0.6;
}

function synthSparkle(t: number): number {
  const env = Math.exp(-t * 8);
  const chime1 = Math.sin(2 * Math.PI * 1760 * t);
  const chime2 = Math.sin(2 * Math.PI * 2637 * t);
  const chime3 = Math.sin(2 * Math.PI * 3520 * t);
  return (chime1 + chime2 + chime3) * 0.33 * env * 0.6;
}

// Main execution
const baseDirs = [
  path.resolve(__dirname, "../public/assets"),
  path.resolve(__dirname, "../assets"),
];

for (const dir of baseDirs) {
  createWavFile(path.join(dir, "bgm/kpop-future-pop.wav"), 32, synthBgm);
  createWavFile(path.join(dir, "sfx/pop.wav"), 0.3, synthPop);
  createWavFile(path.join(dir, "sfx/whoosh.wav"), 0.5, synthWhoosh);
  createWavFile(path.join(dir, "sfx/impact.wav"), 1.2, synthImpact);
  createWavFile(path.join(dir, "sfx/bass-hit.wav"), 0.8, synthBassHit);
  createWavFile(path.join(dir, "sfx/click.wav"), 0.15, synthClick);
  createWavFile(path.join(dir, "sfx/sparkle.wav"), 0.8, synthSparkle);
}

console.log("All audio assets synthesized successfully.");
