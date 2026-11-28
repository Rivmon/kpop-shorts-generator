import fs from "fs";
import path from "path";
import { IImageProvider, ImageOptions } from "./types";

export class MockImageProvider implements IImageProvider {
  name = "MockImageProvider";

  async generateImage(prompt: string, options: ImageOptions): Promise<string> {
    const width = options.width || 1080;
    const height = options.height || 1920;
    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    // Ensure output file is an SVG or image
    const filePath = options.outputFilePath.endsWith(".svg")
      ? options.outputFilePath
      : options.outputFilePath.replace(/\.[^.]+$/, ".svg");

    const headline = options.headline || "K-POP SPECIAL STAGE";
    const isConcert = prompt.toLowerCase().includes("concert") || prompt.toLowerCase().includes("stage");

    const svg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Background Gradient -->
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#09090B"/>
      <stop offset="40%" stop-color="#180B2B"/>
      <stop offset="70%" stop-color="#2D0B44"/>
      <stop offset="100%" stop-color="#09090B"/>
    </linearGradient>

    <!-- Neon Glow Filters -->
    <filter id="glowPurple" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="25" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
    <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="30" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>

    <!-- Spotlights -->
    <radialGradient id="spotlight1" cx="30%" cy="10%" r="60%">
      <stop offset="0%" stop-color="#EC4899" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#EC4899" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="spotlight2" cx="70%" cy="20%" r="55%">
      <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#8B5CF6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="spotlight3" cx="50%" cy="75%" r="50%">
      <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#22D3EE" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Background -->
  <rect width="100%" height="100%" fill="url(#bg)"/>

  <!-- Spotlights & Ambient Glows -->
  <rect width="100%" height="100%" fill="url(#spotlight1)"/>
  <rect width="100%" height="100%" fill="url(#spotlight2)"/>
  <rect width="100%" height="100%" fill="url(#spotlight3)"/>

  <!-- Y2K Grid Floor -->
  <g opacity="0.35" stroke="#8B5CF6" stroke-width="2">
    <line x1="0" y1="1300" x2="1080" y2="1300" />
    <line x1="0" y1="1450" x2="1080" y2="1450" />
    <line x1="0" y1="1620" x2="1080" y2="1620" />
    <line x1="0" y1="1800" x2="1080" y2="1800" />
    <line x1="540" y1="1200" x2="0" y2="1920" />
    <line x1="540" y1="1200" x2="270" y2="1920" />
    <line x1="540" y1="1200" x2="540" y2="1920" />
    <line x1="540" y1="1200" x2="810" y2="1920" />
    <line x1="540" y1="1200" x2="1080" y2="1920" />
  </g>

  <!-- Concert Laser Beams -->
  <line x1="100" y1="0" x2="800" y2="1500" stroke="#EC4899" stroke-width="4" opacity="0.6" filter="url(#glowPurple)" />
  <line x1="980" y1="0" x2="280" y2="1500" stroke="#22D3EE" stroke-width="4" opacity="0.6" filter="url(#glowCyan)" />

  <!-- Center Stage Glass Card -->
  <rect x="140" y="550" width="800" height="700" rx="40" fill="rgba(255, 255, 255, 0.05)" stroke="rgba(255, 255, 255, 0.25)" stroke-width="3"/>
  <circle cx="540" cy="800" r="160" fill="none" stroke="#22D3EE" stroke-width="4" filter="url(#glowCyan)" opacity="0.7"/>
  <circle cx="540" cy="800" r="120" fill="none" stroke="#EC4899" stroke-width="3" filter="url(#glowPurple)" opacity="0.8"/>

  <!-- Icon / Stage Silhouette -->
  <text x="540" y="830" font-family="'Segoe UI', Roboto, sans-serif" font-size="110" font-weight="900" fill="#FFFFFF" text-anchor="middle">
    ${isConcert ? "🎤" : "⚡"}
  </text>

  <!-- Badge & Prompt snippet -->
  <rect x="340" y="620" width="400" height="50" rx="25" fill="#8B5CF6" opacity="0.9"/>
  <text x="540" y="654" font-family="'Segoe UI', sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="3">
    K-POP OFFICIAL STAGE
  </text>

  <text x="540" y="1030" font-family="'Segoe UI', sans-serif" font-size="34" font-weight="900" fill="#FFFFFF" text-anchor="middle">
    ${headline.slice(0, 24)}
  </text>
  <text x="540" y="1080" font-family="'Segoe UI', sans-serif" font-size="20" font-weight="500" fill="#22D3EE" text-anchor="middle">
    WORLD TOUR ENCORE 2026
  </text>

  <!-- Sparkles / Particles -->
  <circle cx="260" cy="400" r="8" fill="#FFFFFF" opacity="0.8" filter="url(#glowCyan)"/>
  <circle cx="820" cy="480" r="12" fill="#EC4899" opacity="0.9" filter="url(#glowPurple)"/>
  <circle cx="200" cy="1150" r="6" fill="#22D3EE" opacity="0.7"/>
  <circle cx="880" cy="1100" r="10" fill="#FFFFFF" opacity="0.8"/>
  <circle cx="450" cy="320" r="5" fill="#EC4899" opacity="0.7"/>
</svg>
`.trim();

    fs.writeFileSync(filePath, svg, "utf-8");
    return filePath;
  }
}
