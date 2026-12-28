import { FC } from "react"
import type { Spot } from "@/lib/data/schema"
import { paths } from "@/lib/routing"
import { vars } from "@/styles/tokens.css"
import * as s from "./position-sketch.css"

const WIDTH = 640
const HEIGHT = 400
const PAD = 48

type Point = { spot: Spot; x: number; y: number }

/** Projects coordinates into the box, keeping the aspect ratio (equirectangular). */
export const projectSpots = (spots: Spot[]): Point[] => {
  const located = spots.filter((sp) => sp.location)
  if (located.length === 0) return []
  const lats = located.map((sp) => sp.location!.latitude)
  const lons = located.map((sp) => sp.location!.longitude)
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2
  const kx = Math.cos((midLat * Math.PI) / 180)
  const minX = Math.min(...lons) * kx
  const maxX = Math.max(...lons) * kx
  const minY = Math.min(...lats)
  const maxY = Math.max(...lats)
  const span = Math.max(maxX - minX, maxY - minY, 1e-6)
  const scale = Math.min((WIDTH - 2 * PAD) / span, (HEIGHT - 2 * PAD) / span)
  const offX = (WIDTH - (maxX - minX) * scale) / 2
  const offY = (HEIGHT - (maxY - minY) * scale) / 2
  return located.map((spot) => ({
    spot,
    x: offX + (spot.location!.longitude * kx - minX) * scale,
    y: HEIGHT - (offY + (spot.location!.latitude - minY) * scale),
  }))
}

const FONT_SIZE = 15
const LABEL_GAP = 12

type Box = { left: number; right: number; top: number; bottom: number }
export type SketchLabel = { x: number; anchor: "start" | "end" }

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

/**
 * Chooses a side for each label so that it covers no other label or point. A
 * label with no free side is `null`: its point still links to the spot and
 * carries the name. `firstId` is placed before the others.
 */
export const placeLabels = (
  points: { id: string; text: string; x: number; y: number }[],
  firstId?: string
): Map<string, SketchLabel | null> => {
  const placed: Box[] = []
  const labels = new Map<string, SketchLabel | null>()
  const ordered = [...points].sort(
    (a, b) => Number(b.id === firstId) - Number(a.id === firstId)
  )
  for (const p of ordered) {
    const width = p.text.length * FONT_SIZE
    const sides = (["start", "end"] as const).map((anchor) => {
      const x = anchor === "start" ? p.x + LABEL_GAP : p.x - LABEL_GAP
      const left = anchor === "start" ? x : x - width
      return {
        label: { x, anchor },
        box: {
          left,
          right: left + width,
          top: p.y - FONT_SIZE * 0.7,
          bottom: p.y + FONT_SIZE * 0.7,
        },
      }
    })
    const free = sides.find(
      ({ box }) =>
        box.left >= 0 &&
        box.right <= WIDTH &&
        !placed.some((other) => overlaps(box, other)) &&
        !points.some(
          (other) =>
            other.id !== p.id &&
            other.x > box.left &&
            other.x < box.right &&
            other.y > box.top &&
            other.y < box.bottom
        )
    )
    if (free) placed.push(free.box)
    labels.set(p.id, free?.label ?? null)
  }
  return labels
}

/**
 * A schematic of relative positions. No map tiles are used; it is not a map
 * for navigation.
 */
export const PositionSketch: FC<{
  spots: Spot[]
  title: string
  highlightId?: string
  /** Draw a line through the spots in the given order (routes). */
  connect?: boolean
}> = ({ spots, title, highlightId, connect = false }) => {
  const points = projectSpots(spots)
  if (points.length < 2) return null
  const textOf = (p: Point, i: number) =>
    `${connect ? `${i + 1}. ` : ""}${p.spot.name}`
  const labels = placeLabels(
    points.map((p, i) => ({
      id: p.spot.id,
      text: textOf(p, i),
      x: p.x,
      y: p.y,
    })),
    highlightId
  )
  return (
    <figure className={s.figure}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={s.svg}
        role="img"
        aria-label={title}
      >
        {connect && (
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke={vars.color.rule}
            strokeWidth={2}
            strokeDasharray="6 6"
          />
        )}
        {points.map((p, i) => {
          const active = p.spot.id === highlightId
          const label = labels.get(p.spot.id)
          return (
            <a
              key={p.spot.id}
              href={paths.spot(p.spot.slug)}
              aria-label={p.spot.name}
            >
              <title>{p.spot.name}</title>
              <circle
                cx={p.x}
                cy={p.y}
                r={active ? 9 : 6}
                fill={active ? vars.color.accent : vars.color.ink}
              />
              {label && (
                <text
                  x={label.x}
                  y={p.y + 5}
                  fontSize={FONT_SIZE}
                  fill={vars.color.ink}
                  textAnchor={label.anchor}
                >
                  {textOf(p, i)}
                </text>
              )}
            </a>
          )
        })}
      </svg>
      <figcaption className={s.caption}>
        位置関係の概略図（緯度・経度から作図。縮尺・道路は表していません。点を選ぶとスポットのページへ移動します）
        <br />
        位置情報:{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          rel="noopener noreferrer"
        >
          © OpenStreetMap contributors
        </a>
        、Wikidata、国土地理院
      </figcaption>
    </figure>
  )
}
