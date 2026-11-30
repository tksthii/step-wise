import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { nextTab } from './nextTab'
import { TeX, TextWithMath } from './TeX'
import { Polynomial } from './math/polynomial'
import type { ExactRoot } from './math/exactRoot'
import { twoPlaces } from './math/quadraticFormula'
import type { Step } from './math/step'
import type { MethodResult, SolveResult } from './solve'

function Steps({ heading, steps }: { heading: string; steps: Step[] }) {
  return (
    <section>
      <h2>{heading}</h2>
      <ol className="steps">
        {steps.map((step, i) => (
          <li key={i}>
            <h3>{step.title}</h3>
            <p>
              <TextWithMath text={step.explanation} />
            </p>
            <TeX math={step.math} />
          </li>
        ))}
      </ol>
    </section>
  )
}

/** The open tab: its steps, or why the method does not apply. */
export function MethodPanel({ method }: { method: MethodResult }) {
  if (method.applies.ok) return <Steps heading={method.name} steps={method.steps} />
  return (
    <section>
      <h2>{method.name}</h2>
      <p className="reason">
        <TextWithMath text={method.applies.reason} />
      </p>
    </section>
  )
}

function MethodTabs({ methods, recommended }: { methods: MethodResult[]; recommended: string }) {
  const [open, setOpen] = useState(recommended)
  const method = methods.find((m) => m.id === open)!
  const onKeyDown = (e: KeyboardEvent) => {
    const next = nextTab(methods.indexOf(method), e.key, methods.length)
    if (next === null) return
    e.preventDefault()
    setOpen(methods[next].id)
    document.getElementById(`tab-${methods[next].id}`)?.focus()
  }
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Solving methods" onKeyDown={onKeyDown}>
        {methods.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            tabIndex={m.id === open ? 0 : -1}
            id={`tab-${m.id}`}
            aria-selected={m.id === open}
            aria-controls="method-panel"
            className={m.applies.ok ? undefined : 'unavailable'}
            onClick={() => setOpen(m.id)}
          >
            {m.name}
            {!m.applies.ok && <span className="sr-only"> (doesn't apply)</span>}
            {m.id === recommended && <span className="badge">Recommended</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="method-panel" aria-labelledby={`tab-${open}`}>
        <MethodPanel method={method} />
      </div>
    </>
  )
}

function Roots({ roots }: { roots: ExactRoot | null }) {
  if (!roots) {
    return (
      <section className="roots">
        <h2>Roots</h2>
        <p>No real roots</p>
      </section>
    )
  }
  const decimals = roots.decimals()
  return (
    <section className="roots">
      <h2>Roots</h2>
      <TeX math={roots.toLatex()} />
      {!decimals.every(Number.isInteger) && <p>{decimals.map((v) => `x ≈ ${twoPlaces(v)}`).join(' or ')}</p>}
    </section>
  )
}

const Alert = ({ message }: { message: string }) => (
  <p className="error" role="alert">
    {message}
  </p>
)

function Answer({ children }: { children: ReactNode }) {
  return (
    <section className="roots">
      <h2>Answer</h2>
      {children}
    </section>
  )
}

export function Result({ result }: { result: SolveResult }) {
  switch (result.kind) {
    case 'error':
      return <Alert message={result.message} />
    case 'quadratic':
      return (
        <>
          <Steps heading="Rearrange into standard form" steps={result.rearranging} />
          <MethodTabs methods={result.methods} recommended={result.recommended} />
          <Roots roots={result.roots} />
        </>
      )
    case 'linear':
      return (
        <>
          <p className="info" role="status">
            This is a linear equation, not a quadratic, but here's how to solve it.
          </p>
          <Steps heading="Solve the linear equation" steps={result.steps} />
          <Answer>
            <TeX math={`x = ${new Polynomial([result.root]).toLatex()}`} />
          </Answer>
        </>
      )
    case 'not-quadratic':
      return (
        <>
          <Alert message={result.message} />
          <Steps heading="Rearrange into standard form" steps={result.steps} />
        </>
      )
    case 'no-solution':
    case 'every-x':
      return (
        <>
          <Steps heading="Rearrange into standard form" steps={result.steps} />
          <Answer>
            <p>{result.message}</p>
          </Answer>
        </>
      )
  }
}
