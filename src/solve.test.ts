import { describe, expect, it } from 'vitest'
import { solveEquation } from './solve'

describe('solveEquation', () => {
  it('quadratic: rearranging steps, formula steps and roots', () => {
    const result = solveEquation('x^2 = 3x + 4')
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    expect(result.rearranging.map((s) => s.title)).toEqual(['Move everything to the left side', 'Collect like terms'])
    expect(result.formula[0].title).toBe('Identify a, b and c')
    expect(result.roots?.toLatex()).toBe('x = 4 \\text{ or } x = -1')
  })

  it('no real roots gives null roots', () => {
    const result = solveEquation('x^2 + 1 = 0')
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    expect(result.roots).toBeNull()
  })

  it('parse errors become an error result with the friendly message', () => {
    expect(solveEquation('x^2 + (')).toEqual({ kind: 'error', message: 'Something is missing after (' })
  })

  it('linear keeps its steps and root', () => {
    const result = solveEquation('2x + 3 = 7')
    if (result.kind !== 'linear') throw new Error(result.kind)
    expect(result.message).toBe('This is a linear equation')
    expect(result.root.toString()).toBe('2')
    expect(result.steps.at(-1)?.math).toBe('x = 2')
  })

  it('not-quadratic keeps its message and steps', () => {
    const result = solveEquation('x^3 = 1')
    expect(result.kind).toBe('not-quadratic')
    if (result.kind === 'not-quadratic') expect(result.message).toBe('Not a quadratic')
  })

  it('quadratic: every method in tab order, with steps or the reason it does not apply', () => {
    const result = solveEquation('x^2 - 2x - 4 = 0')
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    expect(result.methods.map((m) => [m.id, m.applies.ok])).toEqual([
      ['factoring', false],
      ['square-root', false],
      ['completing-square', true],
      ['quadratic-formula', true],
      ['reduced-discriminant', true],
      ['vieta', false],
      ['po-shen-loh', true],
    ])
    const factoring = result.methods[0]
    expect(factoring.steps).toEqual([])
    expect(factoring.applies).toEqual({ ok: false, reason: "The discriminant (20) isn't a perfect square, so this doesn't factor nicely." })
    expect(result.methods[3].steps[0].title).toBe('Identify a, b and c')
  })

  it.each([
    ['(x+1)^2 = 9', 'square-root'],
    ['x^2 - 5x + 6 = 0', 'factoring'],
    ['x^2 - 2x - 4 = 0', 'quadratic-formula'],
  ])('%s recommends %s', (text, id) => {
    const result = solveEquation(text)
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    expect(result.recommended).toBe(id)
  })
})
