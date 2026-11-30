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

  it('x^2 - 2x - 4: average 1, u = √5', () => {
    expect(lines('x^2 - 2x - 4')).toEqual([
      'Make the leading coefficient 1: x^2 - 2x - 4 = 0',
      'Find the average of the roots: x = -\\frac{B}{2} \\pm u = 1 \\pm u',
      'Use the product of the roots: (1 + u)(1 - u) = 1^2 - u^2 = -4',
      'Solve for u squared: u^2 = 1^2 - (-4) = 1 - (-4) = 5',
      'Find u: u = \\sqrt{5}',
      'Write the roots: x = 1 \\pm \\sqrt{5}',
    ])
    expect(solve('x^2 - 2x - 4').steps.at(-1)!.explanation).toBe(
      'Put $u = \\sqrt{5}$ back into $x = 1 \\pm u$. As decimals, x ≈ 3.24 or x ≈ -1.24 (rounded to 2 decimal places).',
    )
  })

  it('2x^2 - 4x - 6: divide by 2 first, then u = 2', () => {
    const { steps } = solve('2x^2 - 4x - 6')
    expect(steps[0]).toEqual({
      title: 'Make the leading coefficient 1',
      explanation:
        'Divide every term by $a = 2$ so the equation starts with $x^2$. This does not change the roots. Now $B = -2$ and $C = -3$.',
      math: 'x^2 - 2x - 3 = 0',
    })
    expect(lines('2x^2 - 4x - 6').slice(1)).toEqual([
      'Find the average of the roots: x = -\\frac{B}{2} \\pm u = 1 \\pm u',
      'Use the product of the roots: (1 + u)(1 - u) = 1^2 - u^2 = -3',
      'Solve for u squared: u^2 = 1^2 - (-3) = 1 - (-3) = 4',
      'Find u: u = \\sqrt{4} = 2',
      'Write the roots: x = 3 \\text{ or } x = -1',
    ])
  })

  it('x^2 + 1: u^2 = -1, so no real roots', () => {
    expect(lines('x^2 + 1').slice(1)).toEqual([
      'Find the average of the roots: x = -\\frac{B}{2} \\pm u = 0 \\pm u',
      'Use the product of the roots: (0 + u)(0 - u) = 0^2 - u^2 = 1',
      'Solve for u squared: u^2 = 0^2 - 1 = 0 - 1 = -1',
      'No real roots: u^2 = -1 < 0',
    ])
    const { steps, roots } = solve('x^2 + 1')
    expect(steps.at(-1)!.explanation).toBe(
      '$u^2 = -1$ is negative, but no real number squared is negative, so there are no real roots.',
    )
    expect(roots).toBeNull()
  })
})
