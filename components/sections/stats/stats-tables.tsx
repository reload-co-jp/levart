import { FC } from "react"
import Link from "next/link"
import type { CountRow, TagRow } from "@/lib/data/stats-view"
import { paths } from "@/lib/routing"
import * as s from "./stats.css"

export const StatTiles: FC<{
  items: { label: string; value: number; unit: string }[]
}> = ({ items }) => (
  <dl className={s.tiles}>
    {items.map((item) => (
      <div key={item.label} className={s.tile}>
        <dt className={s.tileLabel}>{item.label}</dt>
        <dd className={s.tileValue}>
          {item.value.toLocaleString("ja-JP")}
          <span className={s.tileUnit}>{item.unit}</span>
        </dd>
      </div>
    ))}
  </dl>
)

/** A two-column count table. Rows arrive in a fixed, non-ranked order. */
export const CountTable: FC<{
  caption: string
  head: string
  unit: string
  rows: CountRow[]
}> = ({ caption, head, unit, rows }) => (
  <table className={s.table}>
    <caption className={s.caption}>{caption}</caption>
    <thead>
      <tr>
        <th scope="col" className={s.headCell}>
          {head}
        </th>
        <th scope="col" className={s.headNumber}>
          {unit}
        </th>
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row.key}>
          <th scope="row" className={s.cell}>
            {row.areaSlug ? (
              <Link href={paths.area(row.areaSlug)}>{row.label}</Link>
            ) : (
              row.label
            )}
          </th>
          <td className={s.number}>{row.count.toLocaleString("ja-JP")}</td>
        </tr>
      ))}
    </tbody>
  </table>
)

export const TagTable: FC<{ rows: TagRow[] }> = ({ rows }) => (
  <table className={s.table}>
    <caption className={s.caption}>体験価値ごとの記述数とスポット数</caption>
    <thead>
      <tr>
        <th scope="col" className={s.headCell}>
          体験価値
        </th>
        <th scope="col" className={s.headNumber}>
          記述
        </th>
        <th scope="col" className={s.headNumber}>
          スポット
        </th>
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row.key}>
          <th scope="row" className={s.cell}>
            {row.label}
          </th>
          <td className={s.number}>
            {row.evidenceCount.toLocaleString("ja-JP")}
          </td>
          <td className={s.number}>{row.spotCount.toLocaleString("ja-JP")}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
