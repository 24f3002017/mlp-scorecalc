import { BookOpen, Flag, Mic, Send, Sparkles } from 'lucide-react'
import { competition as c } from '../config/competition'
import { marks } from '../lib/format'
import { countInput, notebookInput, numberInput, valueOf, vivaInput } from '../lib/validation'
import type { MarkSource, Validation } from '../types'
import { Card, Choice, Notice, NumberField, StatusBadge } from './Controls'
import type { CalculatorProps } from './LeaderboardCalculator'

export function SubmissionCalculator({ inputs, update, result }: CalculatorProps) {
  const { submission } = result
  const count = countInput(inputs.submissions)
  const max = countInput(inputs.maximumSubmissions)
  return (
    <Card id="submission" title="Submission marks" description="Count valid submissions made from your registered notebook." icon={Send}
      aside={<span className="section-score">{marks(valueOf(submission))} / {c.submissionMax}</span>}>
      <div className="fields-grid">
        <NumberField label="Your valid submissions" raw={inputs.submissions} onChange={(value) => update('submissions', value)} validation={count} placeholder="Enter count" integer />
        <NumberField label="Leaderboard maximum" raw={inputs.maximumSubmissions} onChange={(value) => update('maximumSubmissions', value)} validation={max} placeholder="Enter maximum" integer />
      </div>
      <label className="checkbox-row"><input type="checkbox" checked={inputs.topTwenty} onChange={(event) => update('topTwenty', event.target.checked)} /> My public leaderboard score is in the top {c.topPercent}%.</label>
      <div aria-live="polite">
        {submission.kind === 'invalid' ? <Notice kind="error"><strong>{submission.rule}</strong><br />{submission.message}</Notice>
          : <p className="inline-rule">{submission.rule}</p>}
      </div>
    </Card>
  )
}

