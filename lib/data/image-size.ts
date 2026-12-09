/**
 * Reads the pixel size of an image from its file header, without
 * dependencies. Supports PNG, JPEG, GIF and WebP. For JPEG, the EXIF
 * orientation is applied (browsers rotate the image when displaying it),
 * so the returned size is the size as displayed.
 */
export type ImageFormat = "png" | "jpeg" | "gif" | "webp"

export type ImageSize = {
  width: number
  height: number
  format: ImageFormat
}

const ascii = (buf: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...buf.subarray(start, start + length))

const view = (buf: Uint8Array) =>
  new DataView(buf.buffer, buf.byteOffset, buf.byteLength)

const readPng = (buf: Uint8Array): ImageSize | null => {
  if (buf.length < 24 || ascii(buf, 12, 4) !== "IHDR") return null
  const v = view(buf)
  return { width: v.getUint32(16), height: v.getUint32(20), format: "png" }
}

const readGif = (buf: Uint8Array): ImageSize | null => {
  if (buf.length < 10) return null
  const v = view(buf)
  return {
    width: v.getUint16(6, true),
    height: v.getUint16(8, true),
    format: "gif",
  }
}

const readUint24LE = (buf: Uint8Array, offset: number) =>
  buf[offset] | (buf[offset + 1] << 8) | (buf[offset + 2] << 16)

const readWebp = (buf: Uint8Array): ImageSize | null => {
  if (buf.length < 30) return null
  const chunk = ascii(buf, 12, 4)
  const v = view(buf)
  if (chunk === "VP8 ") {
    return {
      width: v.getUint16(26, true) & 0x3fff,
      height: v.getUint16(28, true) & 0x3fff,
      format: "webp",
    }
  }
  if (chunk === "VP8L") {
    const [b0, b1, b2, b3] = buf.subarray(21, 25)
    return {
      width: 1 + (((b1 & 0x3f) << 8) | b0),
      height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
      format: "webp",
    }
  }
  if (chunk === "VP8X") {
    return {
      width: 1 + readUint24LE(buf, 24),
      height: 1 + readUint24LE(buf, 27),
      format: "webp",
    }
  }
  return null
}

/** EXIF orientation (1–8) from an APP1 segment, or null. */
const readExifOrientation = (
  buf: Uint8Array,
  start: number,
  end: number
): number | null => {
  if (end - start < 14 || ascii(buf, start, 6) !== "Exif\0\0") return null
  const tiff = start + 6
  const order = ascii(buf, tiff, 2)
  if (order !== "II" && order !== "MM") return null
  const little = order === "II"
  const v = view(buf)
  const ifd = tiff + v.getUint32(tiff + 4, little)
  if (ifd + 2 > end) return null
  const count = v.getUint16(ifd, little)
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12
    if (entry + 12 > end) return null
    if (v.getUint16(entry, little) === 0x0112) {
      return v.getUint16(entry + 8, little)
    }
  }
  return null
}

const isStartOfFrame = (marker: number) =>
  marker >= 0xc0 &&
  marker <= 0xcf &&
  marker !== 0xc4 &&
  marker !== 0xc8 &&
  marker !== 0xcc

const readJpeg = (buf: Uint8Array): ImageSize | null => {
  const v = view(buf)
  let offset = 2
  let orientation: number | null = null
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) return null
    const marker = buf[offset + 1]
    // Fill bytes and markers without a length.
    if (marker === 0xff) {
      offset += 1
      continue
    }
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2
      continue
    }
    const length = v.getUint16(offset + 2)
    const segmentStart = offset + 4
    const segmentEnd = offset + 2 + length
    if (marker === 0xe1 && orientation === null) {
      orientation = readExifOrientation(buf, segmentStart, segmentEnd)
    }
    if (isStartOfFrame(marker)) {
      if (segmentStart + 5 > buf.length) return null
      const height = v.getUint16(segmentStart + 1)
      const width = v.getUint16(segmentStart + 3)
      // Orientations 5–8 rotate by 90°, swapping the displayed size.
      const rotated = orientation !== null && orientation >= 5
      return rotated
        ? { width: height, height: width, format: "jpeg" }
        : { width, height, format: "jpeg" }
    }
    if (marker === 0xda || marker === 0xd9) return null
    offset = segmentEnd
  }
  return null
}

/** Returns null for unsupported or malformed files. */
export const readImageSize = (buf: Uint8Array): ImageSize | null => {
  if (buf.length < 4) return null
  if (buf[0] === 0x89 && ascii(buf, 1, 3) === "PNG") return readPng(buf)
  if (buf[0] === 0xff && buf[1] === 0xd8) return readJpeg(buf)
  if (ascii(buf, 0, 4) === "GIF8") return readGif(buf)
  if (ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 4) === "WEBP") {
    return readWebp(buf)
  }
  return null
}
