import measured from "@/public/measurements.json"

/**
 * What scripts/measure/measure.py found, NEW as `new` and OLD as `old`. Every figure of speed and
 * memory on the site comes from here, so that they always fit each other and the last measurement.
 */
export { measured }

/** The versions that were measured. Change them together with the file. */
export const NEW = "0.34.2"
export const OLD = "0.25"

export type Run = (typeof measured)["new"]

const { cpu, threads, system } = measured.machine

/** What it was measured on, to put in brackets. */
export const MACHINE = `${cpu}, ${threads} threads`
export const SYSTEM = system

export const agentsOf = (run: Run) => run.points.at(-1)![1]
export const peakOf = (run: Run) =>
  Math.round(Math.max(...run.points.map(([, , mb]) => mb)))
export const secondsOf = (run: Run) =>
  run.points.find(([, agents]) => agents === agentsOf(run))![0]

const { new: now, old: before } = measured.start

/** Milliseconds until the first screen, for the headline. The exact figure is in the table below it. */
export const FIRST_SCREEN = Math.round(now.screen_ms)
/** About how many times sooner that is than in 0.25, to the nearest ten. */
export const TIMES_SOONER =
  Math.round(before.screen_ms / now.screen_ms / 10) * 10

/** An axis from zero that has room for the largest value, with a mark at every round step. */
export function axisFor(largest: number) {
  const power = 10 ** Math.floor(Math.log10(largest))
  const step = [0.2, 0.5, 1, 2]
    .map((n) => n * power)
    .find((n) => largest / n <= 5.5)!
  const max = Math.ceil(largest / step) * step
  return {
    max,
    marks: Array.from(
      { length: Math.round(max / step) + 1 },
      (_, i) => i * step
    ),
  }
}
