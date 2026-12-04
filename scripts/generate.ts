import { Command } from "commander";
import path from "path";
import fs from "fs";
import { getLLMProvider } from "../src/providers/llm";
import { getTTSProvider } from "../src/providers/tts";
import { getImageProvider } from "../src/providers/image";
import { fetchNewsFromUrl, readNewsFromFile } from "../src/services/news";
import { createShortsScript } from "../src/services/script";
import { verifyNewsArticle } from "../src/services/factcheck";
import { prepareAudioMix } from "../src/services/audio";
import { splitJapaneseIntoWords } from "../src/services/subtitle";
import { renderShortsVideo } from "../src/services/render";
import { loadStyleConfig, loadVoiceConfig, peekRotationVoice, commitRotationVoice } from "../src/services/config";
import { CompositionProps, SceneScript, ShortsScript, TemplateType, VideoFormat } from "../src/types";

const program = new Command();

program
  .name("kpop-shorts-generator")
  .description("End-to-End AI K-Pop Shorts Video Generator")
  .option("-u, --url <url>", "News article URL to process")
  .option("-i, --input <filePath>", "JSON file with news content")
  .option("-s, --script <filePath>", "JSON file with a ready-made ShortsScript (skips news ingest, LLM script generation & fact check)")
  .option("-f, --format <format>", "Video format: shorts (9:16 1080x1920) or longform (16:9 1920x1080)")
  .option("-t, --template <template>", "Template override (concert, comeback, breaking-news, etc.)")
  .option("-o, --output <filename>", "Output MP4 file path", "output/shorts.mp4")
  .option("-j, --job <jobId>", "Isolated job ID/slug for parallel rendering (defaults to output filename stem)")
  .option("--skip-render", "Generate assets and script only without rendering MP4")
  .option("--mock", "Force mock providers (runs completely offline without API keys)")
  .parse(process.argv);

const options = program.opts();

