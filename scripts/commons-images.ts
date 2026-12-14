/**
 * Finds and imports Wikimedia Commons photos for spots.
 *
 *   pnpm images:commons search [--spot <id>]... [--limit <n>] [--refresh]
 *     Searches Commons for spots without an image (or the given spots) and
 *     writes .commons/candidates.json and .commons/candidates.html. Spots
 *     already in candidates.json are not searched again unless --refresh is
 *     given, so repeated runs move on to the next spots. Photos already
 *     registered in data/images.json are left out of the candidates.
 *
 *   pnpm images:commons import [--approve]
 *     Downloads the photos listed under "picks" in .commons/candidates.json,
 *     saves them to public/images/, adds them to data/images.json and sets
 *     the spot's coverImageId when it has none. With --approve the records
 *     are saved as reviewStatus "approved" with today's checkedAt; otherwise
 *     as "unreviewed".
 *
 * Only JPEG files under CC0, public domain, CC BY or CC BY-SA are offered.
 * Photos are fetched as Commons thumbnails with the long edge at 1600 px.
 */
import fs from "node:fs"
import path from "node:path"
import * as prettier from "prettier"
import { PRODUCTION_LOCATION } from "../lib/data/production"

const API = "https://commons.wikimedia.org/w/api.php"
const USER_AGENT =
  process.env.COMMONS_UA ?? "levart-image-import/1.0 (generic client)"
const WORK_DIR = path.join(process.cwd(), ".commons")
const CANDIDATES_FILE = path.join(WORK_DIR, "candidates.json")
const PUBLIC_DIR = path.join(process.cwd(), "public")
const LONG_EDGE = 1600
const MIN_LONG_EDGE = 1200
const REQUEST_INTERVAL_MS = 1000

// --- Types -------------------------------------------------------------------

type Spot = {
  id: string
  name: string
  alternateNames: string[]
  coverImageId: string | null
  publicationStatus: string
}

type ImageRecord = {
  id: string
  file: { storage: string; path: string }
  spotIds: string[]
  [key: string]: unknown
}

type Candidate = {
  title: string
  pageUrl: string
  thumbUrl: string
  width: number
  height: number
  license: string
  licenseUrl: string | null
  artist: string
  date: string | null
  description: string
}

type Pick = { title: string; alt: string }

type SpotCandidates = {
  spotName: string
  queries: string[]
  candidates: Candidate[]
  /** Fill in by hand: the photos to import, in order, each with alt text. */
  picks: Pick[]
}

type ImageInfo = {
  url: string
  descriptionurl: string
  thumburl?: string
  thumbwidth?: number
  thumbheight?: number
  width: number
  height: number
  mime: string
  extmetadata?: Record<string, { value: string }>
}

type FilePage = { title: string; index?: number; imageinfo?: ImageInfo[] }

type ApiResponse = {
  error?: { info: string }
  query?: { pages?: FilePage[] }
}

type CandidatesFile = Record<string, SpotCandidates>

// --- Commons API ---------------------------------------------------------------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

let lastRequest = 0
const politeFetch = async (url: string): Promise<Response> => {
  for (let attempt = 0; attempt < 5; attempt++) {
    const wait = lastRequest + REQUEST_INTERVAL_MS - Date.now()
    if (wait > 0) await sleep(wait)
    lastRequest = Date.now()
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } })
    if (res.status !== 429 && res.status < 500) return res
    const retryAfter = Number(res.headers.get("retry-after")) || 30
    console.warn(
      `  ${res.status} — ${retryAfter} 秒待って再試行します（${attempt + 1}/5）`
    )
    await sleep(retryAfter * 1000)
  }
  throw new Error(`Commons にアクセスできません: ${url}`)
}

const api = async (params: Record<string, string>): Promise<ApiResponse> => {
  const query = new URLSearchParams({
    format: "json",
    formatversion: "2",
    maxlag: "5",
    ...params,
  })
  const res = await politeFetch(`${API}?${query}`)
  if (!res.ok) throw new Error(`Commons API ${res.status}`)
  const json = (await res.json()) as ApiResponse
  if (json.error) throw new Error(`Commons API: ${json.error.info}`)
  return json
}

const stripHtml = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()

const meta = (
  ext: Record<string, { value: string }> | undefined,
  key: string
) => stripHtml(ext?.[key]?.value ?? "")

