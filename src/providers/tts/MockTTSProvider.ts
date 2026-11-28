import fs from "fs";
import path from "path";
import { ITTSProvider, TTSOptions, TTSResult } from "./types";
import { SubtitleWord } from "../../types";

/**
 * Creates a valid PCM WAV buffer (16-bit, 44.1kHz, Mono) with subtle audible tone or silence.
 */
function createWavBuffer(durationSeconds: number, frequency = 440): Buffer {
  const sampleRate = 44100;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const totalSamples = Math.floor(sampleRate * durationSeconds);
  const dataSize = totalSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF identifier
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);

  // fmt subchunk
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size for PCM
  buffer.writeUInt16LE(1, 20); // AudioFormat 1 = PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);

  // data subchunk
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  // Generate very soft, gentle sine wave tone (almost silence, level 0.05) to simulate speech audio
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    // modulated amplitude
    const envelope = Math.sin(Math.PI * (i / totalSamples));
    const sample = Math.sin(2 * Math.PI * frequency * t) * 0.08 * envelope;
    const intSample = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
    buffer.writeInt16LE(intSample, 44 + i * 2);
  }

  return buffer;
}

export class MockTTSProvider implements ITTSProvider {
  name = "MockTTSProvider";

  async generateSpeech(text: string, options: TTSOptions): Promise<TTSResult> {
    const fps = options.fps || 30;
    // Estimate speech duration based on Japanese text character count at ~6.5 chars per sec (1.15x speed)
    const baseDuration = Math.max(2.5, text.length / 6.5);
    const durationInSeconds = Number(baseDuration.toFixed(2));
    const durationInFrames = Math.round(durationInSeconds * fps);

    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const wavBuffer = createWavBuffer(durationInSeconds, 380);
    fs.writeFileSync(options.outputFilePath, wavBuffer);

    // Calculate mock word timestamps for Karaoke subtitle synchronization
    const segments = text
      .split(/([、。！？\s]+)/)
      .filter((s) => s.trim().length > 0);

    const totalChars = segments.reduce((sum, seg) => sum + seg.length, 0);
    let currentFrame = 0;
    const words: SubtitleWord[] = [];

    for (const seg of segments) {
      const segRatio = seg.length / (totalChars || 1);
      const segFrames = Math.max(5, Math.round(durationInFrames * segRatio));
      words.push({
        word: seg,
        startFrame: currentFrame,
        endFrame: Math.min(durationInFrames, currentFrame + segFrames),
      });
      currentFrame += segFrames;
    }

    return {
      audioPath: options.outputFilePath,
      durationInSeconds,
      durationInFrames,
      words,
    };
  }
}
