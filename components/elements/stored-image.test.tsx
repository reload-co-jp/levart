import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import type { Image } from "@/lib/data/schema"
import { StoredImage } from "./stored-image"

const image = (overrides: Partial<Image> = {}): Image => ({
  id: "fx-img",
  file: { storage: "local", path: "/images/fx.jpg" },
  alt: "【架空】代替テキスト",
  width: 1200,
  height: 800,
  spotIds: [],
  articleIds: [],
  sourceUrl: null,
  creator: null,
  creditText: "【架空】",
  license: "【架空】",
  licenseUrl: null,
  usageTerms: null,
  rightsStatus: "cleared",
  reviewStatus: "approved",
  checkedAt: "2026-01-01",
  ...overrides,
})

describe("StoredImage", () => {
  it("sets intrinsic size and alt text", () => {
    render(<StoredImage image={image()} />)
    const img = screen.getByAltText("【架空】代替テキスト")
    expect(img).toHaveAttribute("width", "1200")
    expect(img).toHaveAttribute("height", "800")
    expect(img).toHaveAttribute("src", "/images/fx.jpg")
  })

  it("offers the smaller copies that exist for its size", () => {
    render(<StoredImage image={image()} sizes="50vw" />)
    const img = screen.getByAltText("【架空】代替テキスト")
    expect(img).toHaveAttribute(
      "srcset",
      "/images-generated/480/fx.webp 480w, /images-generated/960/fx.webp 960w, /images/fx.jpg 1200w"
    )
    expect(img).toHaveAttribute("sizes", "50vw")
  })

  it("offers no copies for small images", () => {
    render(<StoredImage image={image({ width: 400, height: 300 })} />)
    expect(screen.getByAltText("【架空】代替テキスト")).not.toHaveAttribute(
      "srcset"
    )
  })

  it("reserves a fallback box when the size is unknown", () => {
    render(
      <StoredImage
        image={image({ width: null, height: null })}
        className="slot"
      />
    )
    const img = screen.getByAltText("【架空】代替テキスト")
    expect(img).not.toHaveAttribute("width")
    expect(img.classList.length).toBe(3) // base + fallback + slot
    expect(img).toHaveClass("slot")
  })
})
