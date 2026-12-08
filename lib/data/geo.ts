import type { Spot } from "./schema"

const EARTH_RADIUS_KM = 6371

/** Great-circle distance in kilometres. */
export const distanceKm = (
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
) => {
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLon = rad(b.longitude - a.longitude)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

export const NEARBY_RADIUS_KM = 15
export const NEARBY_LIMIT = 5

export type NearbySpot = { spot: Spot; distanceKm: number }

/**
 * Other spots within a straight-line radius, nearest first. Spots without
 * coordinates are never guessed into the list.
 */
export const findNearbySpots = (
  origin: Spot,
  spots: Spot[],
  { radiusKm = NEARBY_RADIUS_KM, limit = NEARBY_LIMIT } = {}
): NearbySpot[] => {
  if (!origin.location) return []
  const from = origin.location
  return spots
    .filter((s) => s.id !== origin.id && s.location)
    .map((spot) => ({ spot, distanceKm: distanceKm(from, spot.location!) }))
    .filter((n) => n.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit)
}

/** External map links (no tiles are embedded or stored). */
export const mapLinks = (location: { latitude: number; longitude: number }) => {
  const { latitude: lat, longitude: lon } = location
  return {
    openStreetMap: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`,
    googleMaps: `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`,
  }
}
