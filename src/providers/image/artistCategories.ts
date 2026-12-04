/**
 * Artist name -> Wikimedia Commons category disambiguation.
 *
 * Plain full-text search on Commons matches anything containing the word:
 * "ILLIT" hits the Israeli towns Nazareth/Modiin/Poria Illit, "IVE" hits
 * vocational institutes, "BTS" hits base stations and Bratislava airport,
 * "BIGBANG" hits the Norwegian band and cosmology diagrams. Searching inside
 * the artist's own Commons category (deepcat:) avoids all of these.
 *
 * Keys are normalized with normalizeArtistKey(). Every category below was
 * verified to exist on Commons (2026-12-04) with K-pop parent categories.
 * Add entries here when a new artist shows wrong photos; script authors can
 * also bypass this map by setting script.artist to "Category:<name>".
 */
const CATEGORY_ALIASES: Record<string, string[]> = {
  "Illit": ["illit", "아일릿"],
  "BTS": ["bts", "bangtan", "bangtanboys", "방탄소년단"],
  "Enhypen": ["enhypen", "엔하이픈"],
  "Stray Kids": ["straykids", "skz", "스트레이키즈"],
  "Ive": ["ive", "아이브"],
  "IU (vocalist)": ["iu", "아이유", "leejieun"],
  "Taeyeon": ["taeyeon", "kimtaeyeon", "태연"],
  "Big Bang (musical group from South Korea)": ["bigbang", "빅뱅"],
  "Ateez": ["ateez", "에이티즈"],
  "Zerobaseone": ["zerobaseone", "zb1", "제로베이스원"],
  "Tomorrow X Together": ["tomorrowxtogether", "txt", "투모로우바이투게더"],
  "Seventeen (musical group from South Korea)": ["seventeen", "svt", "세븐틴"],
  "Twice (musical group)": ["twice", "트와이스"],
  "TWS": ["tws", "투어스"],
  "XLOV": ["xlov"],
  "Hearts2Hearts": ["hearts2hearts", "h2h", "하츠투하츠"],
  "NiziU": ["niziu", "니쥬"],
  "Riize": ["riize", "라이즈"],
  "Rescene": ["rescene", "리센느"],
  "Super Junior": ["superjunior", "슈퍼주니어"],
  "Lee Tae-min": ["taemin", "leetaemin", "태민"],
  "Le Sserafim": ["lesserafim", "르세라핌"],
  "NewJeans": ["newjeans", "뉴진스"],
  "Aespa (musical group)": ["aespa", "에스파"],
  "Blackpink": ["blackpink", "블랙핑크"],
  "Babymonster": ["babymonster", "베이비몬스터"],
  "NCT (musical group)": ["nct"],
  "NCT 127": ["nct127"],
  "NCT Dream": ["nctdream"],
  "Itzy": ["itzy", "있지"],
  "Nmixx": ["nmixx", "엔믹스"],
  "Kiss of Life": ["kissoflife", "kiof", "키스오브라이프"],
  "Red Velvet (musical group)": ["redvelvet", "레드벨벳"],
  "Girls' Generation": ["girlsgeneration", "snsd", "소녀시대"],
  "(G)I-dle": ["gidle", "idle", "여자아이들"],
  "Treasure (musical group)": ["treasure", "트레저"],
  "BOYNEXTDOOR": ["boynextdoor", "bnd", "보이넥스트도어"],
  "The Boyz": ["theboyz", "더보이즈"],
  "Day6": ["day6", "데이식스"],
  "Kep1er": ["kep1er", "케플러"],
  "Fromis 9": ["fromis9", "프로미스나인"],
  "Exo (musical group)": ["exo", "엑소"],
  "SHINee": ["shinee", "샤이니"],
  "Monsta X": ["monstax", "몬스타엑스"],
  "Cortis": ["cortis", "코르티스"],
  "Meovv": ["meovv", "미야오"],
  "KiiiKiii": ["kiiikiii", "키키"],
  "Fin.K.L": ["finkl", "핑클"],
  "Psy": ["psy", "싸이"],
};

/** Lowercase, NFKC, letters/digits only: "Big Bang" / "BIGBANG" -> "bigbang". */
export function normalizeArtistKey(name: string): string {
  return name.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

const KEY_TO_CATEGORY = new Map<string, string>();
for (const [category, aliases] of Object.entries(CATEGORY_ALIASES)) {
  for (const alias of aliases) KEY_TO_CATEGORY.set(normalizeArtistKey(alias), category);
}

/** Strips a trailing disambiguator: "Big Bang (South Korean band)" -> "Big Bang". */
export function stripParenthetical(name: string): string {
  return name.replace(/\s*[(（][^)）]*[)）]\s*$/, "").trim();
}

/**
 * Returns the Commons category (without "Category:" prefix) for an artist
 * search term, or null if unknown. Accepts explicit "Category:Foo" overrides.
 */
export function lookupArtistCategory(artist: string): string | null {
  const trimmed = artist.trim();
  const explicit = trimmed.match(/^category\s*:\s*(.+)$/i);
  if (explicit) return explicit[1].trim();
  return (
    KEY_TO_CATEGORY.get(normalizeArtistKey(trimmed)) ??
    KEY_TO_CATEGORY.get(normalizeArtistKey(stripParenthetical(trimmed))) ??
    null
  );
}

/**
 * Parent categories that mark a Commons category as a K-pop / J-pop act.
 * Used to auto-accept "Category:<artist>" for artists missing from the map
 * while rejecting homonyms (e.g. Category:Bigbang = Norwegian band).
 */
export const KPOP_PARENT_CATEGORY =
  /\b(?:groups?|bands?|singers?|vocalists?|rappers?|idols?|musicians?|actors|actresses)\b[^;]*\bfrom (?:South Korea|Japan)\b|K-pop|JYP Nation|SM Town|YG Family|Big Hit Music|Belift Lab|Pledis|WAKEONE|HYBE/i;
