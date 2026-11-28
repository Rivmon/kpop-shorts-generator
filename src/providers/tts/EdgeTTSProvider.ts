import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import {
  ITTSProvider,
  TTSOptions,
  TTSResult,
  applyPronunciationMap,
} from "./types";

const execFileAsync = promisify(execFile);

/**
 * Free TTS provider backed by Microsoft Edge's speech service via the
 * `edge-tts` Python package (`python -m edge_tts`). No API key, no credits.
 *
 * Default voice: ja-JP-NanamiNeural (bright, young female Japanese voice).
 * Override with the EDGE_TTS_VOICE env var or TTSOptions.voiceId.
 * Requires: Python with `pip install edge-tts`, plus an ffmpeg binary
 * (falls back to the one bundled with Remotion's compositor package).
 */
export class EdgeTTSProvider implements ITTSProvider {
  name = "EdgeTTSProvider";

  private resolveFfmpeg(): string {
    if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
    const root = process.cwd();
    const candidates = [
      path.join(root, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"),
      path.join(root, "node_modules", "@remotion", "compositor-linux-x64-gnu", "ffmpeg"),
      path.join(root, "node_modules", "@remotion", "compositor-linux-x64-musl", "ffmpeg"),
      path.join(root, "node_modules", "@remotion", "compositor-darwin-x64", "ffmpeg"),
      path.join(root, "node_modules", "@remotion", "compositor-darwin-arm64", "ffmpeg"),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
    return "ffmpeg"; // last resort: PATH
  }

  async generateSpeech(text: string, options: TTSOptions): Promise<TTSResult> {
    const fps = options.fps || 30;
    const voice = options.voiceId || process.env.EDGE_TTS_VOICE || "ja-JP-NanamiNeural";
    const speed = options.speed || 1.12;
    const ratePct = Math.round((speed - 1) * 100);
    const rate = `${ratePct >= 0 ? "+" : ""}${ratePct}%`;

    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const spokenText = applyPronunciationMap(text, options.pronunciation);
    const mp3Path = options.outputFilePath.replace(/\.[^.]+$/, ".edge.mp3");
    console.log(`    [Edge TTS] Synthesizing speech with voice: "${voice}" rate ${rate} (${spokenText.slice(0, 30)}...)`);

    // 1) Synthesize MP3 with edge-tts
    const python = process.env.PYTHON_BIN || "python";
    await execFileAsync(
      python,
      ["-m", "edge_tts", "--voice", voice, "--rate", rate, "--text", spokenText, "--write-media", mp3Path],
      { timeout: 120000 }
    );

    // 2) Convert to WAV 24kHz 16-bit mono (same format the OpenAI provider produces)
    const ffmpeg = this.resolveFfmpeg();
    await execFileAsync(
      ffmpeg,
      ["-v", "error", "-i", mp3Path, "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", options.outputFilePath, "-y"],
      { timeout: 120000 }
    );
    fs.rmSync(mp3Path, { force: true });

    // 3) Duration from WAV data size (24000 Hz * 1 channel * 2 bytes = 48000 bytes/sec)
    let durationInSeconds = Math.max(2.5, text.length / 6.5);
    const size = fs.statSync(options.outputFilePath).size;
    if (size > 44) {
      const calculatedSec = (size - 44) / 48000;
      if (calculatedSec > 1) {
        durationInSeconds = Number(calculatedSec.toFixed(2));
      }
    }

    return {
      audioPath: options.outputFilePath,
      durationInSeconds,
      durationInFrames: Math.round(durationInSeconds * fps),
    };
  }
}
