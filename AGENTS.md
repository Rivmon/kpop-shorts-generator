# AGENTS.md - Multi-Agent Collaboration Guidelines

## Project: `kpop-shorts-generator`
Autonomous K-POP News Shorts & Video Synthesis Engine for YouTube Shorts, TikTok, and Instagram Reels.

---

## 🎯 1. Mission & Target Audience
- **Target Audience**: Japanese Gen-Z / 10s~20s K-POP fans.
- **Content**: Fast-paced, high-energy entertainment news, concert announcements, comeback milestones, record achievements.
- **Design Philosophy**: 50% K-POP Concert Vibe, 30% Trendy Entertainment News, 20% Y2K Aesthetic.
- **Video Specs**: 1080x1920 (9:16 vertical), 30fps, 25~35 seconds, H.264 MP4 + AAC.

---

## 🤖 2. Rules for AI Agents (GPT, Claude, Gemini, Cursor)
Every Agent working on this repository MUST abide by these rules:

1. **Verify Before Coding**:
   - Check `git status` and recent commit logs before making changes.
   - Read `docs/PROGRESS.md` to see current sprint status.
2. **Provider Separation**:
   - Never couple business logic directly to specific external APIs.
   - All LLM, TTS, and Image generation must implement the interfaces under `src/providers/`.
   - Always maintain functioning `Mock` providers so the entire pipeline runs without API keys.
3. **Audio & Asset Integrity**:
   - Audio files must have valid RIFF WAV / MP3 headers.
   - Audio Ducking must be preserved: BGM volume drops by -16dB~-20dB whenever speech audio is active.
4. **Subtitles & UI Safe Areas**:
   - Japanese subtitles must sit at ~24% from the bottom to prevent platform UI clipping (TikTok buttons, Shorts captions).
   - Word-level Karaoke sync must be respected.
5. **Quality Verification**:
   - Never claim tests pass without running them:
     ```bash
     npm run build
     npm test
     ```
   - Verify MP4 generation via `npm run render`.
6. **Documentation Updates**:
   - Whenever completing a task or handing off to another agent, update `docs/PROGRESS.md` and `docs/HANDOFF.md`.
7. **Security**:
   - NEVER commit `.env`, API keys, or proprietary copyrighted artist stems/clips.