/** Normalizes a Commons license name, or null if the license is not allowed. */
const normalizeLicense = (
  shortName: string
): { license: string; sharealike: boolean } | null => {
  const s = shortName.trim()
  if (/\b(NC|ND)\b/i.test(s)) return null
  if (/^CC0/i.test(s)) return { license: "CC0 1.0", sharealike: false }
  if (/^public domain$/i.test(s) || /^PD\b/i.test(s))
    return { license: "パブリックドメイン", sharealike: false }
  const m = s.match(/^CC[ -]BY(-SA)?[ -]([0-9.]+)/i)
  if (!m) return null
  const sa = Boolean(m[1])
  return { license: `CC BY${sa ? "-SA" : ""} ${m[2]}`, sharealike: sa }
}

const licenseUrlFor = (license: string, fromCommons: string): string | null => {
  const m = license.match(/^CC (BY(?:-SA)?) ([0-9.]+)$/)
  if (m)
    return `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/`
  if (license === "CC0 1.0")
    return "https://creativecommons.org/publicdomain/zero/1.0/"
  return fromCommons ? fromCommons.replace(/^http:/, "https:") : null
}

const thumbWidth = (w: number, h: number) =>
  w >= h ? Math.min(w, LONG_EDGE) : Math.min(w, Math.round((LONG_EDGE * w) / h))

/** Drops talk-page links, camera notes and wiki names from the Artist field. */
const cleanArtist = (s: string) =>
  s
    .replace(/\s*\(talk[^)]*\).*$/i, "")
    .replace(/\s+Taken with .*$/i, "")
    .replace(/\s+at [A-Za-z]+ Wikipedia$/i, "")
    .replace(/^photo:\s*/i, "")
    .trim()

const toCandidate = (page: FilePage): Candidate | null => {
  const ii = page.imageinfo?.[0]
  if (!ii || ii.mime !== "image/jpeg") return null
  if (Math.max(ii.width, ii.height) < MIN_LONG_EDGE) return null
  const ext = ii.extmetadata ?? {}
  const lic = normalizeLicense(meta(ext, "LicenseShortName"))
  if (!lic) return null
  const date = meta(ext, "DateTimeOriginal").match(/\d{4}-\d{2}-\d{2}/)
  return {
    title: page.title,
    pageUrl: ii.descriptionurl,
    thumbUrl: ii.thumburl ?? ii.url,
    width: ii.width,
    height: ii.height,
    license: lic.license,
    licenseUrl: licenseUrlFor(lic.license, meta(ext, "LicenseUrl")),
    artist: cleanArtist(meta(ext, "Artist")),
    date: date ? date[0] : null,
    description: meta(ext, "ImageDescription").slice(0, 200),
  }
}

const IMAGEINFO = {
  prop: "imageinfo",
  iiprop: "url|size|mime|extmetadata",
  iiextmetadatafilter:
    "LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ImageDescription",
}

const searchFiles = async (query: string): Promise<Candidate[]> => {
  const json = await api({
    action: "query",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "20",
    iiurlwidth: "400",
    ...IMAGEINFO,
  })
  const pages = json.query?.pages ?? []
  return pages
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map(toCandidate)
    .filter((c): c is Candidate => c !== null)
}

const fileInfo = async (
  title: string
): Promise<{ candidate: Candidate; url: string; w: number; h: number }> => {
  const first = await api({ action: "query", titles: title, ...IMAGEINFO })
  const page = first.query?.pages?.[0]
  const ii = page?.imageinfo?.[0]
  if (!ii) throw new Error(`${title} が見つかりません`)
  const width = thumbWidth(ii.width, ii.height)
  const json = await api({
    action: "query",
    titles: title,
    iiurlwidth: String(width),
    ...IMAGEINFO,
  })
  const p = json.query?.pages?.[0]
  const candidate = p ? toCandidate(p) : null
  const info = p?.imageinfo?.[0]
  if (!candidate || !info)
    throw new Error(
      `${title} は取り込めません（JPEG でない・小さすぎる・許可していないライセンスのいずれか）`
    )
  // Commons returns no smaller thumbnail when the original is within the limit.
  if (info.thumburl && info.thumbwidth && info.thumbheight) {
    if (info.thumbwidth < info.width)
      return {
        candidate,
        url: info.thumburl,
        w: info.thumbwidth,
        h: info.thumbheight,
      }
  }
  return { candidate, url: info.url, w: info.width, h: info.height }
}

// --- Data files ----------------------------------------------------------------

const dataFile = (name: string) => path.join(PRODUCTION_LOCATION.dataDir, name)

const readJson = <T>(file: string): T =>
  JSON.parse(fs.readFileSync(file, "utf8")) as T

