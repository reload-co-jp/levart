import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { getPublicDataset } from "@/lib/data/production"
import { type AreaNode, buildAreaIndex } from "@/lib/data/views"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"
import * as s from "./page.css"

export const metadata: Metadata = pageMetadata({
  title: "都道府県・地域から観光スポットを探す",
  description:
    "levart で紹介している場所を、都道府県・市区町村などの地域から探せます。",
  path: paths.areas(),
})

const Tree = ({ nodes }: { nodes: AreaNode[] }) => (
  <ul className={s.tree}>
    {nodes.map(({ area, children }) => (
      <li key={area.id}>
        <Link href={paths.area(area.slug)}>{area.name}</Link>
        {children.length > 0 && <Tree nodes={children} />}
      </li>
    ))}
  </ul>
)

const Page = () => {
  const roots = buildAreaIndex(getPublicDataset())
  return (
    <div className={page.container}>
      <Breadcrumbs items={[{ name: "地域", path: paths.areas() }]} />
      <PageHeader
        title="地域から探す"
        lead="掲載中のスポットや記事がある地域を表示しています。"
      />
      {roots.length > 0 ? (
        <Tree nodes={roots} />
      ) : (
        <p className={page.note}>現在、掲載中の地域はありません。</p>
      )}
    </div>
  )
}

export default Page
