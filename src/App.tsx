import { useEffect, useRef, useState } from 'react'
import { ArrowDown, FlaskConical, GraduationCap, RotateCcw, X } from 'lucide-react'
import { competition as c } from './config/competition'
import { LeaderboardCalculator } from './components/LeaderboardCalculator'
import { AssessedMarks, BonusCalculator, MilestoneSelector, SubmissionCalculator } from './components/ProjectInputs'
import { EligibilityChecker, ScoreSummary, TargetGradePlanner } from './components/ScoreSummary'
import { AboutDeveloper, ExampleBanner, Footer, FormulaExplanation, Header } from './components/SiteLayout'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTheme } from './hooks/useTheme'
import { projectResult } from './lib/calculations'
import { estimateDisclaimer, independence, scoreText } from './lib/format'
import { defaults, example, restoreInputs } from './lib/inputs'
import type { UpdateInput } from './types'

type DialogMode = 'about' | 'reset' | 'example' | 'copy'

export default function App() {
  const [inputs, setInputs] = useLocalStorage('mlp-scorecalc-inputs-v1', restoreInputs)
  const [notice, setNotice] = useState('')
  const [dialogMode, setDialogMode] = useState<DialogMode | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const { theme, toggle } = useTheme()
  const result = projectResult(inputs)

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    if (dialogMode && !dialog.current?.open) dialog.current?.showModal()
  }, [dialogMode])

  const update: UpdateInput = (key, value) => setInputs((previous) => ({ ...previous, [key]: value }))
  const calculatorProps = { inputs, update, result }

  function loadExample() {
    setInputs(example)
    setNotice('Hypothetical example loaded.')
    dialog.current?.close()
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(scoreText(result, inputs))
      setNotice('Score summary copied.')
    } catch {
      setDialogMode('copy')
    }
  }

  function reset() {
    setInputs(defaults)
    setNotice('Calculator reset.')
    dialog.current?.close()
  }

  const comparison = inputs.example ? example : defaults
  const hasInput = Object.entries(inputs).some(([key, value]) => value !== comparison[key as keyof typeof comparison])
  return (
    <>
      <a href="#main" className="skip-link">Skip to calculator</a>
      <div id="top" />
      <Header theme={theme} toggleTheme={toggle} onAbout={() => setDialogMode('about')} />
      <main id="main" className="site-width">
        <section className="intro" aria-labelledby="page-title">
          <div>
            <div className="term-label"><GraduationCap size={16} aria-hidden="true" /> IITM BS <span>·</span> {c.termLabel}</div>
            <h1 id="page-title">MLP Project Score Calculator</h1>
            <p>Calculate your project marks. Estimate your grade. Plan your viva.</p>
          </div>
          <div className="intro-actions">
            <button type="button" className="button button-primary" onClick={() => hasInput ? setDialogMode('example') : loadExample()}><FlaskConical size={17} aria-hidden="true" />Load example</button>
            <button type="button" className="button button-secondary" onClick={() => setDialogMode('reset')}><RotateCcw size={16} aria-hidden="true" />Reset</button>
          </div>
        </section>
        {inputs.example && <ExampleBanner />}
        <div className="dashboard">
          <div className="inputs-column">
            <LeaderboardCalculator {...calculatorProps} />
            <a className="mobile-results-link" href="#score-summary">Jump to score summary <ArrowDown size={15} aria-hidden="true" /></a>
            <SubmissionCalculator {...calculatorProps} />
            <MilestoneSelector {...calculatorProps} />
            <AssessedMarks {...calculatorProps} />
            <BonusCalculator {...calculatorProps} />
          </div>
          <div className="results-column">
            <ScoreSummary result={result} inputs={inputs} onCopy={copySummary} onPrint={() => window.print()} />
            <EligibilityChecker {...calculatorProps} />
            <TargetGradePlanner result={result} />
          </div>
        </div>
        <FormulaExplanation />
      </main>
      <Footer onAbout={() => setDialogMode('about')} />
      <div className={notice ? 'toast' : 'sr-only'} role="status">{notice}</div>
      <dialog ref={dialog} onClose={() => setDialogMode(null)} className="modal" aria-labelledby="dialog-title">
        <button type="button" aria-label="Close dialog" className="modal-close" onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button>
        {dialogMode === 'about' && <>
          <h2 id="dialog-title">About MLP ScoreCalc</h2>
          <AboutDeveloper />
          <p>{independence}</p><p>{estimateDisclaimer}</p>
          <p>Your inputs are saved in this browser.</p>
          <a className="button button-primary" href="#methodology" onClick={() => dialog.current?.close()}>Calculation methodology</a>
        </>}
        {dialogMode === 'reset' && <>
          <h2 id="dialog-title">Reset calculator?</h2>
          <p>This clears your saved scores and eligibility selections.</p>
          <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => dialog.current?.close()}>Cancel</button><button type="button" className="button button-primary" onClick={reset}>Reset calculator</button></div>
        </>}
        {dialogMode === 'example' && <>
          <h2 id="dialog-title">Load the hypothetical example?</h2>
          <p>This replaces your saved inputs with the example scores and statuses.</p>
          <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => dialog.current?.close()}>Cancel</button><button type="button" className="button button-primary" onClick={loadExample}>Load example</button></div>
        </>}
        {dialogMode === 'copy' && <>
          <h2 id="dialog-title">Copy score summary</h2>
          <p>Clipboard access is unavailable. Select and copy the summary below.</p>
          <textarea aria-label="Score summary text" rows={10} readOnly value={scoreText(result, inputs)} onFocus={(event) => event.target.select()} />
        </>}
      </dialog>
    </>
  )
}
