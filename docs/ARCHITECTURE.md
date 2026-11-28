# System Architecture

## Overview
`kpop-shorts-generator` is an end-to-end automated video generation engine combining Node.js, TypeScript, Remotion, and multi-provider AI services.

```
   [ News URL / JSON Input ]
              │
              ▼
   ┌───────────────────────┐
   │ News Extraction Service│ (cheerio / custom parser)
   └──────────┬────────────┘
              ▼
   ┌───────────────────────┐
   │ Fact Check & Verification│ (Cross-reference agency notices)
   └──────────┬────────────┘
              ▼
   ┌───────────────────────┐
   │ LLM Script Engine     │ (OpenAI / MockLLMProvider)
   │ ➔ Japanese Script     │ (Hook, Body Scenes, CTA)
   └──────────┬────────────┘
              ▼
   ┌───────────────────────┐
   │ TTS Synthesis Engine  │ (ElevenLabs / OpenAITTS / Mock)
   │ ➔ Spoken Audio (WAV)  │
   │ ➔ Word-level Timestamps│
   └──────────┬────────────┘
              ▼
   ┌───────────────────────┐
   │ Image & Visual Engine │ (DALL-E 3 / Mock SVG Generator)
   │ ➔ 1080x1920 Visuals   │
   └──────────┬────────────┘
              ▼
   ┌───────────────────────┐
   │ Audio Mixing Service  │ (Audio Ducking, BGM, SFX Mapping)
   └──────────┬────────────┘
              ▼
   ┌───────────────────────┐
   │ Remotion Video Engine │
   │ ➔ Template Selection  │ (Concert, Comeback, Breaking, etc.)
   │ ➔ MotionBackground    │ (Y2K Grids, Lasers, Spotlights)
   │ ➔ AnimatedCaption     │ (Karaoke Highlights, Safe Area)
   └──────────┬────────────┘
              ▼
   [ Final MP4 Video Output ] (1080x1920, 30fps, H.264)
```

## Directory Structure
- `src/components/`: Reusable Remotion components (`Hook`, `NewsScene`, `Ending`, `AnimatedCaption`, `MotionBackground`).
- `src/templates/`: 6 Distinct Video Templates:
  - `Concert.tsx`: Concert/Tour announcement (50% Concert, 30% News, 20% Y2K)
  - `Comeback.tsx`: Album releases & music milestones
  - `BreakingNews.tsx`: Fast-paced urgent alerts
  - `RecordAchievement.tsx`: Chart #1, record breaking celebrations
  - `Entertainment.tsx`: General K-POP celebrity updates
  - `SeriousNews.tsx`: Sensitive or serious topics
- `src/providers/`: Abstracted AI layers (`llm`, `tts`, `image`).
- `src/services/`: Modular pipeline handlers (`news`, `factcheck`, `script`, `audio`, `subtitle`, `render`).
- `config/`: JSON configuration (`style.json`, `voice.json`, `templates.json`).
- `public/assets/`: Royalty-free BGM and procedurally synthesized sound effects.
