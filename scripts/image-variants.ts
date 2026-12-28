/**
 * Writes the resized WebP copies used in `srcset` (see lib/image-variants.ts)
 * to public/images-generated/. Files newer than their original are kept.
 */
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { publicFilePath } from "../lib/data/local-image"
import { getProductionDataset } from "../lib/data/production"
import { imageVariantPath, imageVariantWidths } from "../lib/image-variants"

const CONCURRENCY = 4
const QUALITY = 72

const isFresh = (original: string, variant: string) =>
  fs.existsSync(variant) &&
  fs.statSync(variant).mtimeMs >= fs.statSync(original).mtimeMs

const main = async () => {
  const jobs = getProductionDataset().images.flatMap((image) => {
    const original = publicFilePath(image.file.path)
    return imageVariantWidths(image.width)
      .map((width) => ({
        original,
        width,
        variant: publicFilePath(imageVariantPath(image.file.path, width)),
      }))
      .filter((job) => !isFresh(job.original, job.variant))
  })
  const total = jobs.length
  const worker = async () => {
    for (let job = jobs.pop(); job; job = jobs.pop()) {
      fs.mkdirSync(path.dirname(job.variant), { recursive: true })
      // Written under a temporary name so that an interrupted run never
      // leaves a broken file that looks up to date.
      const temporary = `${job.variant}.tmp`
      await sharp(job.original)
        .rotate()
        .resize({ width: job.width })
        .webp({ quality: QUALITY })
        .toFile(temporary)
      fs.renameSync(temporary, job.variant)
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  console.log(`表示用の縮小画像: ${total}件を生成`)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
