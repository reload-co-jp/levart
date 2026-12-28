/**
 * Smaller WebP copies of the images in `public/images/`, written by
 * `pnpm images:variants` before the dev server and the build start. The
 * originals stay as they are and remain the `src` fallback and OGP image.
 */
export const IMAGE_VARIANT_WIDTHS = [480, 960] as const

export const IMAGE_VARIANT_DIR = "/images-generated"

/** `/images/a.jpg` → `/images-generated/480/a.webp` */
export const imageVariantPath = (path: string, width: number) =>
  `${IMAGE_VARIANT_DIR}/${width}/${path
    .replace(/^\/images\//, "")
    .replace(/\.[^./]+$/, "")}.webp`

/** Variants narrower than the original. None when its width is unknown. */
export const imageVariantWidths = (width: number | null): number[] =>
  width === null ? [] : IMAGE_VARIANT_WIDTHS.filter((w) => w < width)

export const imageSrcSet = (
  path: string,
  width: number | null
): string | undefined => {
  const widths = imageVariantWidths(width)
  if (widths.length === 0) return undefined
  return [
    ...widths.map((w) => `${imageVariantPath(path, w)} ${w}w`),
    `${path} ${width}w`,
  ].join(", ")
}
