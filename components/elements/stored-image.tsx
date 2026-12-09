import { FC } from "react"
import type { Image } from "@/lib/data/schema"
import * as s from "./stored-image.css"

/**
 * Renders an Image record without layout shift. With width/height the
 * browser derives the aspect ratio before loading; without them a fixed
 * fallback box is reserved. Display size is controlled by CSS.
 */
export const StoredImage: FC<{
  image: Image
  className?: string
  loading?: "lazy" | "eager"
}> = ({ image, className, loading }) => {
  const hasSize = image.width !== null && image.height !== null
  return (
    <img
      src={image.file.path}
      alt={image.alt}
      className={[s.base, hasSize ? undefined : s.unknownSize, className]
        .filter(Boolean)
        .join(" ")}
      loading={loading}
      decoding="async"
      {...(hasSize ? { width: image.width!, height: image.height! } : {})}
    />
  )
}
