import type { Area } from "./schema"

export type AreaTree = {
  byId: Map<string, Area>
  childrenOf: (id: string) => Area[]
  /** From the root down to the parent of `id`. */
  ancestorsOf: (id: string) => Area[]
  /** `id` itself plus every descendant ID. */
  descendantIdsOf: (id: string) => Set<string>
}

export const buildAreaTree = (areas: Area[]): AreaTree => {
  const byId = new Map(areas.map((a) => [a.id, a]))
  const children = new Map<string, Area[]>()
  for (const area of areas) {
    if (area.parentId === null) continue
    const list = children.get(area.parentId) ?? []
    list.push(area)
    children.set(area.parentId, list)
  }
  for (const list of children.values()) {
    list.sort((a, b) => a.sortOrder - b.sortOrder)
  }

  const childrenOf = (id: string) => children.get(id) ?? []

  const ancestorsOf = (id: string) => {
    const result: Area[] = []
    const seen = new Set([id])
    let parentId = byId.get(id)?.parentId ?? null
    while (parentId !== null && !seen.has(parentId)) {
      const parent = byId.get(parentId)
      if (!parent) break
      result.unshift(parent)
      seen.add(parentId)
      parentId = parent.parentId
    }
    return result
  }

  const descendantIdsOf = (id: string) => {
    const result = new Set<string>()
    const stack = [id]
    while (stack.length > 0) {
      const current = stack.pop()!
      if (result.has(current)) continue
      result.add(current)
      for (const child of childrenOf(current)) stack.push(child.id)
    }
    return result
  }

  return { byId, childrenOf, ancestorsOf, descendantIdsOf }
}

/** Returns the IDs of areas that are part of a parent cycle. */
export const findAreaCycles = (areas: Area[]): string[] => {
  const byId = new Map(areas.map((a) => [a.id, a]))
  const inCycle = new Set<string>()
  for (const start of areas) {
    const path: string[] = []
    const seen = new Set<string>()
    let current: Area | undefined = start
    while (current && !seen.has(current.id)) {
      seen.add(current.id)
      path.push(current.id)
      current =
        current.parentId === null ? undefined : byId.get(current.parentId)
    }
    if (current) {
      path.slice(path.indexOf(current.id)).forEach((id) => inCycle.add(id))
    }
  }
  return [...inCycle].sort()
}
