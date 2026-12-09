// @vitest-environment node
import { describe, expect, it } from "vitest"
import { checkImageSizes, needsSizeUpdate } from "../image-size-sync"
import { loadFixtures } from "./helpers"

describe("checkImageSizes", () => {
  it("記録と実寸を比べ、未設定・不一致・読取不可を分ける", () => {
    const images = loadFixtures().images
    const [cleared, other] = images
    expect(cleared.width).toBe(1200)
    expect(other.width).toBeNull()

    const sizes: Record<string, { width: number; height: number } | null> = {
      [cleared.file.path]: { width: 1200, height: 800 },
      [other.file.path]: { width: 640, height: 480 },
    }
    const checks = checkImageSizes(images, (p) => sizes[p] ?? null)
    expect(checks.map((c) => c.result)).toEqual(["ok", "unset"])
    expect(checks.filter(needsSizeUpdate).map((c) => c.id)).toEqual([other.id])

    sizes[cleared.file.path] = { width: 800, height: 1200 }
    sizes[other.file.path] = null
    const again = checkImageSizes(images, (p) => sizes[p] ?? null)
    expect(again[0]).toMatchObject({
      result: "mismatch",
      recorded: { width: 1200, height: 800 },
      size: { width: 800, height: 1200 },
    })
    expect(again[1].result).toBe("unreadable")
    expect(again.filter(needsSizeUpdate)).toHaveLength(1)
  })
})
