import fs from "fs";
import path from "path";
import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import { IImageProvider, ImageOptions } from "./types";
import { MockImageProvider } from "./MockImageProvider";
import { KPOP_PARENT_CATEGORY, lookupArtistCategory, stripParenthetical } from "./artistCategories";

interface CommonsPhoto {
  url: string;
  title: string;
  license: string;
  mime: string;
  width: number;
  height: number;
}

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const API_HEADERS = {
  "User-Agent": "KpopShortsGenerator/1.0 (personal project; Wikimedia Commons API photo fetch)",
};
const ACCEPTED_MIME = new Set(["image/jpeg", "image/png"]);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** axios GET that retries on HTTP 429 (honours Retry-After up to 60s, max 3 tries). */
async function getWithRetry(url: string, config: AxiosRequestConfig): Promise<AxiosResponse> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await axios.get(url, { headers: API_HEADERS, ...config });
    } catch (error: any) {
      if (error?.response?.status !== 429 || attempt >= 3) throw error;
      const retryAfter = Math.min(parseInt(error.response.headers?.["retry-after"] || "10", 10) || 10, 60);
      console.warn(`    [Photo] Wikimedia rate limit (429); retrying in ${retryAfter}s`);
      await sleep((retryAfter + 1) * 1000);
    }
  }
}

async function commonsGet(params: Record<string, string | number>): Promise<any> {
  const res = await getWithRetry(COMMONS_API, {
    params: { action: "query", format: "json", ...params },
    timeout: 30000,
  });
  return res.data;
}

/**
 * Fetches real, freely-licensed artist photos from Wikimedia Commons
 * (CC / public-domain only) so videos can show the actual artist instead of
 * generated placeholders — at zero cost and without DALL-E credits.
 *
 * Search term: scene imageQuery > script.artist > artist parsed from headline.
 * The term is resolved to the artist's Commons category (static map in
 * artistCategories.ts, then an auto-check of "Category:<name>" against K-pop
 * parent categories) and photos are searched with deepcat:/incategory:, so
 * homonyms (ILLIT -> Israeli towns, IVE -> institutes, BTS -> base stations)
 * are excluded. Only unresolvable names fall back to plain full-text search.
 *
 * Different scenes rotate through the results in Commons relevance order
 * (scene index is parsed from the output file name, e.g.
 * "scene-2-scene-1.svg"); JPEG and portrait photos are preferred for the 9:16
 * layout. Any failure falls back to the procedural Mock visual so the
 * pipeline never breaks.
 */
export class PhotoProvider implements IImageProvider {
  name = "PhotoProvider";
  private fallbackProvider = new MockImageProvider();
  private cache = new Map<string, CommonsPhoto[]>();
  private categoryCache = new Map<string, string | null>();

