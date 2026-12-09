import { FC, ReactNode } from "react"
import * as s from "./page.css"

/**
 * A titled content section on a white rounded panel. `centered` puts the
 * heading in the middle with a small ornament, for the home page.
 */
export const Section: FC<{
  id: string
  title: string
  centered?: boolean
  children: ReactNode
}> = ({ id, title, centered, children }) => (
  <section className={s.section} aria-labelledby={id}>
    <h2
      id={id}
      className={centered ? s.sectionHeadingCentered : s.sectionHeading}
    >
      {title}
    </h2>
    <div className={s.sectionBody}>{children}</div>
  </section>
)