const writeJson = async (file: string, data: unknown) => {
  const options = (await prettier.resolveConfig(file)) ?? {}
  const output = await prettier.format(JSON.stringify(data), {
    ...options,
    filepath: file,
  })
  fs.writeFileSync(file, output)
}

const spotKey = (spotId: string) => spotId.replace(/^spot-/, "")

const today = () => new Date().toISOString().slice(0, 10)

// --- Commands --------------------------------------------------------------------

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!
  )

const writeHtml = (file: CandidatesFile) => {
  const sections = Object.entries(file).map(([spotId, s]) => {
    const items = s.candidates
      .map(
        (c) => `<figure>
  <a href="${escapeHtml(c.pageUrl)}" target="_blank" rel="noreferrer"><img src="${escapeHtml(c.thumbUrl)}" loading="lazy" alt=""></a>
  <figcaption><code>${escapeHtml(c.title)}</code><br>${c.width}×${c.height} / ${escapeHtml(c.license)} / ${escapeHtml(c.artist)}${c.date ? ` / ${c.date}` : ""}<br><small>${escapeHtml(c.description)}</small></figcaption>
</figure>`
      )
      .join("\n")
    return `<section><h2>${escapeHtml(s.spotName)} <small>${spotId}</small></h2>
<p>検索語: ${s.queries.map(escapeHtml).join(" / ")} — ${s.candidates.length} 件</p>
<div class="grid">${items || "<p>候補なし</p>"}</div></section>`
  })
  const html = `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><title>Commons 画像候補</title>
<style>
body{font-family:system-ui,sans-serif;margin:2rem;color:#222}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1rem}
figure{margin:0}img{width:100%;height:200px;object-fit:cover;background:#eee}
figcaption{font-size:12px;line-height:1.4;word-break:break-all}
section{border-top:1px solid #ccc;padding-top:1rem;margin-top:2rem}
</style></head><body>
<h1>Commons 画像候補</h1>
<p>使う写真のファイル名（File:…）を .commons/candidates.json の picks に、alt とともに記入してください。</p>
${sections.join("\n")}
</body></html>
`
  fs.writeFileSync(path.join(WORK_DIR, "candidates.html"), html)
}

const search = async (spotIds: string[], limit: number, refresh: boolean) => {
  const spots = readJson<Spot[]>(dataFile("spots.json"))
  const images = readJson<ImageRecord[]>(dataFile("images.json"))
  const withImage = new Set(images.flatMap((i) => i.spotIds))
  const registered = new Set(images.map((i) => i.sourceUrl))

  fs.mkdirSync(WORK_DIR, { recursive: true })
  const existing: CandidatesFile = fs.existsSync(CANDIDATES_FILE)
    ? readJson<CandidatesFile>(CANDIDATES_FILE)
    : {}
  const searched = (id: string) => !refresh && id in existing

  let targets: Spot[]
  if (spotIds.length > 0) {
    targets = spotIds.map((id) => {
      const s = spots.find((x) => x.id === id)
      if (!s) throw new Error(`スポット ${id} がありません`)
      return s
    })
    const skipped = targets.filter((s) => searched(s.id))
    for (const s of skipped)
      console.log(`${s.id}: 検索済みのため飛ばします（--refresh で再検索）`)
    targets = targets.filter((s) => !searched(s.id))
  } else {
    const pending = spots
      .filter((s) => s.publicationStatus === "published")
      .filter((s) => !withImage.has(s.id))
    const skipped = pending.filter((s) => searched(s.id)).length
    if (skipped > 0)
      console.log(
        `検索済みの ${skipped} スポットを飛ばします（--refresh で再検索）。`
      )
    targets = pending.filter((s) => !searched(s.id)).slice(0, limit)
  }
  if (targets.length === 0) console.log("検索するスポットはありません。")

  for (const spot of targets) {
    const names = [spot.name, ...spot.alternateNames]
      .map((n) => n.replace(/[（(].*?[）)]/g, "").trim())
      .filter((n, i, a) => n && a.indexOf(n) === i)
      .slice(0, 3)
    console.log(`${spot.id} ${spot.name}`)
    const found = new Map<string, Candidate>()
    for (const q of names) {
      try {
        for (const c of await searchFiles(q))
          if (!registered.has(c.pageUrl)) found.set(c.title, c)
      } catch (e) {
        console.warn(`  検索失敗（${q}）: ${(e as Error).message}`)
      }
    }
    console.log(`  候補 ${found.size} 件`)
    existing[spot.id] = {
      spotName: spot.name,
      queries: names,
      candidates: [...found.values()],
      picks: existing[spot.id]?.picks ?? [],
    }
    fs.writeFileSync(CANDIDATES_FILE, JSON.stringify(existing, null, 2) + "\n")
  }
  writeHtml(existing)
  console.log(
    `\n${path.relative(process.cwd(), CANDIDATES_FILE)} と candidates.html を書き出しました。`
  )
  console.log(
    'picks に { "title": "File:…", "alt": "…" } を記入してから import を実行してください。'
  )
}

