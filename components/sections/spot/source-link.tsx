import { FC } from "react"
import type { Source } from "@/lib/data/schema"

/** Links to the original; removed or private sources are named but not linked. */
export const SourceLink: FC<{ source: Source }> = ({ source }) => {
  if (source.availability === "removed" || source.availability === "private") {
    return (
      <>
        {source.title}（
        {source.availability === "removed"
          ? "現在は削除されています"
          : "現在は非公開です"}
        ）
      </>
    )
  }
  return (
    <a href={source.canonicalUrl ?? source.url} rel="noopener noreferrer">
      {source.title}
    </a>
  )
}
