# Project Roadmap

## Phase 1: Executable MVP (Current Sprint) ✅
- [x] Remotion environment setup (1080x1920, 30fps)
- [x] Provider interface abstraction (`LLM`, `TTS`, `Image`)
- [x] Fully functioning Mock Providers (runs 100% offline without API keys)
- [x] Concert Announcement Template implementation
- [x] 5 Additional Templates (`Comeback`, `BreakingNews`, `RecordAchievement`, `Entertainment`, `SeriousNews`)
- [x] MotionBackground (Neon spotlight, laser sweep, Y2K retro grid)
- [x] AnimatedCaption with word-level Karaoke highlighting & safe-area margin
- [x] Audio Ducking implementation & SFX synchronization
- [x] CLI support (`npm run generate -- --input ...`, `npm run render`, `npm run test`)
- [x] Complete pipeline test suite with 6 tests passing

## Phase 2: Live AI Provider & Web Scraping Integration
- [ ] Connect OpenAI GPT-4o for live URL parsing & script synthesis
- [ ] Connect ElevenLabs API with custom Japanese female YouTuber voice ID
- [ ] DALL-E 3 image generation caching to minimize cost
- [ ] News fact-checking with automated web search cross-referencing
- [ ] Real-time cost tracking per generated video

## Phase 3: Web Dashboard UI
- [ ] Web-based Management Dashboard (Next.js / Vite + React)
- [ ] News Editor & Fact-Check Review Panel
- [ ] Real-time Remotion Player preview & inline caption editor
- [ ] Voice setting controls (Provider, Voice ID, Speed, Pitch)
- [ ] Dark / Light theme support

## Phase 4: Automation & Scheduling
- [ ] RSS and official news feed crawler
- [ ] Deduplication & trending score analysis
- [ ] Background job queue (BullMQ / Redis)
- [ ] YouTube Shorts & TikTok API direct automated upload
- [ ] 24/7 Dockerized cloud server deployment
