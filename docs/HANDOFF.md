# Agent Handoff Document

## To the Next AI Agent / Engineer:
Welcome to `kpop-shorts-generator`! Phase 1 (MVP) is completely implemented, verified with tests, and tested via real MP4 video rendering.

### Where Things Live
- **CLI Entry Point**: `scripts/generate.ts` (supports `--url`, `--input`, `--script`, `--job`, `--template`, `--output`, `--skip-render`, `--mock`)
- **Parallel Rendering**: Each `--output output/<slug>.mp4` (or `--job <slug>`) automatically isolates its assets in `public/temp/<slug>/` and `temp/<slug>/`, making parallel SSH runs from Muse safe.
- **Video Composition**: `src/Root.tsx`, `src/index.ts`
- **Templates**: `src/templates/Concert.tsx`, `Comeback.tsx`, `BreakingNews.tsx`, `RecordAchievement.tsx`, `Entertainment.tsx`, `SeriousNews.tsx`
- **Components**: `src/components/MotionBackground.tsx`, `AnimatedCaption.tsx`, `Hook.tsx`, `NewsScene.tsx`, `Ending.tsx`
- **Providers**: `src/providers/{llm, tts, image}/`
- **Config**: `config/style.json`, `config/voice.json`, `config/templates.json`
- **Synthesized Audio**: `assets/bgm/`, `assets/sfx/`

### How to Verify Everything Locally
```bash
# 1. Typecheck
npm run build

# 2. Run automated pipeline tests
npm test

# 3. Launch Remotion Studio Preview (Browser)
npm run studio

# 4. Generate & Render sample video (Offline Mock)
npm run generate -- --input examples/sample-news.json
```

### Artist Photos (Wikimedia Commons)
- `PhotoProvider` maps `script.artist` to a Commons category through `src/providers/image/artistCategories.ts` and searches with `deepcat:`. Plain artist names like `ILLIT` or `IVE` are safe now.
- If a new artist shows wrong photos, add a verified category to `CATEGORY_ALIASES`, or set `script.artist` to `Category:<exact Commons category>`.
- Render log line `[Photo] "<artist>" -> deepcat:"..."` shows which category was used. A plain `<artist> filetype:bitmap` query means the name could not be resolved and homonyms are possible.
- Accuracy check: `npx tsx tools/photo-accuracy-check.ts --out <raw.json>` (see `reports/photo-accuracy/README.md`).

### Key Caveat
When adding new templates or components, make sure file casing matches exactly between import statements and disk files (especially on Windows / Linux cross-compatibility).
