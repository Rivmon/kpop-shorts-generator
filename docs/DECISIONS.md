# Technical Decisions Record (ADR)

## Decision 1: Remotion over Traditional Video Editors (FFmpeg CLI only)
- **Context**: Need programmatic, reactive video generation in React + TypeScript.
- **Decision**: Adopted Remotion 4.0. Remotion provides declarative component lifecycles (`Series`, `Sequence`, `useCurrentFrame`, `interpolate`, `spring`) and built-in headless Chromium frame rendering with bundled FFmpeg encoders.
- **Benefit**: Pixel-perfect typography, web font rendering, real-time preview via Remotion Studio.

## Decision 2: Abstract Provider Interfaces & Standalone Mock Services
- **Context**: API keys may not be available during CI/CD, local development, or automated agent testing.
- **Decision**: Created `ILLMProvider`, `ITTSProvider`, `IImageProvider` interfaces.
- **Implementation**: Provided `MockTTSProvider` that produces mathematically synthesized valid PCM WAV buffers with speech duration estimation and word timestamps.
- **Benefit**: The entire generation and rendering pipeline runs 100% offline without incurring API fees or failing when keys are absent.

## Decision 3: Audio Ducking Strategy
- **Context**: BGM must not overpower voice narration.
- **Decision**: Used dynamic volume function `(f) => getDuckedBgmVolume(f, scenes)` in Remotion's `<Audio>` component.
- **Result**: Drops BGM from `0.18` to `0.04` during active voice frames without requiring pre-mixed audio processing.

## Decision 4: Safe Area Standard for Vertical Shorts
- **Context**: YouTube Shorts and TikTok place UI overlays (like buttons, audio titles, account names) along the bottom 15~20% and top right.
- **Decision**: Subtitles are positioned at `bottom: 24%`, preventing any UI overlap.
