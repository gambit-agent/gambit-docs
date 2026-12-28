/**
 * A chess knight made of exactly 1,000 dots, one for each agent a workflow can have.
 * Gambit's own start screen draws a chess piece in dots, too.
 */
export type Dot = { x: number; y: number; r: number }

export const KNIGHT_WIDTH = 82
export const KNIGHT_HEIGHT = 114
export const DOT_COUNT = 1000

/** Outline on a field of 100 by 120. `true` marks a hard corner. */
const OUTLINE: [number, number, true?][] = [
  [14, 118, true],
  [14, 109, true],
  [21, 105, true],
  [23, 99],
  [28, 90],
  [37, 81],
  [45, 73],
  [49, 65],
  [48, 60],
  [41, 62],
  [34, 67],
  [28, 74],
  [23, 78, true],
  [18, 76],
  [16, 72, true],
  [11, 71],
  [8, 66],
  [9, 59],
  [15, 50],
  [20, 41],
  [24, 32],
  [30, 25],
  [34, 19],
  [34, 6, true],
  [42, 14],
  [48, 18],
  [59, 21],
  [70, 29],
  [78, 42],
  [82, 58],
  [81, 76],
  [77, 91],
  [77, 99],
  [79, 105, true],
  [86, 109, true],
  [86, 118, true],
]

/** Lines without dots: the mouth, the jaw, the mane and the rings of the foot. */
const GROOVES: [number, number, number, number][] = [
  [12, 69, 22, 66],
  [44, 48, 50, 60],
  [44, 27, 55, 38],
  [55, 38, 62, 52],
  [62, 52, 64, 68],
  [64, 68, 60, 86],
  [21, 105, 79, 105],
  [24, 98, 77, 98],
]
const EYE = { x: 31, y: 38, r: 2.6 }

function smooth(points: typeof OUTLINE): [number, number][] {
  const out: [number, number][] = []
  const n = points.length
  for (let i = 0; i < n; i++) {
    const p1 = points[i]
    const p2 = points[(i + 1) % n]
    // At a hard corner the curve has no neighbour to bend towards.
    const p0 = p1[2] ? p1 : points[(i - 1 + n) % n]
    const p3 = p2[2] ? p2 : points[(i + 2) % n]
    for (let s = 0; s < 8; s++) {
      const t = s / 8
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)
      out.push([at(0), at(1)])
    }
  }
  return out
}

function distanceToLine(
  x: number,
  y: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const dx = x2 - x1
  const dy = y2 - y1
  const length = dx * dx + dy * dy
  const t = length
    ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / length))
    : 0
  return Math.hypot(x - x1 - t * dx, y - y1 - t * dy)
}

/** How far a point is inside the outline, or below zero outside. */
function depth(polygon: [number, number][], x: number, y: number) {
  let inside = false
  let nearest = Infinity
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside
    nearest = Math.min(nearest, distanceToLine(x, y, xi, yi, xj, yj))
  }
  return inside ? nearest : -nearest
}

export function knightDots(): Dot[] {
  const polygon = smooth(OUTLINE)

  const place = (gap: number) => {
    const found: { x: number; y: number; depth: number }[] = []
    let row = 0
    for (let y = 5; y < 119; y += gap * 0.866, row++) {
      for (let x = 5 + (row % 2) * gap * 0.5; x < 90; x += gap) {
        const inside = depth(polygon, x, y)
        if (inside < 0.5) continue
        if (Math.hypot(x - EYE.x, y - EYE.y) < EYE.r) continue
        if (GROOVES.some((g) => distanceToLine(x, y, ...g) < 0.85)) continue
        found.push({ x, y, depth: inside })
      }
    }
    return found
  }

  // The closest grid that still has enough dots.
  let gap = 3
  while (place(gap).length < DOT_COUNT) gap -= 0.01
  const found = place(gap)
  // What is too much goes from the rim, where nobody misses it.
  const extra = new Set(
    [...found]
      .sort((a, b) => a.depth - b.depth)
      .slice(0, found.length - DOT_COUNT)
  )

  return found
    .filter((dot) => !extra.has(dot))
    .map(({ x, y, depth: inside }) => {
      // Light from the upper left on a rounded body: the slope of the depth stands in for its shape.
      const slope = (dx: number, dy: number) =>
        Math.min(12, depth(polygon, x + dx, y + dy)) -
        Math.min(12, depth(polygon, x - dx, y - dy))
      const light = (slope(1.5, 0) + slope(0, 1.5)) / 6
      const size = 0.33 + 0.13 * light + 0.05 * Math.min(1, inside / 8)
      return {
        x: x - 6,
        y: y - 5,
        r: gap * Math.max(0.17, Math.min(0.47, size)),
      }
    })
}
