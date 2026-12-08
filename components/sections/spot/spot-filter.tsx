"use client"

import { FC, useState } from "react"
import type { SpotSummary } from "@/lib/data/spot-view"
import { SpotIndex } from "./spot-index"
import * as s from "./spot-filter.css"

type Option = { id: string; name: string }

/**
 * Narrows the spot list by genre or by experience value. Without JavaScript
 * the full list is shown. Counts are not displayed.
 */
export const SpotFilter: FC<{
  items: SpotSummary[]
  genres: Option[]
  aspectTags: Option[]
}> = ({ items, genres, aspectTags }) => {
  const [genre, setGenre] = useState<string | null>(null)
  const [tag, setTag] = useState<string | null>(null)

  const visible = items.filter(
    (i) =>
      (genre === null || i.spot.genreIds.includes(genre)) &&
      (tag === null || i.aspectTagIds.includes(tag))
  )

  const group = (
    label: string,
    options: Option[],
    current: string | null,
    set: (id: string | null) => void
  ) =>
    options.length > 0 && (
      <fieldset className={s.group}>
        <legend className={s.legend}>{label}</legend>
        <div className={s.options}>
          {[
            { id: null, name: "すべて" } as { id: string | null; name: string },
            ...options,
          ].map((o) => (
            <button
              key={o.id ?? "all"}
              type="button"
              className={s.option}
              aria-pressed={current === o.id}
              onClick={() => set(o.id)}
            >
              {o.name}
            </button>
          ))}
        </div>
      </fieldset>
    )

  return (
    <>
      <div className={s.panel}>
        {group("ジャンル", genres, genre, setGenre)}
        {group(
          "体験価値（確認できた記述に見られるもの）",
          aspectTags,
          tag,
          setTag
        )}
      </div>
      {visible.length > 0 ? (
        <SpotIndex items={visible} />
      ) : (
        <p className={s.empty}>条件に合うスポットはありません。</p>
      )}
    </>
  )
}
