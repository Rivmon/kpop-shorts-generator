# Artist photo accuracy (Wikimedia Commons) — 2026-12-04

## How the search worked before the fix (`src/providers/image/PhotoProvider.ts`, commit fb5a431)

1. **Search term**: `options.imageQuery || options.artist || extractArtist(headline)` (line 95).
   `scripts/generate.ts:236-237` passes `script.artist` verbatim and the scene `imageQuery` for longform split scenes.
2. **API call** (lines 48-62): `GET commons.wikimedia.org/w/api.php` with
   `action=query, generator=search, gsrsearch="<artist> filetype:bitmap", gsrnamespace=6, gsrlimit=40,
   prop=imageinfo, iiprop=url|size|mime|extmetadata, iiurlwidth=1600`.
   That's plain CirrusSearch full text. It matches the word anywhere in the title, description, or categories.
3. **Filtering** (lines 66-78): JPEG only, width ≥ 1000, license starting with `CC`, `CC0`, or `Public domain`. No relevance check of any kind.
4. **Ranking** (lines 66, 80-84): `Object.values(res.data.query.pages)`. `pages` is keyed by page ID, so the
   search relevance order (`page.index`) is lost and results come out in page-ID order, effectively upload age.
   Then a stable sort puts portrait images first.
5. **Selection** (lines 101-103): scene *i* uses `photos[i % photos.length]`.
6. **Fallback** (lines 96-99, 116-119): no artist name, zero photos, or any exception (including HTTP 429) →
   `MockImageProvider` procedural SVG. No retry.
7. **Cache**: an in-memory `Map` per provider instance (one per `generate` run), keyed by the raw search term.

## Root cause

- Plain-text search with no disambiguation and no category filter, so homonyms win:
  ILLIT → Nazareth/Modiin/Poria **Illit** (Israeli towns) and **Illite** (mineral); IVE → Hong Kong **I**nstitute of
  **V**ocational **E**ducation and Institute of the Incarnate Word; BTS → mobile **b**ase **t**ransceiver **s**tations and
  Bratislava airport (IATA code BTS); BIGBANG → the Norwegian band Bigbang, *The Big Bang Theory* sets, and cosmology diagrams;
  ZEROBASEONE → `Kirchenlamitz 2017 zb1.jpg`; ENHYPEN → shopping carts.
- Relevance order was discarded (`Object.values(pages)`), so even when the right photos were in the 40 results,
  a lower-ranked homonym could be used first (BTS: the only real BTS photo came in at position 10).
- Nothing checks a result against the artist, and the provider never falls back to "no photo" when the results are clearly off-topic.
- Text search only works for names that are unique on Commons (IU, TAEYEON, ATEEZ) or that script authors hand-disambiguated.

## Fix

- `src/providers/image/artistCategories.ts`: a map from alias to verified Commons category (latin, hangul, and common
  abbreviations such as `zb1`, `txt`, `skz`). A trailing parenthetical is stripped before lookup, so existing script values like
  `Big Bang (South Korean band)`, `BTS (방탄소년단)`, and `Ive (group)` keep working. `Category:<name>` in `script.artist`
  is an explicit override.
- `PhotoProvider.resolveCategory`: for names not in the map, `Category:<name>` is accepted only when one of its parent
  categories looks like K-pop (`…groups/singers… from South Korea|Japan`, agency categories). That rejects
  `Category:Bigbang` (Norway).
- Search uses `deepcat:"<category>"` (which includes member and year subcategories), then `incategory:"<category>"`.
  If a category resolves but returns no usable photos, the provider uses the procedural visual rather than a
  homonym. Only names that can't be resolved still use plain text search (the old behaviour).
- Search results are put back into relevance order (`page.index`).
- PNG is accepted as well, ranked after JPEG and saved with a `.png` extension. Many recent ILLIT and Stray Kids photos are PNG-only.
- HTTP 429 now gets a retry that honours `Retry-After` (at most 3 attempts) for API calls and image downloads.

## Results (top 10 photos per artist, in the order scenes would use them)

Accuracy = CORRECT / (total − UNCERTAIN).

| Artist | Before | After |
|---|---|---|
| ILLIT | 0% (0/10) | 100% (10/10) |
| BTS | 11% (1/9, 1 uncertain) | 90% (9/10) |
| ENHYPEN | 80% (8/10) | 100% (10/10) |
| Stray Kids | 100% (3/3, only 3 photos found) | 100% (10/10) |
| IVE | 0% (0/10) | 90% (9/10) |
| IU | 100% | 100% |
| TAEYEON | 100% | 100% |
| BIGBANG | 0% (0/10) | 100% (10/10) |
| ATEEZ | 100% | 100% |
| ZEROBASEONE | 90% (9/10) | 100% (9/9, 1 uncertain) |
| **Overall** | **55.4% (51/92)** | **98.0% (97/99)** |

The two remaining WRONG rows come from deepcat pulling in member subcategories: a fans' waiting area at a BTS concert,
and Jang Won-young at a 2018 IZ*ONE event (before IVE debuted).

### Judging rules

A photo of the group or of a current/former member, an official logo, album art, or merchandise, or a performance/event photo of them → CORRECT.
Unrelated people, places, objects, or another group's activity → WRONG. A multi-artist stage that can't be resolved from metadata → UNCERTAIN.
Judgments were made from the title, non-hidden categories, and description. See the `reason` field.

## Files

- `before-raw.json` / `after-raw.json`: what `tools/photo-accuracy-check.ts` collected, using the provider's own `searchPhotos()`.
- `before-judged.json` / `after-judged.json`: the same rows with `judgment` and `reason` added
  (produced by `tools/photo-judgments-{before,after}.cjs`).

To reproduce:

```bash
npx tsx tools/photo-accuracy-check.ts --out reports/photo-accuracy/after-raw.json
node tools/photo-judgments-after.cjs reports/photo-accuracy/after-raw.json reports/photo-accuracy/after-judged.json
npx tsx tools/photo-accuracy-check.ts --score reports/photo-accuracy/after-judged.json
```

Commons search results change over time, so a re-run may return different files than the saved JSON. In that case, re-judge the new rows.
The Commons API throttles bursts with HTTP 429. The tool waits about 3 s between calls and retries.