async function main() {
  console.log("=================================================");
  console.log("🎵 K-POP Shorts Video Generator Starting...");
  console.log("=================================================");

  const rootDir = path.resolve(__dirname, "..");
  const rawOut = options.output || "output/shorts.mp4";
  const jobSlug = (options.job || path.basename(rawOut, path.extname(rawOut)) || "shorts")
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  const publicTempDir = path.join(rootDir, "public/temp", jobSlug);
  const tempDir = path.join(rootDir, "temp");
  const jobTempDir = path.join(tempDir, jobSlug);
  const outputDir = path.join(rootDir, "output");

  if (!fs.existsSync(publicTempDir)) fs.mkdirSync(publicTempDir, { recursive: true });
  if (!fs.existsSync(jobTempDir)) fs.mkdirSync(jobTempDir, { recursive: true });
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  console.log(`[Job] Isolated workspace slug: ${jobSlug}`);

  const styleConfig = loadStyleConfig();
  const voiceConfig = loadVoiceConfig();
  const fps = styleConfig.video.fps || 30;

  // In --script mode the script is supplied from outside, so the LLM-related
  // mock fallback does not apply; only an explicit --mock forces mock providers.
  const forceMock = options.script
    ? !!options.mock
    : options.mock || (!process.env.OPENAI_API_KEY && !options.url);

  console.log(`[Config] Video: ${styleConfig.video.width}x${styleConfig.video.height} @ ${fps}fps`);
  console.log(`[Config] Mode: ${forceMock ? "Offline / Mock Providers" : "Live API Providers"}`);

  let script: ShortsScript;

  if (options.script) {
    // 1+2. Ready-made script supplied from outside (e.g. by the channel's
    // automation agent): news ingest, LLM generation and fact check are
    // skipped — verification is the supplier's responsibility and the
    // report travels inside the script JSON as `factCheck`.
    console.log(`[1/6] ⏭️ Script mode — news ingest skipped`);
    console.log(`[2/6] 📜 Loading ready-made script from: ${options.script}`);
    const raw = fs.readFileSync(path.resolve(process.cwd(), options.script), "utf-8");
    script = JSON.parse(raw) as ShortsScript;
    if (!script.headline || !script.hook || !Array.isArray(script.scenes) || !script.ending) {
      throw new Error("Invalid script file: headline, hook, scenes[] and ending are required");
    }
    if (options.template) {
      script.template = options.template as TemplateType;
    }
    console.log(`[Script] Headline: "${script.headline}"`);
    console.log(`[Script] Template: ${script.template}`);
    console.log(
      `[FactCheck] ${script.factCheck ? `Verified: ${script.factCheck.isVerified} (Confidence: ${(script.factCheck.confidenceScore * 100).toFixed(0)}%)` : "Not included in script file (verified upstream)"}`
    );
  } else {
    // 1. Ingest News
    let newsTitle = "K-POP World Tour Concert Announcement";
    let newsContent = "";
    let sourceUrl = options.url;

    if (options.input) {
      console.log(`[1/6] 📰 Reading news from input file: ${options.input}`);
      const scraped = readNewsFromFile(path.resolve(process.cwd(), options.input));
      newsTitle = scraped.title;
      newsContent = scraped.content;
      sourceUrl = scraped.url || sourceUrl;
    } else if (options.url) {
      console.log(`[1/6] 🌐 Fetching news from URL: ${options.url}`);
      try {
        const scraped = await fetchNewsFromUrl(options.url);
        newsTitle = scraped.title;
        newsContent = scraped.content;
      } catch (e: any) {
        console.warn(`[News] Scrape failed (${e.message}), falling back to sample content.`);
        newsContent = "K-POP Global Concert world tour announcement in Tokyo Dome.";
      }
    } else {
      console.log("[1/6] 📰 Using sample news data (No --url or --input specified)...");
      const samplePath = path.join(rootDir, "examples/sample-news.json");
      if (fs.existsSync(samplePath)) {
        const sample = readNewsFromFile(samplePath);
        newsTitle = sample.title;
        newsContent = sample.content;
        sourceUrl = sample.url;
      }
    }

    // 2. LLM Script Generation & Fact Checking
    const llmProvider = getLLMProvider(forceMock);
    console.log(`[2/6] 🤖 Generating Japanese Shorts Script with [${llmProvider.name}]...`);

    const requestedTemplate = (options.template as TemplateType) || styleConfig.defaultTemplate;
    script = await createShortsScript(llmProvider, {
      articleText: `${newsTitle}\n\n${newsContent}`,
      url: sourceUrl,
      templateHint: requestedTemplate,
    });

    if (options.template) {
      script.template = options.template as TemplateType;
    }

    console.log(`[Script] Headline: "${script.headline}"`);
    console.log(`[Script] Template: ${script.template}`);

    // Fact check
    const factCheck = await verifyNewsArticle(llmProvider, newsContent, sourceUrl);
    script.factCheck = factCheck;
    console.log(`[FactCheck] Verified: ${factCheck.isVerified} (Confidence: ${(factCheck.confidenceScore * 100).toFixed(0)}%)`);
  }

  // 3. TTS Speech Generation
  const ttsProvider = getTTSProvider(voiceConfig.provider, forceMock);
  console.log(`[3/6] 🎙️ Synthesizing Japanese voice audio with [${ttsProvider.name}]...`);

  // Voice rotation (Ayaka <-> Suzu): one voice per video, picked once here so
  // every scene of this video (shorts or longform) uses the same voice. The
  // persisted state advances only after the first scene is actually
  // synthesized, so silent / pre-generated-audio runs do not consume a turn.
  // An ELEVENLABS_VOICE_ID env override (applied in loadVoiceConfig) wins
  // over the rotation.
  const rotationPick =
    voiceConfig.provider === "elevenlabs" && !process.env.ELEVENLABS_VOICE_ID
      ? peekRotationVoice(voiceConfig)
      : null;
  const runVoiceId = rotationPick?.voiceId ?? voiceConfig.elevenlabs?.voiceId;
  let rotationCommitted = false;
  if (rotationPick) {
    console.log(`[Voice] Rotation pick: ${rotationPick.name} (${rotationPick.voiceId})`);
  }

  const allScenes: SceneScript[] = [
    script.hook,
    ...script.scenes,
    script.ending,
  ];

  const videoFormat: VideoFormat = (options.format as VideoFormat) || script.format || "shorts";
  const scriptLanguage = script.language || "ja";
  if (videoFormat === "longform") {
    styleConfig.video.width = 1920;
    styleConfig.video.height = 1080;
  }
  console.log(`[Config] Format: ${videoFormat} (${styleConfig.video.width}x${styleConfig.video.height})`);

  let totalFrames = 0;
  for (let i = 0; i < allScenes.length; i++) {
    const scene = allScenes[i];
    const spokenText = scene.narration || scene.japaneseText || "";
    const audioFileName = `scene-${i}-${scene.id}.wav`;
    const audioFilePath = path.join(publicTempDir, audioFileName);

    const existingAudio = scene.audioPath
      ? path.resolve(process.cwd(), scene.audioPath)
      : null;

    if (existingAudio && fs.existsSync(existingAudio)) {
      if (path.resolve(existingAudio) !== path.resolve(audioFilePath)) {
        fs.copyFileSync(existingAudio, audioFilePath);
      }
      const statSize = fs.statSync(audioFilePath).size;
      const wavSec = statSize > 44 ? (statSize - 44) / 48000 : 0;
      const durationSec = scene.durationInSeconds || (wavSec > 0.5 ? Number(wavSec.toFixed(2)) : Math.max(2.5, spokenText.length / 6.5));
      scene.durationInSeconds = durationSec;
      scene.durationInFrames = scene.durationInFrames || Math.max(1, Math.round(durationSec * fps));
      scene.words = scene.words || splitJapaneseIntoWords(spokenText, scene.durationInFrames, scriptLanguage);
      console.log(`  - Scene [${scene.id}] (pre-generated audio): ${scene.durationInFrames} frames (${scene.durationInSeconds}s)`);
    } else if (!spokenText.trim()) {
      const durationSec = scene.durationInSeconds || 2.0;
      scene.durationInSeconds = durationSec;
      scene.durationInFrames = scene.durationInFrames || Math.round(durationSec * fps);
      console.log(`  - Scene [${scene.id}] (silent card): ${scene.durationInFrames} frames (${durationSec}s)`);
    } else {
      const ttsResult = await ttsProvider.generateSpeech(spokenText, {
        outputFilePath: audioFilePath,
        // Pass the voice ID that matches the active provider. (Passing the
        // Edge voice name to ElevenLabs made every call fail with 400 and
        // silently fall back to Edge.)
        voiceId:
          voiceConfig.provider === "edge"
            ? voiceConfig.edge?.voice
            : voiceConfig.provider === "elevenlabs"
              ? runVoiceId
              : undefined,
        speed: voiceConfig.speakingRate || 1.12,
        stability: voiceConfig.elevenlabs?.voiceSettings?.stability,
        similarityBoost: voiceConfig.elevenlabs?.voiceSettings?.similarity_boost,
        style: voiceConfig.elevenlabs?.voiceSettings?.style,
        pronunciation: voiceConfig.pronunciation,
        fps,
      });

      if (rotationPick && !rotationCommitted) {
        commitRotationVoice(voiceConfig, rotationPick.index);
        rotationCommitted = true;
      }

      scene.durationInSeconds = ttsResult.durationInSeconds;
      scene.durationInFrames = ttsResult.durationInFrames;
      scene.words = ttsResult.words || splitJapaneseIntoWords(spokenText, scene.durationInFrames, scriptLanguage);
      console.log(`  - Scene [${scene.id}]: ${scene.durationInFrames} frames (${scene.durationInSeconds}s)`);
    }

    // Save audio path relative to public/ for Remotion staticFile loading (skip if silent card)
    if (spokenText.trim() || (existingAudio && fs.existsSync(existingAudio))) {
      scene.audioPath = `temp/${jobSlug}/${audioFileName}`;
    }
    totalFrames += scene.durationInFrames;
  }

  // 4. Visual Assets Generation
  const imageProvider = getImageProvider(forceMock);
  console.log(`[4/6] 🎨 Preparing visual assets with [${imageProvider.name}]...`);

  const resolveVisualToScenePath = async (
    prompt: string,
    outFile: string,
    query?: string
  ): Promise<string> => {
    const resultPath = await imageProvider.generateImage(prompt, {
      outputFilePath: outFile,
      width: styleConfig.video.width,
      height: styleConfig.video.height,
      headline: script.headline,
      theme: script.template,
      artist: script.artist,
      imageQuery: query,
    });
    if (resultPath.endsWith(".svg") && fs.existsSync(resultPath)) {
      const svgBuf = fs.readFileSync(resultPath);
      return `data:image/svg+xml;base64,${svgBuf.toString("base64")}`;
    }
    return `temp/${jobSlug}/${path.basename(resultPath)}`;
  };

  for (let i = 0; i < allScenes.length; i++) {
    const scene = allScenes[i];
    // Skip fetching photos for purely graphical scenes (chapter/chart/table)
    if (scene.type === "chapter" || scene.type === "chart" || scene.type === "table") {
      continue;
    }

    if (scene.type === "split" && scene.imageQueries && scene.imageQueries.length > 0) {
      scene.imagePaths = [];
      for (let j = 0; j < scene.imageQueries.length; j++) {
        const subFile = path.join(publicTempDir, `scene-${i}-${scene.id}-split-${j}.svg`);
        const p = await resolveVisualToScenePath(scene.imagePrompt, subFile, scene.imageQueries[j]);
        scene.imagePaths.push(p);
      }
      scene.imagePath = scene.imagePaths[0];
      console.log(`  - Visual [${scene.id}] (split x${scene.imagePaths.length}): generated`);
      continue;
    }

    const imageBaseName = `scene-${i}-${scene.id}`;
    const imageFilePath = path.join(publicTempDir, `${imageBaseName}.svg`);
    scene.imagePath = await resolveVisualToScenePath(scene.imagePrompt, imageFilePath, scene.imageQuery);
    console.log(`  - Visual [${scene.id}]: generated`);
  }

  // 5. Audio Mix & Ducking Setup
  console.log("[5/6] 🎚️ Configuring BGM, SFX, and Audio Ducking...");
  prepareAudioMix(allScenes, styleConfig, rootDir);

  const compositionProps: CompositionProps = {
    headline: script.headline,
    template: script.template,
    format: videoFormat,
    language: scriptLanguage,
    scenes: allScenes,
    bgmAudio: "assets/bgm/kpop-future-pop.wav",
    styleConfig,
    totalDurationInFrames: totalFrames,
  };

  // Save composition data per job (and update root composition-data.json for Remotion Studio preview)
  const jobDataPath = path.join(jobTempDir, "composition-data.json");
  fs.writeFileSync(jobDataPath, JSON.stringify(compositionProps, null, 2), "utf-8");
  const dataPath = path.join(tempDir, "composition-data.json");
  fs.writeFileSync(dataPath, JSON.stringify(compositionProps, null, 2), "utf-8");
  console.log(`[Data] Composition preview data saved to: ${jobDataPath}`);

  // 6. MP4 Rendering
  if (options.skipRender) {
    console.log("[6/6] ⏭️ --skip-render set. Preview in Remotion Studio via 'npm run studio'");
    return;
  }

  console.log("[6/6] 🎬 Rendering final MP4 video with Remotion...");
  const outPath = path.resolve(rootDir, options.output || "output/shorts.mp4");

  await renderShortsVideo({
    compositionId: videoFormat === "longform" ? "LongformComposition" : "ShortsComposition",
    outputPath: outPath,
    props: compositionProps,
  });

  console.log("=================================================");
  console.log(`🎉 Video successfully created at: ${outPath}`);
  console.log(`⏱️ Total Duration: ${(totalFrames / fps).toFixed(1)}s (${totalFrames} frames)`);
  console.log("=================================================");
}

main().catch((err) => {
  console.error("❌ Pipeline failed:", err);
  process.exit(1);
});
