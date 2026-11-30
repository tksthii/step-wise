import { describe, expect, it } from 'vitest'
import { poShenLoh } from './poShenLoh'
import { Rational } from './rational'
import { toStandardForm } from './standardForm'

function equation(text: string) {
  const eq = toStandardForm(text)
  if (eq.kind !== 'quadratic') throw new Error(`expected quadratic, got ${eq.kind}`)
  return eq
}

describe('poShenLoh applies', () => {
  it('has an id and a name', () => {
    expect([poShenLoh.id, poShenLoh.name]).toEqual(['po-shen-loh', 'Po-Shen Loh method'])
  })

  it.each(['x^2 - 6x + 5', 'x^2 - 2x - 4', '2x^2 - 4x - 6', 'x^2 + 1', 'x^2/2 - x/3 = 1'])('%s: always applies', (text) => {
    expect(poShenLoh.applies(equation(text))).toEqual({ ok: true })
  })
})

const solve = (text: string) => poShenLoh.solve(equation(text))
const lines = (text: string) => solve(text).steps.map((s) => `${s.title}: ${s.math}`)

describe('poShenLoh steps', () => {
  it('x^2 - 6x + 5: average 3, u = 2, roots 5 and 1', () => {
    expect(lines('x^2 - 6x + 5')).toEqual([
      'Make the leading coefficient 1: x^2 - 6x + 5 = 0',
      'Find the average of the roots: x = -\\frac{B}{2} \\pm u = 3 \\pm u',
      'Use the product of the roots: (3 + u)(3 - u) = 3^2 - u^2 = 5',
      'Solve for u squared: u^2 = 3^2 - 5 = 9 - 5 = 4',
      'Find u: u = \\sqrt{4} = 2',
      'Write the roots: x = 5 \\text{ or } x = 1',
    ])
    expect(solve('x^2 - 6x + 5').steps.at(-1)!.explanation).toBe(
      'Put $u = 2$ back into $x = 3 \\pm u$: $x = 3 + 2 = 5$ or $x = 3 - 2 = 1$.',
    )
    expect(solve('x^2 - 6x + 5').roots?.rationalRoots()).toEqual([new Rational(5), new Rational(1)])
  })
})
