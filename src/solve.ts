import { completingSquare } from './math/completingSquare'
import type { ExactRoot } from './math/exactRoot'
import { factoring } from './math/factoring'
import { poShenLoh } from './math/poShenLoh'
import { quadraticFormula } from './math/quadraticFormula'
import { reducedDiscriminant } from './math/reducedDiscriminant'
import type { Applicability } from './math/solvingMethod'
import { squareRoot, squareRootRearranging } from './math/squareRoot'
import { toStandardForm, type StandardForm } from './math/standardForm'
import type { Step } from './math/step'
import { vieta } from './math/vieta'

const METHODS = [factoring, squareRoot, completingSquare, quadraticFormula, reducedDiscriminant, vieta, poShenLoh]

/** One tab: the rearranging steps, then the method's own; empty when the method does not apply. */
export interface MethodResult {
  id: string
  name: string
  applies: Applicability
  steps: Step[]
}

export type SolveResult =
  | { kind: 'error'; message: string }
  | {
      kind: 'quadratic'
      methods: MethodResult[]
      recommended: string
      roots: ExactRoot | null
    }
  | Exclude<StandardForm, { kind: 'quadratic' }>

/** Everything the UI needs for one equation; never throws. */
export function solveEquation(text: string): SolveResult {
  let form: StandardForm
  try {
    form = toStandardForm(text)
  } catch (e) {
    return { kind: 'error', message: e instanceof Error ? e.message : String(e) }
  }
  if (form.kind !== 'quadratic') return form
  const eq = form
  const methods = METHODS.map(({ id, name, applies, solve }) => {
    const result = applies(eq)
    if (!result.ok) return { id, name, applies: result, steps: [] }
    const rearranging = id === squareRoot.id ? squareRootRearranging(eq, form.steps) : form.steps
    return { id, name, applies: result, steps: [...rearranging, ...solve(eq).steps] }
  })
  const ok = (id: string) => methods.find((m) => m.id === id)!.applies.ok
  const recommended = ok('square-root') ? 'square-root' : ok('factoring') ? 'factoring' : 'quadratic-formula'
  // every method finds the same roots; the quadratic formula always applies
  return { kind: 'quadratic', methods, recommended, roots: quadraticFormula.solve(eq).roots }
}
