import { describe, expect, it } from 'vitest'
import { poShenLoh } from './poShenLoh'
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
