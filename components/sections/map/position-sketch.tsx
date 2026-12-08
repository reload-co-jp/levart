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
          return (
            <a key={p.spot.id} href={paths.spot(p.spot.slug)}>
              <circle
                cx={p.x}
                cy={p.y}
                r={active ? 9 : 6}
                fill={active ? vars.color.accent : vars.color.ink}
              />
              <text
                x={p.x + 12}
                y={p.y + 5}
                fontSize={15}
                fill={vars.color.ink}
                textAnchor={p.x > WIDTH * 0.7 ? "end" : "start"}
                dx={p.x > WIDTH * 0.7 ? -24 : 0}
              >
                {connect ? `${i + 1}. ` : ""}
                {p.spot.name}
              </text>
            </a>
          )
        })}
      </svg>
      <figcaption className={s.caption}>
        位置関係の概略図（緯度・経度から作図。縮尺・道路は表していません）
      </figcaption>
    </figure>
  )
}
