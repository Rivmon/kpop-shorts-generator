import assert from "assert";
import fs from "fs";
import path from "path";
import { MockLLMProvider } from "../src/providers/llm/MockLLMProvider";
import { MockTTSProvider } from "../src/providers/tts/MockTTSProvider";
import { MockImageProvider } from "../src/providers/image/MockImageProvider";
import { readNewsFromFile } from "../src/services/news";
import { splitJapaneseIntoWords } from "../src/services/subtitle";
import { prepareAudioMix } from "../src/services/audio";
import { loadStyleConfig } from "../src/services/config";
import { SceneScript } from "../src/types";
import { KPOP_PARENT_CATEGORY, lookupArtistCategory } from "../src/providers/image/artistCategories";

async function runTests() {
  console.log("🧪 Running K-POP Shorts Generator Pipeline Tests...\n");

  const testTempDir = path.resolve(__dirname, "../temp/test-artifacts");
  if (!fs.existsSync(testTempDir)) {
    fs.mkdirSync(testTempDir, { recursive: true });
  }

  // Test 1: Sample News File Ingestion
  console.log("Test 1: Ingest sample-news.json");
  const sampleNewsPath = path.resolve(__dirname, "../examples/sample-news.json");
  const news = readNewsFromFile(sampleNewsPath);
  assert.ok(news.title.includes("BLACKPINK"), "News title should contain BLACKPINK");
  assert.ok(news.content.length > 50, "News content should have sufficient length");
  console.log("  ✅ News ingestion passed.\n");

  // Test 2: Mock LLM Script Generation
  console.log("Test 2: LLM Script Generation (Mock)");
  const llm = new MockLLMProvider();
  const script = await llm.generateScript({
    articleText: news.content,
    templateHint: "concert",
  });
  assert.strictEqual(script.template, "concert", "Template should be concert");
  assert.ok(script.headline.length > 0, "Headline must not be empty");
  assert.ok(script.hook && script.hook.japaneseText, "Hook scene must have japaneseText");
  assert.ok(script.scenes.length >= 2, "Should have at least 2 body scenes");
  assert.ok(script.ending && script.ending.japaneseText, "Ending scene must exist");
  assert.ok(script.factCheck?.isVerified, "Mock fact check should be verified");
  console.log("  ✅ LLM Script generation passed.\n");

  // Test 3: Mock TTS Provider & WAV Header Verification
  console.log("Test 3: TTS Speech Synthesis & Valid WAV Audio File Creation");
  const tts = new MockTTSProvider();
  const testWavPath = path.join(testTempDir, "test-speech.wav");
  const ttsResult = await tts.generateSpeech(script.hook.japaneseText, {
    outputFilePath: testWavPath,
    fps: 30,
  });

  assert.ok(fs.existsSync(testWavPath), "Output WAV file must exist");
  const wavStats = fs.statSync(testWavPath);
  assert.ok(wavStats.size > 1000, `WAV file size must be > 1000 bytes, got ${wavStats.size}`);

  // Verify RIFF header
  const fd = fs.openSync(testWavPath, "r");
  const headerBuf = Buffer.alloc(12);
  fs.readSync(fd, headerBuf, 0, 12, 0);
  fs.closeSync(fd);
  assert.strictEqual(headerBuf.toString("ascii", 0, 4), "RIFF", "File must begin with RIFF");
  assert.strictEqual(headerBuf.toString("ascii", 8, 12), "WAVE", "File must be WAVE format");
  assert.ok(ttsResult.durationInFrames > 0, "Duration frames must be > 0");
  assert.ok(ttsResult.words && ttsResult.words.length > 0, "Must provide Karaoke word timestamps");
  console.log("  ✅ TTS audio generation & WAV RIFF header verification passed.\n");

  // Test 4: Mock Image Provider & Visual Dimensions
  console.log("Test 4: Image Provider & 1080x1920 9:16 Visual Generation");
  const imageProvider = new MockImageProvider();
  const testImgPath = path.join(testTempDir, "test-concert-visual.svg");
  const generatedImg = await imageProvider.generateImage("K-pop concert spotlight", {
    outputFilePath: testImgPath,
    width: 1080,
    height: 1920,
    headline: script.headline,
  });

  assert.ok(fs.existsSync(generatedImg), "Visual asset file must exist");
  const svgContent = fs.readFileSync(generatedImg, "utf-8");
  assert.ok(svgContent.includes('width="1080"'), "SVG width must be 1080");
  assert.ok(svgContent.includes('height="1920"'), "SVG height must be 1920");
  assert.ok(svgContent.includes("#8B5CF6"), "Must contain concert purple theme color");
  console.log("  ✅ Visual asset generation passed.\n");

  // Test 5: Subtitle Tokenizer & Timing Alignment (Japanese + Korean)
  console.log("Test 5: Subtitle Tokenizer & Timing Alignment");
  const sampleJapanese = "え、待って！BLACKPINKがついに東京ドーム追加公演を発表したよ！";
  const words = splitJapaneseIntoWords(sampleJapanese, 120);
  assert.ok(words.length > 0, "Words array must not be empty");
  assert.strictEqual(words[0].startFrame, 0, "First word must start at frame 0");
  assert.ok(words[words.length - 1].endFrame <= 120, "Last word must end within total frames");

  const sampleKorean = "올해 글로벌 투어 관객 수가 크게 늘었어!";
  const koWords = splitJapaneseIntoWords(sampleKorean, 90, "ko");
  assert.strictEqual(koWords.length, 7, "Korean whitespace tokenization should produce 7 words");
  assert.ok(koWords[koWords.length - 1].endFrame <= 90, "Last Korean word must end within total frames");

  const longformPath = path.resolve(__dirname, "../examples/sample-longform.json");
  const longformScript = JSON.parse(fs.readFileSync(longformPath, "utf-8"));
  assert.strictEqual(longformScript.format, "longform", "Sample longform script must specify format=longform");
  assert.ok(longformScript.scenes.some((s: any) => s.type === "chart"), "Must include chart scene");
  assert.ok(longformScript.scenes.some((s: any) => s.type === "table"), "Must include table scene");
  assert.ok(longformScript.scenes.some((s: any) => s.type === "split"), "Must include split scene");
  console.log("  ✅ Subtitle tokenization & longform script validation passed.\n");

  // Test 6: Audio Ducking & SFX Mixing Plan
  console.log("Test 6: Audio Ducking & SFX Mixing Plan");
  const styleConfig = loadStyleConfig();
  const mockScenes: SceneScript[] = [
    {
      id: "hook",
      type: "hook",
      japaneseText: "Hook text",
      imagePrompt: "stage",
      sfxType: "impact",
      durationInFrames: 90,
    },
    {
      id: "ending",
      type: "ending",
      japaneseText: "Ending text",
      imagePrompt: "audience",
      sfxType: "pop",
      durationInFrames: 90,
    },
  ];

  const rootDir = path.resolve(__dirname, "..");
  const audioPlan = prepareAudioMix(mockScenes, styleConfig, rootDir);
  assert.ok(audioPlan.bgmPath.endsWith("kpop-future-pop.wav"), "BGM path must be kpop-future-pop.wav");
  assert.ok(audioPlan.duckingVolume < audioPlan.bgmVolume, "Ducking volume must be lower than normal BGM volume");
  assert.strictEqual(audioPlan.sfxTracks.length, 2, "Should prepare 2 SFX tracks");
  console.log("  ✅ Audio mix & Ducking configuration passed.\n");

  // Test 7: Artist -> Commons category disambiguation (offline)
  console.log("Test 7: Photo search artist disambiguation");
  const expectCategory: Array<[string, string]> = [
    ["ILLIT", "Illit"],
    ["Illit", "Illit"],
    ["아일릿", "Illit"],
    ["BTS (방탄소년단)", "BTS"],
    ["Ive (group)", "Ive"],
    ["IVE", "Ive"],
    ["IU (singer)", "IU (vocalist)"],
    ["BIGBANG", "Big Bang (musical group from South Korea)"],
    ["Big Bang (South Korean band)", "Big Bang (musical group from South Korea)"],
    ["Stray Kids", "Stray Kids"],
    ["ZEROBASEONE", "Zerobaseone"],
    ["Category:Some Custom Category", "Some Custom Category"],
  ];
  for (const [input, expected] of expectCategory) {
    assert.strictEqual(lookupArtistCategory(input), expected, `"${input}" should map to Category:${expected}`);
  }
  assert.strictEqual(lookupArtistCategory("Nazareth Illit"), null, "Non-artist names must not map");
  assert.ok(KPOP_PARENT_CATEGORY.test("Category:Girl groups from South Korea"), "K-pop parent should be accepted");
  assert.ok(!KPOP_PARENT_CATEGORY.test("Category:Musical groups from Norway"), "Norwegian Bigbang parent must be rejected");
  assert.ok(!KPOP_PARENT_CATEGORY.test("Category:Populated places in Israel"), "Illit town parent must be rejected");
  console.log("  ✅ Artist disambiguation passed.\n");

  console.log("=================================================");
  console.log("🎉 ALL 7 PIPELINE TESTS PASSED SUCCESSFULLY!");
  console.log("=================================================");
}

runTests().catch((err) => {
  console.error("❌ Pipeline test failed:", err);
  process.exit(1);
});
