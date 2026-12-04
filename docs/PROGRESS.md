# Project Progress & Status

## Current Status: Phase 1 (MVP) Completed 🎉

### Completed Items
1. **Repository Setup**: Initialized Git, Node.js v24+, TypeScript 5.8+, Remotion 4.0+.
2. **Provider Layer**:
   - `src/providers/llm/`: `MockLLMProvider`, `OpenAIProvider`, `getLLMProvider`
   - `src/providers/tts/`: `MockTTSProvider` (generates valid 44.1kHz WAV + Karaoke word timestamps), `ElevenLabsProvider`, `OpenAITTSProvider`
   - `src/providers/image/`: `MockImageProvider` (generates high-res 1080x1920 SVG visuals), `OpenAIImageProvider`
3. **Templates & Remotion Components**:
   - `Concert.tsx`: Full K-POP Concert aesthetic (50% concert, 30% news, 20% Y2K)
   - `Comeback.tsx`, `BreakingNews.tsx`, `RecordAchievement.tsx`, `Entertainment.tsx`, `SeriousNews.tsx`
   - `MotionBackground.tsx`: Neon spotlight, ambient glow, laser beams, retro floor grid
   - `AnimatedCaption.tsx`: Karaoke word highlights, safe area at bottom 24%
   - `Hook.tsx`, `NewsScene.tsx`, `Ending.tsx`: Ken Burns zoom, dynamic typography, SFX triggers
4. **Audio Engine**:
   - Audio Ducking: Automatically decreases BGM by -16dB~-20dB during voice speech
   - SFX Tracks: `pop`, `whoosh`, `impact`, `bass-hit`, `click`, `sparkle` synthesized into valid WAV files
5. **CLI & Scripts**:
   - `npm run generate -- --input examples/sample-news.json`
   - `npm run generate -- --url <url>`
   - `npm run render` -> produces real MP4 video (`output/sample-concert.mp4`)
   - `npm test` -> 6 pipeline tests pass cleanly
   - `npm run build` -> 0 TypeScript errors
6. **Docker & Documentation**:
   - `Dockerfile`, `docker-compose.yml`, `AGENTS.md`, `docs/*`

### Recent Updates (2026-11-29)
- **Muse Render Worker Integration**:
  - Added `--script <filePath>` and `--job <jobId>` CLI flags (`scripts/generate.ts`).
  - Isolated per-job temp workspaces (`public/temp/<slug>/`, `temp/<slug>/`) so up to 3 parallel SSH renders never overwrite each other's audio/visuals.
  - Added support for pre-generated scene `audioPath` alongside live PC TTS generation.
- **TTS & Audio Tuning**:
  - `ElevenLabsProvider`: `/with-timestamps` word-level karaoke alignment + 24kHz mono WAV conversion via ffmpeg.
  - `FallbackTTSProvider`: Automatic fallback from ElevenLabs to free `EdgeTTSProvider` (`ja-JP-NanamiNeural`).
  - Configured Nao voice (`iTqcz0mjbxzCZAfsqojU`) and `pronunciation` override map (`アイユ` -> `ア イ ユ`) in `config/voice.json`.
  - Normalized BGM (`public/assets/bgm/kpop-future-pop.wav`) and calibrated `config/style.json` (`bgmVolume: 0.55`, `duckingVolume: 0.4`, `ttsVolume: 2.2`).
- **Photo Provider**:
  - `PhotoProvider` fetches CC-licensed Wikimedia Commons artist photos with disambiguation via `script.artist`.

### Recent Updates (2026-12-04)
- **Photo accuracy fix** (`src/providers/image/PhotoProvider.ts`, `artistCategories.ts`):
  - Root cause: plain full-text Commons search with relevance order discarded. ILLIT returned Israeli towns, IVE vocational institutes, BTS base stations and Bratislava airport, BIGBANG the Norwegian band and cosmology charts.
  - Now resolves the artist to its Commons category (alias map, then an auto-check of `Category:<name>` against K-pop parent categories) and searches with `deepcat:` / `incategory:`. Results stay in relevance order. PNG is accepted. HTTP 429 is retried.
  - Measured top 10 photos for 10 artists: **55.4% → 98.0%** correct. See `reports/photo-accuracy/README.md` and `tools/photo-accuracy-check.ts`.

### Next Immediate Tasks (For Phase 2 / 3 Agent)
1. Add `.env` API keys for live OpenAI and ElevenLabs testing.
2. Implement caching layer in `src/services/cache.ts` for script and audio results.
3. Expand news scraper heuristics for major Korean and Japanese news outlets.
