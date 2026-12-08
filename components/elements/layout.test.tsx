import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { Footer, Header, Main, Title } from "./layout"

describe("Title", () => {
  it("renders children text", () => {
    render(<Title>levart</Title>)
    expect(screen.getByText("levart")).toBeInTheDocument()
  })

  it("is not a heading, so each page owns its single h1", () => {
    render(<Title>levart</Title>)
    expect(screen.queryByRole("heading")).toBeNull()
  })

  it("merges a custom className with the default one", () => {
    render(<Title className="custom">Styled</Title>)
    const el = screen.getByText("Styled")
    expect(el).toHaveClass("custom")
    expect(el.classList.length).toBe(2)
  })
})

describe("Header", () => {
  it("renders children inside a header element", () => {
    render(
      <Header>
        <span>content</span>
      </Header>
    )
    const header = screen.getByText("content").closest("header")
    expect(header).not.toBeNull()
  })
})

describe("Main", () => {
  it("renders children inside a main element", () => {
    render(
      <Main>
        <span>body</span>
      </Main>
    )
    expect(screen.getByRole("main")).toHaveTextContent("body")
  })
})

describe("Footer", () => {
  it("renders children inside a footer element", () => {
    render(
      <Footer>
        <p>&copy; levart</p>
      </Footer>
    )
    expect(screen.getByText("© levart")).toBeInTheDocument()
  })
})
