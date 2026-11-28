import { Command } from "commander";
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { fetchNewsFromUrl } from "../src/services/news";
import { generateShortsScript } from "../src/services/openai";
import { generateSpeech } from "../src/services/tts";
import { generateImage } from "../src/services/image";
import { loadStyleConfig, loadVoiceConfig } from "../src/services/config";
import { CompositionProps, SceneScript, TemplateType } from "../src/types";

const program = new Command();

program
  .name("kpop-shorts-generator")
  .description("End-to-End AI K-Pop Shorts Video Generator")
  .option("-u, --url <url>", "News article URL to process")
  .option("-t, --template <template>", "Template override (breaking-news, comeback, concert)")
  .option("-o, --output <filename>", "Output MP4 file name", "kpop-shorts.mp4")
  .option("--skip-render", "Generate assets and script only without rendering MP4")
  .option("--mock", "Run with mock news data (useful for testing without live APIs)")
  .parse(process.argv);

const options = program.opts();

async function main() {
  console.log("=================================================");
  console.log("🌟 K-POP Shorts Video Generator Starting...");
  console.log("=================================================");

  const rootDir = path.resolve(__dirname, "..");
  const tempDir = path.join(rootDir, "temp");
  const outputDir = path.join(rootDir, "output");

  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const styleConfig = loadStyleConfig();
  const voiceConfig = loadVoiceConfig();
  const fps = styleConfig.video.fps || 30;

  let script;

  if (options.mock || !options.url) {
    if (!options.url && !options.mock) {
      console.warn("⚠️ No --url provided. Using mock news for demonstration.");
    }
    console.log("[1/6] 📰 Using mock news article...");
    script = {
      headline: "BLACKPINK ロゼ 新曲がビルボード新記録樹立！",
      koreanSummary: "블랙핑크 로제의 신곡이 빌보드 글로벌 차트 1위를 기록하며 새 역사를 썼습니다.",
      template: (options.template as TemplateType) || "breaking-news",
      hook: {
        id: "hook",
        type: "hook" as const,
        badge: "速報",
        title: "世界的大ヒット！",
        japaneseText: "なんとBLACKPINKロゼの新曲が、ビルボード世界チャートで1位を独占しました！",
        koreanText: "블랙핑크 로제의 신곡이 빌보드 글로벌 차트 1위를 차지했습니다!",
        imagePrompt: "Blackpink Rose singing stylish aesthetic on stadium stage, neon lights",
      },
      scenes: [
        {
          id: "scene-1",
          type: "news" as const,
          badge: "POINT 1",
          title: "歴代最高再生回数",
          japaneseText: "公開わずか数日で億単位の再生回数を突破し、世界中のファンが熱狂しています！",
          koreanText: "공개 며칠 만에 억 단위 조회수를 돌파하며 전 세계 팬들이 열광하고 있습니다!",
          imagePrompt: "Music video aesthetic celebration golden trophy sparkle",
        },
        {
          id: "scene-2",
          type: "news" as const,
          badge: "POINT 2",
          title: "海外メディアも大絶賛",
          japaneseText: "アメリカの有名音楽メディアも『今年最高のポップアンセム』と絶賛の嵐！",
          koreanText: "미국 유력 음악 매체들도 올해 최고의 팝 곡이라며 극찬하고 있습니다!",
          imagePrompt: "New York Times billboard music chart record lights",
        },
      ],
      ending: {
        id: "ending",
        type: "ending" as const,
        badge: "みんなの意見は？",
        title: "コメント欄で教えて！",
        japaneseText: "皆さんはこの新曲もう聴きましたか？ぜひコメント欄で教えてね！",
        koreanText: "여러분은 이번 신곡 들어보셨나요? 댓글로 남겨주세요!",
        imagePrompt: "K-pop concert lights, pink bokeh stylish background",
      },
    };
  } else {
    // 1. Scrape News
    console.log(`[1/6] 📰 Scraping news from: ${options.url}`);
    const scraped = await fetchNewsFromUrl(options.url);
    console.log(`   Found title: ${scraped.title}`);

    // 2. Generate Japanese Script with OpenAI
    console.log("[2/6] 🤖 Analyzing facts & generating Japanese script via OpenAI GPT-4o...");
    script = await generateShortsScript(scraped);
    if (options.template) {
      script.template = options.template as TemplateType;
    }
  }

  console.log(`   Headline: ${script.headline}`);
  console.log(`   Chosen Template: ${script.template}`);

  // Combine scenes for asset generation
  const allScenes: SceneScript[] = [
    script.hook,
    ...script.scenes,
    script.ending,
  ];

  // 3 & 4. Generate TTS and Images for each scene
  console.log("[3/6] 🎙️ Generating Japanese TTS Audio & [4/6] 🎨 Visual Assets...");
  for (let i = 0; i < allScenes.length; i++) {
    const scene = allScenes[i];
    const audioFilename = `scene-${i}-${scene.id}.mp3`;
    const imageFilename = `scene-${i}-${scene.id}.jpg`;
    const audioPath = path.join(tempDir, audioFilename);
    const imagePath = path.join(tempDir, imageFilename);

    // Audio
    console.log(`   [Scene ${i + 1}/${allScenes.length}] Generating Voice...`);
    const { durationInFrames, durationInSeconds } = await generateSpeech({
      text: scene.japaneseText,
      outputPath: audioPath,
      voiceConfig,
      fps,
    });
    scene.audioPath = audioPath;
    scene.durationInFrames = durationInFrames;
    scene.durationInSeconds = durationInSeconds;

    // Image
    console.log(`   [Scene ${i + 1}/${allScenes.length}] Generating Visual...`);
    const savedImagePath = await generateImage({
      prompt: scene.imagePrompt,
      outputPath: imagePath,
    });
    scene.imagePath = savedImagePath;
  }

  const totalFrames = allScenes.reduce((acc, s) => acc + (s.durationInFrames || 120), 0);
  const totalSeconds = (totalFrames / fps).toFixed(1);
  console.log(`⏱️ Total Video Length: ${totalSeconds}s (${totalFrames} frames)`);

  // Prepare input props
  const inputProps: CompositionProps = {
    headline: script.headline,
    template: script.template,
    scenes: allScenes,
    styleConfig,
    totalDurationInFrames: totalFrames,
    bgmAudio: styleConfig.bgm.file,
  };

  // Save composition data JSON
  const compositionDataPath = path.join(tempDir, "composition-data.json");
  fs.writeFileSync(compositionDataPath, JSON.stringify(inputProps, null, 2));
  console.log(`💾 Saved metadata to: ${compositionDataPath}`);

  if (options.skipRender) {
    console.log("⏩ --skip-render specified. Skipping MP4 rendering.");
    console.log("   You can preview it anytime by running: npm run preview");
    return;
  }

  // 5 & 6. Render MP4 with Remotion
  console.log("[5/6 & 6/6] 🎬 Bundling and Rendering MP4 Video with Remotion...");
  const entryPoint = path.join(rootDir, "src", "index.ts");
  const bundled = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  const composition = await selectComposition({
    serveUrl: bundled,
    id: "ShortsComposition",
    inputProps,
  });

  const finalOutputPath = path.join(outputDir, options.output);
  console.log(`🚀 Rendering frames to: ${finalOutputPath}`);

  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: finalOutputPath,
    inputProps,
    onProgress: ({ progress }) => {
      const percent = Math.floor(progress * 100);
      process.stdout.write(`\r   Rendering: ${percent}% complete`);
    },
  });

  console.log("\n=================================================");
  console.log(`✅ Success! Video generated at: ${finalOutputPath}`);
  console.log("=================================================");
}

main().catch((err) => {
  console.error("❌ Generation failed:", err);
  process.exit(1);
});
