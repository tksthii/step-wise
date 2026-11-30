import { ExactRoot } from './exactRoot'
import { Polynomial } from './polynomial'
import { twoPlaces, wholeCoefficients } from './quadraticFormula'
import { Rational } from './rational'
import type { QuadraticEquation, SolvingMethod } from './solvingMethod'
import type { Step } from './step'

const ONE = new Rational(1)
const latex = (r: Rational) => new Polynomial([r]).toLatex()
const bracketed = (r: Rational) => (r.num < 0 ? `(${latex(r)})` : latex(r))
const squared = (r: Rational) => (r.num < 0 || r.den !== 1 ? `\\left(${latex(r)}\\right)^2` : `${latex(r)}^2`)

// √(p/q) = √(pq)/q, simplified by ExactRoot
function sqrtLatex(r: Rational): string {
  const { q, n, d } = new ExactRoot(0, 1, r.num * r.den, r.den)
  if (n === 0) return '0'
  if (n === 1) return latex(new Rational(q, d))
  const radical = `${q === 1 ? '' : q}\\sqrt{${n}}`
  return d === 1 ? radical : `\\frac{${radical}}{${d}}`
}

function rootsExplanation(m: string, u: string, roots: ExactRoot): string {
  const rational = roots.rationalRoots()
  if (rational?.length === 1) return `Since $u = 0$, there is only one root: $x = ${latex(rational[0])}$.`
  if (rational) {
    return `Put $u = ${u}$ back into $x = ${m} \\pm u$: $x = ${m} + ${u} = ${latex(rational[0])}$ or $x = ${m} - ${u} = ${latex(rational[1])}$.`
  }
  const [plus, minus] = roots.decimals().map(twoPlaces)
  return `Put $u = ${u}$ back into $x = ${m} \\pm u$. As decimals, x ≈ ${plus} or x ≈ ${minus} (rounded to 2 decimal places).`
}

export const poShenLoh: SolvingMethod = {
  id: 'po-shen-loh',
  name: 'Po-Shen Loh method',

  // every quadratic can be divided by a, so this always works
  applies() {
    return { ok: true }
  },

  solve(eq: QuadraticEquation) {
    const B = eq.b.divide(eq.a)
    const C = eq.c.divide(eq.a)
    const average = new Rational(0).subtract(B).divide(new Rational(2))
    const u2 = average.multiply(average).subtract(C)
    const m = latex(average)
    const steps: Step[] = [
      {
        title: 'Make the leading coefficient 1',
        explanation:
          (eq.a.equals(ONE)
            ? '$a$ is already 1, so'
            : `Divide every term by $a = ${latex(eq.a)}$ so the equation starts with $x^2$. This does not change the roots. Now`) +
          ` $B = ${latex(B)}$ and $C = ${latex(C)}$.`,
        math: `${new Polynomial([C, B, ONE]).toLatex()} = 0`,
      },
      {
        title: 'Find the average of the roots',
        explanation: `The roots add to $-B = ${latex(B.multiply(new Rational(-1)))}$, so their average is $-\\frac{B}{2} = ${m}$. One root is a distance $u$ above the average and the other is the same distance below it.`,
        math: `x = -\\frac{B}{2} \\pm u = ${m} \\pm u`,
      },
      {
        title: 'Use the product of the roots',
        explanation: `The roots multiply to $C = ${latex(C)}$. Multiplying out gives a difference of squares.`,
        math: `(${m} + u)(${m} - u) = ${squared(average)} - u^2 = ${latex(C)}`,
      },
      {
        title: 'Solve for u squared',
        explanation: 'Rearrange to get $u^2$ on its own.',
        math: `u^2 = ${squared(average)} - ${bracketed(C)} = ${latex(average.multiply(average))} - ${bracketed(C)} = ${latex(u2)}`,
      },
    ]
    if (u2.num < 0) {
      steps.push({
        title: 'No real roots',
        explanation: `$u^2 = ${latex(u2)}$ is negative, but no real number squared is negative, so there are no real roots.`,
        math: `u^2 = ${latex(u2)} < 0`,
      })
      return { steps, roots: null }
    }
    const u = sqrtLatex(u2)
    const root = `\\sqrt{${latex(u2)}}`
    steps.push({
      title: 'Find u',
      explanation: 'Take the square root. The positive value is enough, because $\\pm u$ already gives both roots.',
      math: root === u ? `u = ${root}` : `u = ${root} = ${u}`,
    })
    const { A, B: wholeB, C: wholeC } = wholeCoefficients(eq)
    const roots = new ExactRoot(-wholeB, 1, wholeB * wholeB - 4 * A * wholeC, 2 * A)
    steps.push({ title: 'Write the roots', explanation: rootsExplanation(m, u, roots), math: roots.toLatex() })
    return { steps, roots }
  },
}
