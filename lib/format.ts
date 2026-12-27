import { toJstDay } from "./data/dates"
import type { FactType } from "./data/schema"

/** `2026-03-01` → `2026年3月1日` (Japan calendar). */
export const formatDate = (value: string): string => {
  const day = toJstDay(value)
  const d = new Date(day * 24 * 60 * 60 * 1000)
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`
}

const languageNames = new Intl.DisplayNames(["ja"], { type: "language" })

/** Language of the original text, e.g. `en` → `英語`. */
export const formatLanguage = (code: string): string => {
  try {
    return languageNames.of(code) ?? code
  } catch {
    return code
  }
}

export const factTypeLabels: Record<FactType, string> = {
  openingHours: "営業時間",
  closedDays: "休業日",
  fee: "料金",
  access: "アクセス",
  reservation: "予約",
  seasonalOperation: "季節営業",
  other: "その他",
}

const HEADLINE_FACTS: FactType[] = ["access", "fee", "openingHours"]

/**
 * What a page can answer about a visit, e.g. `アクセス・料金`. Names only
 * the kinds of facts given, so that a title never promises missing ones.
 */
export const factHeadline = (facts: { factType: FactType }[]): string =>
  HEADLINE_FACTS.filter((type) => facts.some((f) => f.factType === type))
    .map((type) => factTypeLabels[type])
    .join("・")

export const firsthandLabels = {
  firsthand: "投稿者自身の体験",
  secondhand: "伝聞・引用",
  unclear: "体験の有無は不明",
} as const

export const experienceTypeLabels = {
  visit: "訪問",
  stay: "宿泊",
  dining: "飲食",
  transit: "移動",
  event: "イベント",
  other: "その他",
} as const

export const sentimentLabels = {
  positive: "肯定的",
  mixed: "肯定・否定の両面",
  negative: "否定的",
  neutral: "中立",
  unclear: "判断できない",
} as const

export const sourceTypeLabels = {
  review: "レビュー",
  forumPost: "掲示板への投稿",
  article: "記事",
  video: "動画",
  official: "公式情報",
  other: "その他",
} as const

export const spotTypeLabels = {
  facility: "施設",
  naturalFeature: "自然地形",
  area: "地域",
  experience: "体験",
  other: "その他",
} as const
