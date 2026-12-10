/**
 * Synthetic running sessions for the workspace demo. No Garmin requests or model calls.
 * Each array holds one value per kilometre split; the last split may be partial.
 */
export type RunFixture = {
  id: string
  /** Local calendar day, YYYY-MM-DD. */
  date: string
  label: string
  /** Seconds per km for each split. */
  pace: number[]
  /** Average heart rate per split; null when the sensor had no data. */
  hr: (number | null)[]
  cadence: number[]
  /** Net elevation change per split, in metres. */
  elevation: number[]
  /** Split length in km. */
  distances: number[]
}

export const runFixtures: readonly RunFixture[] = [
  {
    id: 'demo-run-09',
    date: '2026-12-09',
    label: 'Lari pagi',
    pace: [410, 402, 398, 395, 400, 405, 408, 412, 400],
    hr: [139, 142, 145, 148, 150, 153, 155, 157, 156],
    cadence: [166, 168, 169, 170, 169, 168, 168, 167, 167],
    elevation: [1, 0, -1, 2, 4, 3, 1, 0, 0],
    distances: [1, 1, 1, 1, 1, 1, 1, 1, 0.4],
  },
  {
    id: 'demo-run-07',
    date: '2026-12-07',
    label: 'Easy run',
    pace: [430, 425, 428, 432, 435],
    hr: [133, 136, 138, 139, 141],
    cadence: [164, 165, 165, 164, 163],
    elevation: [0, 1, 1, 0, 1],
    distances: [1, 1, 1, 1, 1],
  },
  {
    id: 'demo-run-05',
    date: '2026-12-05',
    label: 'Long run',
    pace: [425, 420, 418, 415, 420, 422, 426, 430, 435, 432],
    hr: [135, 138, 141, 143, 146, 148, 150, 152, 154, 155],
    cadence: [164, 165, 166, 167, 166, 166, 165, 165, 164, 164],
    elevation: [0, 2, 0, -1, 3, 1, 2, 4, 0, -1],
    distances: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
]

export function findRun(id: string | undefined): RunFixture {
  return runFixtures.find(run => run.id === id) ?? runFixtures[0]
}
