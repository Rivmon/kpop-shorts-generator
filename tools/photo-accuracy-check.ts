/**
 * Photo accuracy check for PhotoProvider (Wikimedia Commons).
 *
 * Runs the project's own PhotoProvider.searchPhotos() code path for each
 * artist, keeps the top N photos in the order the provider would use them
 * (scene i -> photos[i]), and pulls each file's categories + description so
 * the results can be judged.
 *
 * Usage:
 *   npx tsx tools/photo-accuracy-check.ts --out reports/photo-accuracy/before-raw.json
 *   npx tsx tools/photo-accuracy-check.ts --score reports/photo-accuracy/before-judged.json
 *
 * Judging: copy the raw JSON, set each result's "judgment" to
 * CORRECT | WRONG | UNCERTAIN (+ optional "reason"), then run --score.
 * accuracy = CORRECT / (total - UNCERTAIN).
 */
import fs from "fs";
import path from "path";
import axios from "axios";
import { PhotoProvider } from "../src/providers/image/PhotoProvider";

const ARTISTS = ["ILLIT", "BTS", "ENHYPEN", "Stray Kids", "IVE", "IU", "TAEYEON", "BIGBANG", "ATEEZ", "ZEROBASEONE"];
const TOP_N = 10;
const HEADERS = { "User-Agent": "KpopShortsGenerator/1.0 (personal project; photo accuracy check)" };

type Judgment = "CORRECT" | "WRONG" | "UNCERTAIN" | null;
interface ResultRow {
  rank: number;
  title: string;
  categories: string[];
  description: string;
  judgment: Judgment;
  reason?: string;
}
interface ArtistReport {
  artist: string;
  query: string;
  totalCandidates: number;
  results: ResultRow[];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function withRetry<T>(fn: () => Promise<T>, label: string): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (e: any) {
      const status = e?.response?.status;
      if (status !== 429 || attempt >= 6) throw new Error(`${label}: ${e?.message}`);
      const wait = (parseInt(e.response.headers?.["retry-after"] || "30", 10) + 2) * 1000;
      console.warn(`  429 on ${label}; waiting ${wait / 1000}s`);
      await sleep(wait);
    }
  }
}

async function fetchMeta(titles: string[]): Promise<Record<string, { categories: string[]; description: string }>> {
  const out: Record<string, { categories: string[]; description: string }> = {};
  if (titles.length === 0) return out;
  const res = await withRetry(() => axios.get("https://commons.wikimedia.org/w/api.php", {
    params: {
      action: "query",
      format: "json",
      titles: titles.join("|"),
      prop: "categories|imageinfo",
      clshow: "!hidden",
      cllimit: "max",
      iiprop: "extmetadata",
      iiextmetadatafilter: "ImageDescription|ObjectName",
    },
    headers: HEADERS,
    timeout: 30000,
  }), "meta");
  for (const page of Object.values((res.data?.query?.pages || {}) as Record<string, any>)) {
    const em = page.imageinfo?.[0]?.extmetadata || {};
    const desc = String(em.ImageDescription?.value || em.ObjectName?.value || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 300);
    out[page.title] = {
      categories: (page.categories || []).map((c: any) => String(c.title).replace(/^Category:/, "")),
      description: desc,
    };
  }
  return out;
}

async function collect(outFile: string, artists: string[]) {
  const reports: ArtistReport[] = [];
  for (const artist of artists) {
    const provider = new PhotoProvider();
    const photos: { title: string }[] = await withRetry(() => (provider as any).searchPhotos(artist), `search ${artist}`);
    await sleep(3000);
    const top = photos.slice(0, TOP_N);
    const meta = await fetchMeta(top.map((p) => p.title));
    // Queries the provider tries in order (pre-fix code had a single plain-text query).
    const query = typeof (provider as any).buildQueries === "function"
      ? ((await (provider as any).buildQueries(artist)) as string[]).join("  ||  ")
      : `${artist} filetype:bitmap`;
    reports.push({
      artist,
      query,
      totalCandidates: photos.length,
      results: top.map((p, i) => ({
        rank: i + 1,
        title: p.title,
        categories: meta[p.title]?.categories || [],
        description: meta[p.title]?.description || "",
        judgment: null,
      })),
    });
    await sleep(3000);
    console.log(`${artist}: ${photos.length} candidates`);
    top.forEach((p, i) => console.log(`  ${i + 1}. ${p.title}`));
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(reports, null, 2));
  console.log(`\nWrote ${outFile}`);
}

function score(file: string) {
  const reports: ArtistReport[] = JSON.parse(fs.readFileSync(file, "utf8"));
  let C = 0, W = 0, U = 0;
  console.log("| Artist | Results | CORRECT | WRONG | UNCERTAIN | Accuracy |");
  console.log("|---|---|---|---|---|---|");
  for (const r of reports) {
    const c = r.results.filter((x) => x.judgment === "CORRECT").length;
    const w = r.results.filter((x) => x.judgment === "WRONG").length;
    const u = r.results.filter((x) => x.judgment === "UNCERTAIN").length;
    const unjudged = r.results.length - c - w - u;
    if (unjudged) console.warn(`  ! ${r.artist}: ${unjudged} unjudged rows`);
    C += c; W += w; U += u;
    const acc = c + w ? `${((c / (c + w)) * 100).toFixed(0)}%` : "n/a (0 photos)";
    console.log(`| ${r.artist} | ${r.results.length} | ${c} | ${w} | ${u} | ${acc} |`);
  }
  console.log(`| **Overall** | ${C + W + U} | ${C} | ${W} | ${U} | ${C + W ? ((C / (C + W)) * 100).toFixed(1) + "%" : "n/a"} |`);
}

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
if (flag("--score")) {
  score(flag("--score")!);
} else {
  const only = flag("--artists");
  collect(flag("--out") || "reports/photo-accuracy/raw.json", only ? only.split(",") : ARTISTS).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
