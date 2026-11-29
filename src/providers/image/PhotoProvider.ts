import fs from "fs";
import path from "path";
import axios from "axios";
import { IImageProvider, ImageOptions } from "./types";
import { MockImageProvider } from "./MockImageProvider";

interface CommonsPhoto {
  url: string;
  title: string;
  license: string;
  width: number;
  height: number;
}

const API_HEADERS = {
  "User-Agent": "KpopShortsGenerator/1.0 (personal project; Wikimedia Commons API photo fetch)",
};

/**
 * Fetches real, freely-licensed artist photos from Wikimedia Commons
 * (CC / public-domain only) so videos can show the actual artist instead of
 * generated placeholders — at zero cost and without DALL-E credits.
 *
 * The artist name is taken from the script headline (e.g. "BLACKPINK、…").
 * Different scenes rotate through the search results (scene index is parsed
 * from the output file name, e.g. "scene-2-scene-1.svg"). Portrait photos are
 * preferred for the 9:16 layout. Any failure falls back to the procedural
 * Mock visual so the pipeline never breaks.
 */
export class PhotoProvider implements IImageProvider {
  name = "PhotoProvider";
  private fallbackProvider = new MockImageProvider();
  private cache = new Map<string, CommonsPhoto[]>();

  private extractArtist(headline?: string): string | null {
    if (!headline) return null;
    const lead = headline.match(/^\s*([A-Za-z0-9][A-Za-z0-9 &.'+\-]*[A-Za-z0-9])\s*[、,，:：!！?？]/);
    if (lead) return lead[1].trim();
    const latin = headline.match(/([A-Z][A-Za-z0-9]+(?:\s+[A-Z][A-Za-z0-9]+)+|[A-Z]{2,})/);
    if (latin) return latin[1].trim();
    return null;
  }

  private async searchPhotos(artist: string): Promise<CommonsPhoto[]> {
    const cached = this.cache.get(artist);
    if (cached) return cached;

    const res = await axios.get("https://commons.wikimedia.org/w/api.php", {
      params: {
        action: "query",
        format: "json",
        generator: "search",
        gsrsearch: `${artist} filetype:bitmap`,
        gsrnamespace: 6, // File:
        gsrlimit: 40,
        prop: "imageinfo",
        iiprop: "url|size|mime|extmetadata",
        iiurlwidth: 1600,
      },
      headers: API_HEADERS,
      timeout: 30000,
    });

    const pages = (res.data?.query?.pages || {}) as Record<string, any>;
    const photos: CommonsPhoto[] = [];
    for (const page of Object.values(pages)) {
      const ii = page.imageinfo?.[0];
      if (!ii || ii.mime !== "image/jpeg" || (ii.width || 0) < 1000) continue;
      const license: string = ii.extmetadata?.LicenseShortName?.value || "";
      if (!/^(CC\b|CC0|Public domain)/i.test(license)) continue;
      photos.push({
        url: ii.thumburl || ii.url,
        title: page.title as string,
        license,
        width: ii.width,
        height: ii.height,
      });
    }
    // Portrait (taller than wide) first — suits the 9:16 cover layout
    photos.sort((a, b) => {
      const ap = a.height > a.width ? 0 : 1;
      const bp = b.height > b.width ? 0 : 1;
      return ap - bp;
    });

    this.cache.set(artist, photos);
    return photos;
  }

  async generateImage(prompt: string, options: ImageOptions): Promise<string> {
    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    try {
      const artist = options.imageQuery?.trim() || options.artist?.trim() || this.extractArtist(options.headline);
      if (!artist) throw new Error("No artist name could be extracted from the headline");

      const photos = await this.searchPhotos(artist);
      if (photos.length === 0) throw new Error(`No freely-licensed Commons photos found for "${artist}"`);

      const m = path.basename(options.outputFilePath).match(/scene-(\d+)-/);
      const sceneIndex = m ? parseInt(m[1], 10) : 0;
      const photo = photos[sceneIndex % photos.length];
      console.log(
        `    [Photo] ${artist} photo ${sceneIndex % photos.length + 1}/${photos.length}: "${photo.title}" (${photo.license})`
      );

      const download = await axios.get(photo.url, {
        responseType: "arraybuffer",
        headers: API_HEADERS,
        timeout: 60000,
      });
      const filePath = options.outputFilePath.replace(/\.[^.]+$/, ".jpg");
      fs.writeFileSync(filePath, Buffer.from(download.data));
      return filePath;
    } catch (error: any) {
      console.warn(`    ⚠️ Photo fetch notice (${error.message}). Using stylized K-pop procedural visual asset.`);
      return this.fallbackProvider.generateImage(prompt, options);
    }
  }
}
