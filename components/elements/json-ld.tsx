import { FC } from "react"

/** Renders schema.org structured data. */
export const JsonLd: FC<{ data: Record<string, unknown> }> = ({ data }) => (
  <script
    type="application/ld+json"
    // JSON.stringify output with `<` escaped cannot close the script element.
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    }}
  />
)
