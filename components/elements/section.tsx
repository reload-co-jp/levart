import { FC, ReactNode } from "react"
import * as s from "./page.css"

/** A titled content section with the heading in a side column on wide screens. */
export const Section: FC<{
  id: string
  title: string
  children: ReactNode
}> = ({ id, title, children }) => (
  <section className={s.section} aria-labelledby={id}>
    <h2 id={id} className={s.sectionHeading}>
      {title}
    </h2>
    <div className={s.sectionBody}>{children}</div>
  </section>
)
