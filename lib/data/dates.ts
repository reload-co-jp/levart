const DAY_MS = 24 * 60 * 60 * 1000
const JST_OFFSET_MS = 9 * 60 * 60 * 1000

/**
 * Converts a date string to a day number on the Japan calendar.
 * `YYYY-MM-DD` is taken as that calendar day; date-times are converted to JST.
 */
export const toJstDay = (value: string | Date): number => {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number)
    return Date.UTC(y, m - 1, d) / DAY_MS
  }
  const time = typeof value === "string" ? Date.parse(value) : value.getTime()
  return Math.floor((time + JST_OFFSET_MS) / DAY_MS)
}
