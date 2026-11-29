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

    const rawHeadline = options.headline || "K-POP SPECIAL STAGE";
    const headline = rawHeadline
      .slice(0, 24)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
    const isConcert = prompt.toLowerCase().includes("concert") || prompt.toLowerCase().includes("stage");

    const cx = Math.round(width / 2);
    const cy = Math.round(height / 2);
    const cardW = Math.round(Math.min(width * 0.74, 820));
    const cardH = Math.round(Math.min(height * 0.62, 660));
    const cardX = cx - Math.round(cardW / 2);
    const cardY = cy - Math.round(cardH / 2);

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

  <!-- Concert Laser Beams -->
  <line x1="100" y1="0" x2="${Math.round(width * 0.78)}" y2="${height}" stroke="#EC4899" stroke-width="4" opacity="0.6" filter="url(#glowPurple)" />
  <line x1="${width - 100}" y1="0" x2="${Math.round(width * 0.22)}" y2="${height}" stroke="#22D3EE" stroke-width="4" opacity="0.6" filter="url(#glowCyan)" />

  <!-- Center Stage Glass Card -->
  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="40" fill="rgba(255, 255, 255, 0.05)" stroke="rgba(255, 255, 255, 0.25)" stroke-width="3"/>
  <circle cx="${cx}" cy="${cy - 30}" r="145" fill="none" stroke="#22D3EE" stroke-width="4" filter="url(#glowCyan)" opacity="0.7"/>
  <circle cx="${cx}" cy="${cy - 30}" r="108" fill="none" stroke="#EC4899" stroke-width="3" filter="url(#glowPurple)" opacity="0.8"/>

  <!-- Icon / Stage Silhouette -->
  <text x="${cx}" y="${cy}" font-family="'Segoe UI', Roboto, sans-serif" font-size="100" font-weight="900" fill="#FFFFFF" text-anchor="middle">
    ${isConcert ? "🎤" : "⚡"}
  </text>

  <!-- Badge & Prompt snippet -->
  <rect x="${cx - 190}" y="${cardY + 46}" width="380" height="48" rx="24" fill="#8B5CF6" opacity="0.9"/>
  <text x="${cx}" y="${cardY + 78}" font-family="'Segoe UI', sans-serif" font-size="21" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="3">
    K-POP OFFICIAL STAGE
  </text>

  <text x="${cx}" y="${cardY + cardH - 105}" font-family="'Segoe UI', sans-serif" font-size="32" font-weight="900" fill="#FFFFFF" text-anchor="middle">
    ${headline}
  </text>
  <text x="${cx}" y="${cardY + cardH - 58}" font-family="'Segoe UI', sans-serif" font-size="20" font-weight="500" fill="#22D3EE" text-anchor="middle">
    WORLD TOUR ENCORE 2026
  </text>
</svg>
`.trim();

    fs.writeFileSync(filePath, svg, "utf-8");
    return filePath;
  }
}
