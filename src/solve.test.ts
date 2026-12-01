import { describe, expect, it } from 'vitest'
import { solveEquation } from './solve'

describe('solveEquation', () => {
  it('quadratic: each tab starts with the rearranging steps, then its own steps; roots', () => {
    const result = solveEquation('x^2 = 3x + 4')
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    const formula = result.methods.find((m) => m.id === 'quadratic-formula')!.steps.map((s) => s.title)
    expect(formula.slice(0, 3)).toEqual(['Move everything to the left side', 'Collect like terms', 'Identify a, b and c'])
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

describe('Square Root tab', () => {
  const tab = (text: string) => {
    const result = solveEquation(text)
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    return result.methods.find((m) => m.id === 'square-root')!.steps.map((s) => `${s.title}: ${s.math}`)
  }

  it('(x+1)^2 = 9 starts from the square as typed, with no expanding', () => {
    expect(tab('(x+1)^2 = 9')).toEqual([
      'Start with the equation: (x + 1)^2 = 9',
      'Take the square root of both sides: x + 1 = \\pm \\sqrt{9} = \\pm 3',
      'Solve each case: \\begin{aligned} x + 1 = 3 &\\Rightarrow x = 2 \\\\ x + 1 = -3 &\\Rightarrow x = -4 \\end{aligned}',
      'Write the roots: x = 2 \\text{ or } x = -4',
    ])
  })

  it('3(x-2)^2 = 12 starts from the square as typed, then divides', () => {
    expect(tab('3(x-2)^2 = 12')).toEqual([
      'Start with the equation: 3(x - 2)^2 = 12',
      'Isolate the square: (x - 2)^2 = 4',
      'Take the square root of both sides: x - 2 = \\pm \\sqrt{4} = \\pm 2',
      'Solve each case: \\begin{aligned} x - 2 = 2 &\\Rightarrow x = 4 \\\\ x - 2 = -2 &\\Rightarrow x = 0 \\end{aligned}',
      'Write the roots: x = 4 \\text{ or } x = 0',
    ])
  })

  it('x^2 - 16 = 0 only moves 16 to the right side', () => {
    expect(tab('x^2 - 16 = 0')).toEqual([
      'Isolate the square: x^2 - 16 = 0 \\Rightarrow x^2 = 16',
      'Take the square root of both sides: x = \\pm \\sqrt{16} = \\pm 4',
      'Write the roots: x = 4 \\text{ or } x = -4',
    ])
  })

  it('other tabs still expand first', () => {
    const result = solveEquation('(x+1)^2 = 9')
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    expect(result.methods.find((m) => m.id === 'factoring')!.steps[0].title).not.toBe('Start with the equation')
  })
})
