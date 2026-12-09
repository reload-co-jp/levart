// @vitest-environment node
import { describe, expect, it } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { readImageSize } from "../image-size"

const sample = (name: string) =>
  new Uint8Array(
    fs.readFileSync(path.join(import.meta.dirname, "image-samples", name))
  )

describe("readImageSize", () => {
  it.each([
    ["sample.png", "png"],
    ["sample.gif", "gif"],
    ["sample.jpg", "jpeg"],
    ["sample-lossy.webp", "webp"],
    ["sample-lossless.webp", "webp"],
    ["sample-alpha.webp", "webp"],
  ])("%s の実寸を読み取る", (file, format) => {
    expect(readImageSize(sample(file))).toEqual({
      width: 30,
      height: 20,
      format,
    })
  })

  it("EXIF で 90° 回転する JPEG は表示上の縦横を返す", () => {
    expect(readImageSize(sample("sample-rotated.jpg"))).toEqual({
      width: 20,
      height: 30,
      format: "jpeg",
    })
  })

  it("未対応・壊れたファイルは null", () => {
    expect(readImageSize(new TextEncoder().encode("not an image"))).toBeNull()
    expect(readImageSize(sample("sample.png").subarray(0, 16))).toBeNull()
    expect(readImageSize(sample("sample.jpg").subarray(0, 40))).toBeNull()
  })
})
