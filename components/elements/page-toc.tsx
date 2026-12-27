import { FC } from "react"
import * as s from "./page-toc.css"

export type TocItem = { id: string; title: string }

/** Links to the sections of a long page. */
export const PageToc: FC<{ items: TocItem[] }> = ({ items }) =>
  items.length < 3 ? null : (
    <nav aria-label="このページの内容" className={s.nav}>
      <p className={s.heading}>このページの内容</p>
      <ul className={s.list}>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`}>{item.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
