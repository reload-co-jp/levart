import Link from "next/link"
import { FC } from "react"
import { paths } from "@/lib/routing"
import { type Crumb, breadcrumbJsonLd } from "@/lib/structured-data"
import * as s from "./breadcrumbs.css"
import { JsonLd } from "./json-ld"

/**
 * The path to the current page, shown and given to search engines from the
 * same list. The last item is the current page and is not a link.
 */
export const Breadcrumbs: FC<{ items: Crumb[] }> = ({ items }) => (
  <>
    <JsonLd data={breadcrumbJsonLd(items)} />
    <nav aria-label="パンくずリスト" className={s.nav}>
      <ol className={s.list}>
        <li>
          <Link href={paths.home()}>ホーム</Link>
        </li>
        {items.map((item, i) => (
          <li key={item.path}>
            {i === items.length - 1 ? (
              <span aria-current="page">{item.name}</span>
            ) : (
              <Link href={item.path}>{item.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  </>
)
