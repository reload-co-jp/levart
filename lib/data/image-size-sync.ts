import type { Image } from "./schema"

type Size = { width: number; height: number }

export type ImageSizeCheck =
  | { id: string; path: string; result: "ok"; size: Size }
  /** Recorded size is missing; `size` is what the file has. */
  | { id: string; path: string; result: "unset"; size: Size }
  | { id: string; path: string; result: "mismatch"; size: Size; recorded: Size }
  /** File missing, or its format cannot be read. */
  | { id: string; path: string; result: "unreadable" }

/** Compares each image's recorded width/height with its file. */
export const checkImageSizes = (
  images: Pick<Image, "id" | "file" | "width" | "height">[],
  sizeOf: (publicPath: string) => Size | null
): ImageSizeCheck[] =>
  images.map((image) => {
    const { id } = image
    const path = image.file.path
    const actual = sizeOf(path)
    if (!actual) return { id, path, result: "unreadable" }
    const size = { width: actual.width, height: actual.height }
    if (image.width === null || image.height === null) {
      return { id, path, result: "unset", size }
    }
    if (image.width !== size.width || image.height !== size.height) {
      return {
        id,
        path,
        result: "mismatch",
        size,
        recorded: { width: image.width, height: image.height },
      }
    }
    return { id, path, result: "ok", size }
  })

/** Whether `--write` would change this record. */
export const needsSizeUpdate = (
  check: ImageSizeCheck
): check is Extract<ImageSizeCheck, { result: "unset" | "mismatch" }> =>
  check.result === "unset" || check.result === "mismatch"
