import { FC } from "react"
import type { Image } from "@/lib/data/schema"
import { imageSrcSet } from "@/lib/image-variants"
import * as s from "./stored-image.css"

/**
 * Renders an Image record without layout shift. With width/height the
 * browser derives the aspect ratio before loading; without them a fixed
 * fallback box is reserved. Display size is controlled by CSS; `sizes` tells the
 * browser about it so that it can pick a smaller copy.
 */
export const StoredImage: FC<{
  image: Pick<Image, "file" | "alt" | "width" | "height">
  className?: string
  loading?: "lazy" | "eager"
  /** Displayed width, as in the `sizes` attribute of `<img>`. */
  sizes?: string
  /** For the main image at the top of a page: fetched before the others. */
  priority?: boolean
}> = ({ image, className, loading, sizes = "100vw", priority }) => {
  const hasSize = image.width !== null && image.height !== null
  const srcSet = imageSrcSet(image.file.path, image.width)
  return (
    <img
      {...(srcSet && { srcSet, sizes })}
      src={image.file.path}
      alt={image.alt}
      className={[s.base, hasSize ? undefined : s.unknownSize, className]
        .filter(Boolean)
        .join(" ")}
      loading={loading}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      {...(hasSize ? { width: image.width!, height: image.height! } : {})}
    />
  )
}
