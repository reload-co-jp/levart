import { ComponentProps, FC, ReactNode } from "react"
import * as s from "./layout.css"

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

export const Title: FC<ComponentProps<"p">> = ({
  className,
  children,
  ...props
}) => (
  <p className={cx(s.title, className)} {...props}>
    {children}
  </p>
)

export const Header: FC<{ children: ReactNode }> = ({ children }) => (
  <header className={s.header}>
    <div className={s.headerInner}>{children}</div>
  </header>
)

export const Main: FC<{ children: ReactNode }> = ({ children }) => (
  <main className={s.main}>{children}</main>
)

export const Footer: FC<{ children: ReactNode }> = ({ children }) => (
  <footer className={s.footer}>
    <div className={s.footerInner}>{children}</div>
  </footer>
)

export const titleLinkClass = s.titleLink
export const taglineClass = s.tagline
export const navClass = s.nav
