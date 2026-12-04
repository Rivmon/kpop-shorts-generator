// Manual judgments for reports/photo-accuracy/after-raw.json. Default per artist + exceptions.
const fs = require("fs");
const DEFAULT = {
  ILLIT: "ILLIT / member (Moka, Minju, Yunah) per title+category",
  BTS: "BTS / member per title+category",
  ENHYPEN: "Enhypen / member per title+category",
  "Stray Kids": "Stray Kids member per category",
  IVE: "IVE / member per title+category",
  IU: "IU (vocalist) in <year> category",
  TAEYEON: "Taeyeon event category (Flickr-coded titles)",
  BIGBANG: "Big Bang (South Korea) / member category",
  ATEEZ: "Ateez member per category",
  ZEROBASEONE: "ZB1 member per category",
};
const EXCEPT = {
  BTS: { 7: ["WRONG", "fans' waiting area at a BTS concert in Lima, not BTS"] },
  IVE: { 4: ["WRONG", "2018 IZ*ONE first pitch (Jang Won-young with Sakura Miyawaki), another group's activity"] },
  ZEROBASEONE: { 10: ["UNCERTAIN", "KCON LA 2025 multi-artist final stage (also tagged IDID); Sung Han-bin present"] },
};
const [inp, out] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(inp, "utf8"));
for (const a of data) for (const r of a.results) {
  const [j, why] = EXCEPT[a.artist]?.[r.rank] || ["CORRECT", DEFAULT[a.artist]];
  r.judgment = j; r.reason = why;
}
fs.writeFileSync(out, JSON.stringify(data, null, 2));
