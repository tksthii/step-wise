import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { nextTab } from './nextTab'
import { MethodPanel, Result } from './Result'
import { solveEquation } from './solve'

const render = (text: string) => renderToStaticMarkup(<Result result={solveEquation(text)} />)

describe('Result steps', () => {
  it('shows the method tabs, then the open tab with rearranging first, then the roots', () => {
    const html = render('x^2 = 3x + 4')
    const order = ['role="tablist"', 'role="tabpanel"', 'Move everything to the left side', 'Collect like terms',
      'class="roots"']
    const positions = order.map((t) => html.indexOf(t))
    expect(positions.every((p) => p >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(html).not.toContain('Rearrange into standard form')
  })

  it('numbers the steps in a tab as one list, rearranging included', () => {
    const html = render('x^2 = 3x + 4')
    expect(html.slice(html.indexOf('role="tabpanel"')).match(/<ol/g)).toHaveLength(1)
  })

  it('shows each step explanation', () => {
    expect(render('x^2 = 3x + 4')).toContain('from both sides, so the right side becomes 0.')
  })
})

describe('Result method tabs', () => {
  const tabs = (html: string) =>
    [...html.matchAll(/<button[^>]*role="tab"[^>]*aria-selected="(true|false)"[^>]*>(.*?)<\/button>/g)].map(
      ([, selected, label]) => `${label.replace(/<span class="sr-only">.*?<\/span>/, '').replace(/<[^>]+>/g, '|')}${selected === 'true' ? ' (open)' : ''}`,
    )

  it('lists all seven methods, opening and badging the recommended one', () => {
    expect(tabs(render('x^2 - 5x + 6 = 0'))).toEqual([
      'Factoring|Recommended| (open)',
      'Square Root',
      'Completing the Square',
      'Quadratic Formula',
      "Reduced discriminant (Δ&#x27;)",
      'Vieta&#x27;s shortcut',
      'Po-Shen Loh method',
    ])
  })

  it.each([
    ['(x+1)^2 = 9', 'Square Root|Recommended| (open)'],
    ['x^2 - 2x - 4 = 0', 'Quadratic Formula|Recommended| (open)'],
  ])('%s opens %s', (text, tab) => {
    expect(tabs(render(text))).toContain(tab)
  })

  it('greys out methods that do not apply, with a hidden note for screen readers', () => {
    const html = render('x^2 - 2x - 4 = 0')
    expect(html.match(/class="unavailable"/g)).toHaveLength(3)
    expect(html.match(/<span class="sr-only"> \(doesn&#x27;t apply\)<\/span>/g)).toHaveLength(3)
  })

  it('a method that does not apply explains why instead of showing steps', () => {
    const result = solveEquation('x^2 - 2x - 4 = 0')
    if (result.kind !== 'quadratic') throw new Error(result.kind)
    const html = renderToStaticMarkup(<MethodPanel method={result.methods[5]} />)
    expect(html).toContain('<p class="reason">No quick pattern: <span')
    expect(html).toContain('class="katex"')
    expect(html).not.toContain('<ol')
  })

  it('only the open tab is in the Tab order; arrow keys move between tabs', () => {
    const html = render('x^2 - 2x - 4 = 0')
    expect(html.match(/role="tab" tabindex="0"[^>]*aria-selected="true"/g)).toHaveLength(1)
    expect(html.match(/role="tab" tabindex="-1"/g)).toHaveLength(6)
    expect([nextTab(0, 'ArrowRight', 7), nextTab(6, 'ArrowRight', 7), nextTab(0, 'ArrowLeft', 7)]).toEqual([1, 0, 6])
    expect([nextTab(3, 'Home', 7), nextTab(3, 'End', 7), nextTab(3, 'Enter', 7)]).toEqual([0, 6, null])
  })

  it('shows the open method steps in the panel', () => {
    const html = render('x^2 - 2x - 4 = 0')
    expect(html.slice(html.indexOf('role="tabpanel"'))).toContain('Identify a, b and c')
  })
})

describe('Result math', () => {
  it('renders step math with KaTeX', () => {
    const html = render('x^2 - 2x - 4 = 0')
    expect(html).toContain('class="katex"')
    expect(html).not.toContain('<code>')
  })
})

describe('Result roots box', () => {
  const box = (text: string) => {
    const html = render(text)
    return html.slice(html.indexOf('class="roots"'))
  }

  it('shows the exact roots and their decimal values', () => {
    const html = box('x^2 - 2x - 4 = 0')
    expect(html).toContain('class="katex"')
    expect(html).toContain('x ≈ 3.24 or x ≈ -1.24')
  })

  it('skips decimals when the roots are whole numbers', () => {
    expect(box('x^2 = 3x + 4')).not.toContain('≈')
  })

  it('shows one decimal for a repeated fractional root', () => {
    expect(box('4x^2 - 4x + 1 = 0')).toContain('x ≈ 0.50')
  })

  it('says when there are no real roots', () => {
    expect(box('x^2 + 1 = 0')).toContain('No real roots')
  })
})

describe('Result messages', () => {
  const alert = (html: string) => html.match(/<p class="error" role="alert">([^<]*)<\/p>/)?.[1]

  it('shows a parse error as an alert and nothing else', () => {
    const html = render('x^2 + (')
    expect(alert(html)).toBe('Something is missing after (')
    expect(html).not.toContain('<section')
  })

  it('linear: a neutral info note (not red), its steps, and the answer', () => {
    const html = render('2x + 3 = 7')
    expect(alert(html)).toBeUndefined()
    expect(html).toContain(
      '<p class="info" role="status">This is a linear equation, not a quadratic, but here&#x27;s how to solve it.</p>',
    )
    expect(html).toContain('Divide both sides by 2')
    expect(html.slice(html.indexOf('class="roots"'))).toContain('class="katex"')
  })

  it('not-quadratic: alert and its steps', () => {
    const html = render('x^3 = 1')
    expect(alert(html)).toBe('Not a quadratic')
    expect(html).toContain('The highest power of x is 3')
  })

  it('no solution and every x are answers, not errors', () => {
    expect(alert(render('x + 1 = x'))).toBeUndefined()
    expect(render('x + 1 = x')).toContain('This equation has no solution')
    expect(render('x = x')).toContain('Every x is a solution')
  })
})
