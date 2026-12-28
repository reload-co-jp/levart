import Link from "next/link"
import { FC } from "react"
import { type SpotCard, groupByPrefecture } from "@/lib/data/spot-card"
import { paths } from "@/lib/routing"
import * as s from "./spot-groups.css"
import { SpotIndex } from "./spot-index"

/** Spot cards under a heading per prefecture, linked to its area page. */
export const SpotGroups: FC<{
  items: SpotCard[]
  headingLevel?: "h2" | "h3"
}> = ({ items, headingLevel: H = "h2" }) => (
  <>
    {groupByPrefecture(items).map(({ prefecture, cards }) => (
      <section key={prefecture?.slug ?? "other"} className={s.group}>
        <H className={s.heading}>
          {prefecture ? (
            <Link href={paths.area(prefecture.slug)}>{prefecture.name}</Link>
          ) : (
            "その他の地域"
          )}
        </H>
        <SpotIndex items={cards} headingLevel={H === "h2" ? "h3" : "h4"} />
      </section>
    ))}
  </>
)