  private extractArtist(headline?: string): string | null {
    if (!headline) return null;
    const lead = headline.match(/^\s*([A-Za-z0-9][A-Za-z0-9 &.'+\-]*[A-Za-z0-9])\s*[、,，:：!！?？]/);
    if (lead) return lead[1].trim();
    const latin = headline.match(/([A-Z][A-Za-z0-9]+(?:\s+[A-Z][A-Za-z0-9]+)+|[A-Z]{2,})/);
    if (latin) return latin[1].trim();
    return null;
  }

  /** Commons category for the artist (no "Category:" prefix), or null. */
  async resolveCategory(artist: string): Promise<string | null> {
    const mapped = lookupArtistCategory(artist);
    if (mapped) return mapped;
    if (this.categoryCache.has(artist)) return this.categoryCache.get(artist)!;

    // Unmapped: accept Category:<name> only if it is filed under a K-pop
    // parent category (rejects e.g. Category:Bigbang, the Norwegian band).
    const candidates = [...new Set([artist.trim(), stripParenthetical(artist)])].filter(Boolean);
    let resolved: string | null = null;
    try {
      const data = await commonsGet({
        titles: candidates.map((c) => `Category:${c}`).join("|"),
        prop: "categories",
        clshow: "!hidden",
        cllimit: "max",
      });
      const pages = Object.values((data?.query?.pages || {}) as Record<string, any>);
      for (const candidate of candidates) {
        const page = pages.find((p) => p.title === `Category:${candidate}` && p.missing === undefined);
        const parents: string[] = (page?.categories || []).map((c: any) => String(c.title));
        if (parents.some((t) => KPOP_PARENT_CATEGORY.test(t))) {
          resolved = candidate;
          break;
        }
      }
    } catch (error: any) {
      console.warn(`    [Photo] Category lookup failed for "${artist}" (${error.message})`);
    }
    this.categoryCache.set(artist, resolved);
    return resolved;
  }

  /** Full-text search queries to try in order for this artist. */
  async buildQueries(artist: string): Promise<string[]> {
    const category = await this.resolveCategory(artist);
    if (category) {
      const quoted = category.replace(/"/g, "");
      // deepcat covers member/year subcategories; incategory is the fallback
      // if the deepcat service is unavailable. No plain-text fallback here —
      // a procedural visual beats a photo of the wrong subject.
      return [`deepcat:"${quoted}" filetype:bitmap`, `incategory:"${quoted}" filetype:bitmap`];
    }
    return [`${artist} filetype:bitmap`];
  }

  private async runSearch(query: string): Promise<CommonsPhoto[]> {
    const data = await commonsGet({
      generator: "search",
      gsrsearch: query,
      gsrnamespace: 6, // File:
      gsrlimit: 40,
      prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata",
      iiurlwidth: 1600,
    });
    if (data?.warnings?.search) {
      console.warn(`    [Photo] Commons search warning for ${query}: ${JSON.stringify(data.warnings.search)}`);
    }

    // `pages` is keyed by page id, so restore search relevance order via `index`.
    const pages = Object.values((data?.query?.pages || {}) as Record<string, any>).sort(
      (a, b) => (a.index ?? 0) - (b.index ?? 0)
    );
    const photos: CommonsPhoto[] = [];
    for (const page of pages) {
      const ii = page.imageinfo?.[0];
      if (!ii || !ACCEPTED_MIME.has(ii.mime) || (ii.width || 0) < 1000) continue;
      const license: string = ii.extmetadata?.LicenseShortName?.value || "";
      if (!/^(CC\b|CC0|Public domain)/i.test(license)) continue;
      photos.push({
        url: ii.thumburl || ii.url,
        title: page.title as string,
        license,
        mime: ii.mime,
        width: ii.width,
        height: ii.height,
      });
    }
    // Stable sort: JPEG before PNG (PNGs are more often logos/graphics), then
    // portrait (taller than wide) first — suits the 9:16 cover layout.
    const rank = (p: CommonsPhoto) => (p.mime === "image/jpeg" ? 0 : 2) + (p.height > p.width ? 0 : 1);
    photos.sort((a, b) => rank(a) - rank(b));
    return photos;
  }

  async searchPhotos(artist: string): Promise<CommonsPhoto[]> {
    const cached = this.cache.get(artist);
    if (cached) return cached;

    let photos: CommonsPhoto[] = [];
    for (const query of await this.buildQueries(artist)) {
      photos = await this.runSearch(query);
      if (photos.length > 0) {
        console.log(`    [Photo] "${artist}" -> ${query} (${photos.length} photos)`);
        break;
      }
    }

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

      const download = await getWithRetry(photo.url, {
        responseType: "arraybuffer",
        timeout: 60000,
      });
      const ext = photo.mime === "image/png" ? ".png" : ".jpg";
      const filePath = options.outputFilePath.replace(/\.[^.]+$/, ext);
      fs.writeFileSync(filePath, Buffer.from(download.data));
      return filePath;
    } catch (error: any) {
      console.warn(`    ⚠️ Photo fetch notice (${error.message}). Using stylized K-pop procedural visual asset.`);
      return this.fallbackProvider.generateImage(prompt, options);
    }
  }
}
