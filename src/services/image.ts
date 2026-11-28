import OpenAI from "openai";
import axios from "axios";
import fs from "fs";

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is missing.");
  }
  return new OpenAI({ apiKey });
}

export async function generateImage({
  prompt,
  outputPath,
  fallbackImageUrl,
}: {
  prompt: string;
  outputPath: string;
  fallbackImageUrl?: string;
}): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey && apiKey !== "your_openai_api_key_here") {
    try {
      console.log(`[Image] Generating with DALL-E 3: "${prompt.slice(0, 40)}..."`);
      const openai = new OpenAI({ apiKey });
      const enhancedPrompt = `${prompt}, vertical 9:16 aspect ratio framing, high quality cinematic lighting, vibrant K-pop aesthetic, 8k resolution, crisp details`;

      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt: enhancedPrompt,
        n: 1,
        size: "1024x1792", // Vertical format ideal for Shorts
        quality: "standard",
      });

      const imageUrl = response.data?.[0]?.url;
      if (imageUrl) {
        const downloadRes = await axios.get(imageUrl, { responseType: "arraybuffer" });
        fs.writeFileSync(outputPath, Buffer.from(downloadRes.data));
        return outputPath;
      }
    } catch (error: any) {
      console.warn(`[Image] DALL-E generation failed (${error.message}).`);
    }
  }

  if (fallbackImageUrl) {
    console.log(`[Image] Downloading fallback meta image: ${fallbackImageUrl}`);
    try {
      const fallbackRes = await axios.get(fallbackImageUrl, {
        responseType: "arraybuffer",
        timeout: 10000,
      });
      fs.writeFileSync(outputPath, Buffer.from(fallbackRes.data));
      return outputPath;
    } catch (dlErr: any) {
      console.warn(`[Image] Fallback download failed: ${dlErr.message}`);
    }
  }

  // Generate a fallback SVG placeholder if all else fails or in test/mock mode
  console.log(`[Image] Creating stylish placeholder image for "${prompt.slice(0, 30)}..."`);
  const svgPath = outputPath.replace(/\.(png|jpg|jpeg)$/, ".svg");
  createPlaceholderSvg(svgPath, prompt);
  return svgPath;
}

function createPlaceholderSvg(outputPath: string, title: string) {
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#140728" />
        <stop offset="50%" stop-color="#2a0845" />
        <stop offset="100%" stop-color="#0b0b1a" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#grad)" />
    <circle cx="540" cy="960" r="400" fill="#FF1493" opacity="0.25" />
    <circle cx="540" cy="960" r="280" fill="#FFE600" opacity="0.1" />
    <text x="540" y="860" font-family="sans-serif" font-weight="900" font-size="52" fill="#FFE600" text-anchor="middle">
      K-POP SHORTS
    </text>
    <text x="540" y="960" font-family="sans-serif" font-weight="bold" font-size="32" fill="#FFFFFF" opacity="0.9" text-anchor="middle">
      ${escapeXml(title.slice(0, 35))}
    </text>
  </svg>`;
  fs.writeFileSync(outputPath, svgContent);
}

function escapeXml(unsafe: string) {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}
