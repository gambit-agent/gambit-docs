import data from "@/public/comparison.json"

/** What scripts/compare found. Every figure of the page of comparisons comes from here. */
export const comparison = data

export type Spread = { mid: number; low: number; high: number }
type Agent = (typeof data)["agents"][number]
export type FigureKey =
  | "size_mb"
  | "screen_ms"
  | "typing_ms"
  | "idle_mb"
  | "turn_ms"
  | "peak_mb"
  | "request_kb"

export const valueOf = (from: Agent, key: FigureKey) => {
  const value = from[key]
  return typeof value === "number" ? value : value.mid
}

const digits = (value: number) => (value < 10 ? 1 : 0)
export const show = (value: number) =>
  value.toLocaleString("en", {
    minimumFractionDigits: digits(value),
    maximumFractionDigits: digits(value),
  })

/** The agents from the least to the most. */
export const ranked = (key: FigureKey) =>
  [...data.agents].sort((a, b) => valueOf(a, key) - valueOf(b, key))

export const gambit = data.agents.find(({ agent }) => agent === "gambit")!
export const others = data.agents.filter(({ agent }) => agent !== "gambit")

/**
 * How Gambit does in one figure, in words that follow the data: nobody has to remember to change them
 * when another agent gets ahead. Rounded so that it never says more than was measured.
 */
export function standing(key: FigureKey) {
  const order = ranked(key)
  const own = valueOf(gambit, key)
  const place = order.indexOf(gambit)
  if (place > 0) {
    const ahead = order.slice(0, place).map(({ title }) => title)
    const names =
      ahead.length > 1
        ? `${ahead.slice(0, -1).join(", ")} and ${ahead.at(-1)}`
        : ahead[0]
    return `${names} ${ahead.length > 1 ? "need" : "needs"} less than Gambit.`
  }
  const ratio = valueOf(order[1], key) / own
  const times = ratio < 10 ? Math.floor(ratio * 10) / 10 : Math.floor(ratio)
  return ratio < 1.05
    ? `Gambit and ${order[1].title} are level.`
    : `Next is ${order[1].title}, with ${times} times as much.`
}
