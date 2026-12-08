import { FC, ReactNode } from "react"
import * as s from "./page-header.css"

export const PageHeader: FC<{
  title: string
  kicker?: ReactNode
  lead?: ReactNode
}> = ({ title, kicker, lead }) => (
  <header className={s.header}>
    {kicker && <div className={s.kicker}>{kicker}</div>}
    <h1 className={s.heading}>{title}</h1>
    {lead && <p className={s.lead}>{lead}</p>}
  </header>
)
