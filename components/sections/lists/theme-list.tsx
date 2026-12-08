import Link from "next/link"
import { FC } from "react"
import type { Theme } from "@/lib/data/schema"
import { paths } from "@/lib/routing"
import * as s from "./lists.css"

export const ThemeList: FC<{ themes: Theme[]; headingLevel?: "h2" | "h3" }> = ({
  themes,
  headingLevel: H = "h3",
}) => (
  <ol className={s.list}>
    {themes.map((t) => (
      <li key={t.id} className={s.row}>
        <H className={s.title}>
          <Link href={paths.theme(t.slug)} className={s.link}>
            {t.name}
          </Link>
        </H>
        {t.description && <p className={s.text}>{t.description}</p>}
      </li>
    ))}
  </ol>
)
