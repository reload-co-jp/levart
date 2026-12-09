import fs from "node:fs"
import path from "node:path"
import { type ImageSize, readImageSize } from "./image-size"

/** Directory served at the site root. */
export const PUBLIC_DIR = path.join(process.cwd(), "public")

/** Absolute file path for a public path such as `/images/a.jpg`. */
export const publicFilePath = (publicPath: string, publicDir = PUBLIC_DIR) =>
  path.join(publicDir, publicPath)

export const localImageExists = (publicPath: string, publicDir = PUBLIC_DIR) =>
  fs.existsSync(publicFilePath(publicPath, publicDir))

/** Pixel size of a local image; null when missing or unreadable. */
export const readLocalImageSize = (
  publicPath: string,
  publicDir = PUBLIC_DIR
): ImageSize | null => {
  const file = publicFilePath(publicPath, publicDir)
  if (!fs.existsSync(file)) return null
  return readImageSize(new Uint8Array(fs.readFileSync(file)))
}
