import { findAreaCycles } from "./area-tree"
import { type Dataset, indexById } from "./dataset"
import { FIXTURE_ID_PREFIX } from "./policy"
import { isSourceUsable, isSpotPublic } from "./visibility"

export type ValidationIssue = {
  /** Entity kind, e.g. `spots`. */
  entity: string
  id: string
  message: string
}

export type ValidationResult = {
  errors: ValidationIssue[]
  warnings: ValidationIssue[]
}

export type ValidateOptions = {
  /** Production data must not contain fixture IDs. */
  production: boolean
  /** When given, local image files must exist (checked by validate:data). */
  localImageExists?: (publicPath: string) => boolean
  /**
   * When given, recorded width/height must match the file. Returns null
   * when the file is missing or its format cannot be read.
   */
  localImageSize?: (
    publicPath: string
  ) => { width: number; height: number } | null
}

export const formatIssue = (issue: ValidationIssue) =>
  `[${issue.entity}] ${issue.id}: ${issue.message}`

/**
 * Cross-reference and editorial-rule checks on a schema-valid dataset.
 * Errors must fail the build; warnings are reported only.
 */
export const validateDataset = (
  ds: Dataset,
  { production, localImageExists, localImageSize }: ValidateOptions
): ValidationResult => {
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []
  const error = (entity: string, id: string, message: string) =>
    errors.push({ entity, id, message })
  const warn = (entity: string, id: string, message: string) =>
    warnings.push({ entity, id, message })

  // --- IDs and slugs ------------------------------------------------------
  const allIds = new Map<string, string>()
  for (const [entity, items] of Object.entries(ds) as [
    string,
    { id: string }[],
  ][]) {
    for (const item of items) {
      const other = allIds.get(item.id)
      if (other)
        error(entity, item.id, `ID が重複しています（${other} と重複）`)
      else allIds.set(item.id, entity)
      if (production && item.id.startsWith(FIXTURE_ID_PREFIX)) {
        error(
          entity,
          item.id,
          `本番データにテスト用 ID（${FIXTURE_ID_PREFIX}）は使えません`
        )
      }
    }
  }
  const slugged = {
    areas: ds.areas,
    genres: ds.genres,
    themes: ds.themes,
    spots: ds.spots,
    routes: ds.routes,
    articles: ds.articles,
  }
  for (const [entity, items] of Object.entries(slugged)) {
    const seen = new Set<string>()
    for (const item of items) {
      if (seen.has(item.slug))
        error(entity, item.id, `slug "${item.slug}" が重複しています`)
      seen.add(item.slug)
    }
  }

  const areas = indexById(ds.areas)
  const genres = indexById(ds.genres)
  const themes = indexById(ds.themes)
  const aspectTags = indexById(ds.aspectTags)
  const spots = indexById(ds.spots)
  const sources = indexById(ds.sources)
  const images = indexById(ds.images)
  const articles = indexById(ds.articles)

  /** Checks a reference; for public items, inactive masters are errors too. */
  const ref = <T>(
    entity: string,
    id: string,
    field: string,
    target: Map<string, T>,
    targetId: string | null,
    options: { mustBeActive?: boolean } = {}
  ) => {
    if (targetId === null) return
    const found = target.get(targetId)
    if (!found) {
      error(
        entity,
        id,
        `${field} が存在しない ID "${targetId}" を参照しています`
      )
    } else if (
      options.mustBeActive &&
      (found as { isActive?: boolean }).isActive === false
    ) {
      error(
        entity,
        id,
        `${field} が無効化された "${targetId}" を参照しています`
      )
    }
  }

  // --- Areas --------------------------------------------------------------
  for (const area of ds.areas) {
    ref("areas", area.id, "parentId", areas, area.parentId)
  }
  for (const id of findAreaCycles(ds.areas)) {
    error("areas", id, "親子関係が循環しています")
  }

  // --- Spots --------------------------------------------------------------
  for (const spot of ds.spots) {
    const active = { mustBeActive: isSpotPublic(spot) }
    ref("spots", spot.id, "areaId", areas, spot.areaId)
    spot.genreIds.forEach((g) =>
      ref("spots", spot.id, "genreIds", genres, g, active)
    )
    spot.themeIds.forEach((t) =>
      ref("spots", spot.id, "themeIds", themes, t, active)
    )
    ref("spots", spot.id, "coverImageId", images, spot.coverImageId)
    if (isSpotPublic(spot) && spot.overview === null) {
      error("spots", spot.id, "公開する Spot には overview（概要）が必要です")
    }
    for (const sourceId of spot.background?.sourceIds ?? []) {
      ref("spots", spot.id, "background.sourceIds", sources, sourceId)
      const source = sources.get(sourceId)
      if (isSpotPublic(spot) && source && !isSourceUsable(source)) {
        warn(
          "spots",
          spot.id,
          `背景の出典 "${sourceId}" は未確認のため表示されません`
        )
      }
    }
  }

  // --- SpotFacts ----------------------------------------------------------
  const factKeys = new Set<string>()
  for (const fact of ds.spotFacts) {
    ref("spotFacts", fact.id, "spotId", spots, fact.spotId)
    if (fact.reviewStatus === "approved") {
      if (fact.checkedAt === null)
        error("spotFacts", fact.id, "approved には checkedAt が必要です")
      if (fact.sourceUrl === null)
        error("spotFacts", fact.id, "approved には sourceUrl が必要です")
    }
    if (fact.validFrom && fact.validUntil && fact.validFrom > fact.validUntil) {
      error("spotFacts", fact.id, "validFrom が validUntil より後です")
    }
    if (fact.factType !== "other") {
      const key = `${fact.spotId}/${fact.factType}`
      if (factKeys.has(key)) {
        error(
          "spotFacts",
          fact.id,
          `同じ Spot の ${fact.factType} が複数あります（最新の1件のみ保持）`
        )
      }
      factKeys.add(key)
    }
  }

  // --- Sources ------------------------------------------------------------
  for (const source of ds.sources) {
    if (source.reviewStatus === "approved" && source.checkedAt === null) {
      error("sources", source.id, "approved には checkedAt が必要です")
    }
  }

  // --- ReviewEvidence -----------------------------------------------------
  for (const ev of ds.reviewEvidence) {
    ref("reviewEvidence", ev.id, "sourceId", sources, ev.sourceId)
    ref("reviewEvidence", ev.id, "spotId", spots, ev.spotId)
    ev.aspectTagIds.forEach((t) =>
      ref("reviewEvidence", ev.id, "aspectTagIds", aspectTags, t, {
        mustBeActive: ev.reviewStatus === "approved",
      })
    )
    if (ev.reviewStatus === "approved" && ev.checkedAt === null) {
      error("reviewEvidence", ev.id, "approved には checkedAt が必要です")
    }
    const source = sources.get(ev.sourceId)
    if (
      ev.firsthandStatus === "firsthand" &&
      source &&
      !isSourceUsable(source)
    ) {
      warn(
        "reviewEvidence",
        ev.id,
        "firsthand と判定していますが、参照先 Source が未確認です"
      )
    }
    if (ev.reviewStatus === "approved" && source && !isSourceUsable(source)) {
      warn(
        "reviewEvidence",
        ev.id,
        "参照先 Source が approved でないため公開されません"
      )
    }
  }

  // --- Images -------------------------------------------------------------
  for (const image of ds.images) {
    image.spotIds.forEach((s) => ref("images", image.id, "spotIds", spots, s))
    image.articleIds.forEach((a) =>
      ref("images", image.id, "articleIds", articles, a)
    )
    if (image.rightsStatus === "cleared") {
      if (image.license === null)
        error("images", image.id, "cleared には license が必要です")
      if (image.creditText === null)
        error("images", image.id, "cleared には creditText が必要です")
    }
    if (image.reviewStatus === "approved" && image.alt.trim() === "") {
      error(
        "images",
        image.id,
        "approved の画像には alt（代替テキスト）が必要です"
      )
    }
    if ((image.width === null) !== (image.height === null)) {
      error(
        "images",
        image.id,
        "width と height は両方指定するか、両方 null にしてください"
      )
    }
    if (image.rightsStatus === "cleared" && image.width === null) {
      warn(
        "images",
        image.id,
        "width・height が未設定です（表示時にレイアウトがずれる場合があります。pnpm images:size --write で設定できます）"
      )
    }
    if (localImageExists && !localImageExists(image.file.path)) {
      error(
        "images",
        image.id,
        `画像ファイル public${image.file.path} がありません`
      )
    }
    const actual = localImageSize?.(image.file.path) ?? null
    if (
      actual &&
      image.width !== null &&
      image.height !== null &&
      (actual.width !== image.width || actual.height !== image.height)
    ) {
      error(
        "images",
        image.id,
        `width・height（${image.width}×${image.height}）が画像ファイルの実寸（${actual.width}×${actual.height}）と異なります（pnpm images:size --write で修正できます）`
      )
    }
    if (image.reviewStatus === "approved" && image.checkedAt === null) {
      error("images", image.id, "approved には checkedAt が必要です")
    }
  }

  // --- Routes -------------------------------------------------------------
  for (const route of ds.routes) {
    const active = { mustBeActive: route.publicationStatus === "published" }
    route.areaIds.forEach((a) => ref("routes", route.id, "areaIds", areas, a))
    route.themeIds.forEach((t) =>
      ref("routes", route.id, "themeIds", themes, t, active)
    )
    const orders = new Set<number>()
    for (const stop of route.stops) {
      ref("routes", route.id, "stops.spotId", spots, stop.spotId)
      if (orders.has(stop.order))
        error(
          "routes",
          route.id,
          `stops の order ${stop.order} が重複しています`
        )
      orders.add(stop.order)
      const spot = spots.get(stop.spotId)
      if (
        route.publicationStatus === "published" &&
        spot &&
        !isSpotPublic(spot)
      ) {
        warn(
          "routes",
          route.id,
          `非公開の Spot "${spot.id}" を含むため公開されません`
        )
      }
    }
  }

  // --- Articles -----------------------------------------------------------
  for (const article of ds.articles) {
    const published = article.publicationStatus === "published"
    const active = { mustBeActive: published }
    if (article.filePath !== `${article.slug}.mdx`) {
      error(
        "articles",
        article.id,
        `slug "${article.slug}" とファイル名 "${article.filePath}" が一致しません`
      )
    }
    if (/^#\s/m.test(article.body)) {
      error(
        "articles",
        article.id,
        "本文に h1（# 見出し）は使えません。タイトルは Frontmatter の title を使い、本文は ## から始めてください"
      )
    }
    if (published && article.commercialDisclosure === null) {
      error(
        "articles",
        article.id,
        "公開記事は commercialDisclosure を設定してください（関係がなければ none）"
      )
    }
    if (published && article.publishedAt === null) {
      error("articles", article.id, "公開記事には publishedAt が必要です")
    }
    for (const { spotId } of article.spotRefs) {
      ref("articles", article.id, "spotRefs.spotId", spots, spotId)
      const spot = spots.get(spotId)
      if (published && spot && !isSpotPublic(spot)) {
        warn(
          "articles",
          article.id,
          `非公開の Spot "${spotId}" への参照は表示されません`
        )
      }
    }
    article.themeIds.forEach((t) =>
      ref("articles", article.id, "themeIds", themes, t, active)
    )
    article.areaIds.forEach((a) =>
      ref("articles", article.id, "areaIds", areas, a)
    )
    for (const sourceId of article.sourceIds) {
      ref("articles", article.id, "sourceIds", sources, sourceId)
      const source = sources.get(sourceId)
      if (published && source && !isSourceUsable(source)) {
        warn(
          "articles",
          article.id,
          `未確認の Source "${sourceId}" は出典として表示されません`
        )
      }
    }
    ref("articles", article.id, "coverImageId", images, article.coverImageId)
  }

  return { errors, warnings }
}