const importPicks = async (approve: boolean) => {
  if (!fs.existsSync(CANDIDATES_FILE))
    throw new Error("先に search を実行してください")
  const file = readJson<CandidatesFile>(CANDIDATES_FILE)
  const imagesPath = dataFile("images.json")
  const spotsPath = dataFile("spots.json")
  const images = readJson<ImageRecord[]>(imagesPath)
  const spots = readJson<Spot[]>(spotsPath)
  const knownSources = new Set(images.map((i) => i.sourceUrl))
  let added = 0

  for (const [spotId, entry] of Object.entries(file)) {
    if (entry.picks.length === 0) continue
    const spot = spots.find((s) => s.id === spotId)
    if (!spot) {
      console.warn(`${spotId}: スポットがないため飛ばします`)
      continue
    }
    for (const pick of entry.picks) {
      if (!pick.alt?.trim()) {
        console.warn(`${spotId} ${pick.title}: alt が空のため飛ばします`)
        continue
      }
      const title = pick.title.startsWith("File:")
        ? pick.title
        : `File:${pick.title}`
      const { candidate: c, url, w, h } = await fileInfo(title)
      if (knownSources.has(c.pageUrl)) {
        console.log(`${spotId} ${title}: 登録済み`)
        continue
      }

      const key = spotKey(spotId)
      let n = 1
      while (images.some((i) => i.id === `img-${key}-${n}`)) n++
      const id = `img-${key}-${n}`
      const publicPath = `/images/${key}-${n}.jpg`

      const res = await politeFetch(url)
      if (!res.ok)
        throw new Error(`${title} のダウンロードに失敗: ${res.status}`)
      const bytes = Buffer.from(await res.arrayBuffer())
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8)
        throw new Error(`${title} の応答が JPEG ではありません`)
      fs.writeFileSync(path.join(PUBLIC_DIR, publicPath), bytes)

      const sa = c.license.startsWith("CC BY-SA")
      const resized = w !== c.width || h !== c.height
      const terms = [
        `Wikimedia Commons から取得し、${resized ? "縮小して" : ""}掲載。`,
        sa ? "ライセンスは継承条件（SA）付き。" : "",
        c.date ? `撮影 ${c.date}。` : "",
      ].join("")
      const creator = c.artist || "不明"

      images.push({
        id,
        file: { storage: "local", path: publicPath },
        alt: pick.alt.trim(),
        width: w,
        height: h,
        spotIds: [spotId],
        articleIds: [],
        sourceUrl: c.pageUrl,
        creator,
        creditText: `写真: ${creator}（Wikimedia Commons）`,
        license: c.license,
        licenseUrl: c.licenseUrl,
        usageTerms: terms,
        rightsStatus: "cleared",
        reviewStatus: approve ? "approved" : "unreviewed",
        checkedAt: approve ? today() : null,
      })
      knownSources.add(c.pageUrl)
      if (spot.coverImageId === null) spot.coverImageId = id
      added++
      console.log(`${spotId}: ${id} ← ${title}（${w}×${h}, ${c.license}）`)
    }
  }

  if (added === 0) {
    console.log("追加した画像はありません。")
    return
  }
  await writeJson(imagesPath, images)
  await writeJson(spotsPath, spots)
  console.log(
    `\n${added} 件追加しました。pnpm images:size と pnpm validate:data で確認してください。`
  )
}

// --- CLI -------------------------------------------------------------------------

const main = async () => {
  const [command, ...args] = process.argv.slice(2)
  const values = (flag: string) =>
    args.flatMap((a, i) => (a === flag && args[i + 1] ? [args[i + 1]] : []))

  if (command === "search") {
    const limit = Number(values("--limit")[0] ?? 10)
    await search(values("--spot"), limit, args.includes("--refresh"))
  } else if (command === "import") {
    await importPicks(args.includes("--approve"))
  } else {
    console.log(
      [
        "使い方:",
        "  pnpm images:commons search [--spot <id>]... [--limit <n>] [--refresh]",
        "  pnpm images:commons import [--approve]",
      ].join("\n")
    )
    process.exit(command ? 1 : 0)
  }
}

main().catch((e) => {
  console.error((e as Error).message)
  process.exit(1)
})
