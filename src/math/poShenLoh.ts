import type { SolvingMethod } from './solvingMethod'

export const poShenLoh: SolvingMethod = {
  id: 'po-shen-loh',
  name: 'Po-Shen Loh method',

  // every quadratic can be divided by a, so this always works
  applies() {
    return { ok: true }
  },

  solve() {
    throw new Error('not implemented yet')
  },
}
