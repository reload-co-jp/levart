import { FC } from "react"
import type { Image } from "@/lib/data/schema"

/**
 * Renders an Image record. Width/height (when known) let the browser
 * reserve space; CSS still controls the displayed size.
 */
export const StoredImage: FC<{
  image: Image
  className?: string
  loading?: "lazy" | "eager"
}> = ({ image, className, loading }) => (
  <img
    src={image.file.path}
    alt={image.alt}
    className={className}
    loading={loading}
    {...(image.width !== null && image.height !== null
      ? { width: image.width, height: image.height }
      : {})}
  />
)
