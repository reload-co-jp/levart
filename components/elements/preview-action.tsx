"use client"
import { FC, ReactNode, useState } from "react"
import type { PreviewAction } from "@/app/api/preview/route.dev"
import { PreviewBadge } from "./preview-badge"
import * as s from "./preview-badge.css"

/**
 * Preview mode only: edits data/ through the dev server, then reloads the
 * page. Render it only when `isPreviewMode()` is true.
 */
export const PreviewActionButton: FC<{
  action: PreviewAction
  id: string
  children: ReactNode
}> = ({ action, id, children }) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const run = async () => {
    setBusy(true)
    setError(undefined)
    const res = await fetch("/api/preview/", {
      method: "POST",
      body: JSON.stringify({ action, id }),
    })
    setBusy(false)
    if (!res.ok) {
      setError(await res.text())
      return
    }
    location.reload()
  }
  return (
    <>
      <button type="button" className={s.action} onClick={run} disabled={busy}>
        {children}
      </button>
      {error && <span role="alert">{error}</span>}
    </>
  )
}

/** A preview badge followed by the button that resolves it. */
export const PreviewPending: FC<{
  label: string
  action: PreviewAction
  id: string
  children: ReactNode
}> = ({ label, ...button }) => (
  <>
    <PreviewBadge>{label}</PreviewBadge>
    <PreviewActionButton {...button} />
  </>
)
