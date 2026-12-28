import Link from "next/link"
import { FC } from "react"
import type { Area, Genre } from "@/lib/data/schema"
import { paths } from "@/lib/routing"
import * as s from "./site-links.css"

type Item = { name: string; href: string }

const Group: FC<{ title: string; items: Item[] }> = ({ title, items }) =>
  items.length === 0 ? null : (
    <div>
      <p className={s.heading}>{title}</p>
      <ul className={s.list}>
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  )

/** Footer links to every prefecture and genre page, and to site information. */
export const SiteLinks: FC<{ areas: Area[]; genres: Genre[] }> = ({
  areas,
  genres,
}) => (
  <nav aria-label="地域・ジャンル・サイト情報" className={s.nav}>
    <Group
      title="地域から探す"
      items={areas.map((a) => ({ name: a.name, href: paths.area(a.slug) }))}
    />
    <Group
      title="ジャンルから探す"
      items={genres.map((g) => ({ name: g.name, href: paths.genre(g.slug) }))}
    />
    <Group
      title="サイト情報"
      items={[
        { name: "levartについて・編集方針", href: paths.about() },
        { name: "運営者情報", href: `${paths.about()}#operator` },
        { name: "プライバシーポリシー", href: paths.privacy() },
        { name: "参考にしたレビュー", href: paths.reviews() },
        { name: "掲載データの統計", href: paths.stats() },
      ]}
    />
  </nav>
)
