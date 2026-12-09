import { FC, ReactNode } from "react"
import * as s from "./preview-badge.css"

/** Shown only in preview mode, next to records that are not public yet. */
export const PreviewBadge: FC<{ children: ReactNode }> = ({ children }) => (
  <span className={s.badge}>{children}</span>
)

/** Site-wide notice while preview mode is on. */
export const PreviewBanner: FC = () => (
  <p className={s.banner} role="status">
    プレビュー表示（開発環境）: 未公開・未承認のデータも表示しています。
    <PreviewBadge>未公開</PreviewBadge>
    などの印が付いた内容は、本番のサイトには表示されません。
  </p>
)