export function MilestoneSelector({ inputs, update, result }: CalculatorProps) {
  return (
    <Card id="milestones" title="Milestones" icon={Flag} aside={<span className="section-score">{result.milestones ?? '—'} / {c.milestoneMax}</span>}>
      <fieldset className="milestone-fieldset">
        <legend className="field-label">How many milestones have you completed?</legend>
        <div className="segments">
          {Array.from({ length: c.milestoneMax + 1 }, (_, count) => (
            <label key={count}>
              <input className="sr-only" type="radio" name="milestones" checked={inputs.milestones === count} onChange={() => update('milestones', count)} />
              <span>{count}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite">
        {result.milestones !== null && result.milestones < c.milestoneMinimum
          ? <Notice kind="warning">At least two milestones are mandatory to complete the project.</Notice>
          : <p className="field-hint mt-3">Each completed milestone adds one mark.</p>}
      </div>
    </Card>
  )
}

const sourceOptions = [['expected', 'Estimated'], ['actual', 'Actual']] as const
const vivaSourceOptions = [['expected', 'Expected'], ['actual', 'Actual']] as const

function MarkSlider({ name, maximum, raw, validation, update, source, updateSource, minimum }: {
  name: string; maximum: number; raw: string; validation: Validation; update: (value: string) => void
  source: MarkSource; updateSource: (source: MarkSource) => void; minimum?: number
}) {
  const current = valueOf(validation)
  const sliderId = minimum === undefined ? 'notebook-slider' : 'viva-slider'
  return (
    <>
      <div className="sliders-top">
        <Choice label={`${name} source`} value={source} options={minimum === undefined ? sourceOptions : vivaSourceOptions} onChange={updateSource} />
        <NumberField compact label={name} raw={raw} validation={validation} onChange={update} suffix={`/ ${maximum}`} placeholder="—" />
      </div>
      <div className="range-field">
        <label className="sr-only" htmlFor={sliderId}>Adjust {name.toLowerCase()}</label>
        <input id={sliderId} type="range" min={0} max={maximum} step="any" value={current ?? 0}
          onChange={(event) => update(String(Math.round(Number(event.target.value) * 100) / 100))}
          aria-valuetext={current === null ? 'No marks entered' : `${current} out of ${maximum}`}
          onKeyDown={(event) => {
            const increments = { ArrowLeft: -0.5, ArrowDown: -0.5, ArrowRight: 0.5, ArrowUp: 0.5 }
            const delta = increments[event.key as keyof typeof increments]
            if (delta === undefined) return
            event.preventDefault()
            update(String(Math.max(0, Math.min(maximum, Number(((current ?? 0) + delta).toFixed(12))))))
          }} />
        <div className="range-ticks" aria-hidden="true"><span>0</span>{minimum !== undefined && <span className="range-minimum">{minimum} minimum</span>}<span>{maximum}</span></div>
      </div>
      {minimum !== undefined && current !== null && current < minimum &&
        <Notice kind="warning">Minimum required Level-2 viva marks: {minimum}/{maximum}.</Notice>}
    </>
  )
}

export function AssessedMarks({ inputs, update, result }: CalculatorProps) {
  return (
    <>
      <Card id="notebook" title="Notebook marks" description="Use an estimate until your notebook marks are available." icon={BookOpen}
        aside={<span className="section-score">{marks(result.notebook)} / {c.notebookMax}</span>}>
        <MarkSlider name="Notebook marks" maximum={c.notebookMax} raw={inputs.notebook} validation={notebookInput(inputs.notebook)}
          update={(value) => update('notebook', value)} source={inputs.notebookSource} updateSource={(value) => update('notebookSource', value)} />
      </Card>
      <Card id="viva" title="Level-2 viva marks" description="Enter actual marks or try a score for planning." icon={Mic}
        aside={<span className="section-score">{marks(result.viva)} / {c.vivaMax}</span>}>
        <MarkSlider name="Viva marks" maximum={c.vivaMax} minimum={c.vivaMinimum} raw={inputs.viva} validation={vivaInput(inputs.viva)}
          update={(value) => update('viva', value)} source={inputs.vivaSource} updateSource={(value) => update('vivaSource', value)} />
      </Card>
    </>
  )
}

const termOptions = [['', 'Select theory term'], ['january', c.theoryTerms.january.label], ['may', c.theoryTerms.may.label], ['september', c.theoryTerms.september.label]] as const
const batchOptions = [['unknown', 'Not confirmed'], ['batch1', 'Batch 1'], ['batch2', 'Batch 2']] as const
const bonusOptions = [['pending', 'Not confirmed'], ['met', 'Confirmed eligible'], ['unmet', 'Confirmed ineligible']] as const

export function BonusCalculator({ inputs, update, result }: CalculatorProps) {
  const canConfirm = inputs.theory && c.theoryTerms[inputs.theory].bonusEligible && inputs.batch === 'batch1'
  return (
    <Card id="adjustments" title="Bonus and penalty" description="Adjust your estimate for bonus eligibility and late registration." icon={Sparkles}>
      <div className="fields-grid">
        <Choice label="MLP theory completion term" value={inputs.theory} options={termOptions} onChange={(value) => update('theory', value)} />
        <Choice label="Level-2 viva batch" value={inputs.batch} options={batchOptions} onChange={(value) => update('batch', value)} />
        {canConfirm && <Choice label="Bonus eligibility" value={inputs.bonusEligibility} options={bonusOptions} onChange={(value) => update('bonusEligibility', value)} />}
      </div>
      <div className="bonus-rule" aria-live="polite"><StatusBadge status={result.bonus.marks === null ? 'pending' : 'met'}>{result.bonus.marks === null ? 'Bonus pending' : `+${result.bonus.marks} bonus marks`}</StatusBadge><p>{result.bonus.reason}</p></div>
      <div className="penalty-field">
        <NumberField label="Registration penalty marks (optional)" raw={inputs.penalty} onChange={(value) => update('penalty', value)} validation={numberInput(inputs.penalty)}
          hint={`Zero is assumed until confirmed. Enter the applicable deduction of ${c.latePenaltyPerWeek} mark per late week.`} />
      </div>
    </Card>
  )
}
