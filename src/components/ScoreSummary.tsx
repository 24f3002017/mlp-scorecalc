import { ArrowUpRight, Clipboard, Printer, ShieldCheck, Target } from 'lucide-react'
import { competition as c } from '../config/competition'
import { provisionalGrades } from '../config/grading'
import type { ProjectResult } from '../lib/calculations'
import { kaggle, marks } from '../lib/format'
import { valueOf } from '../lib/validation'
import type { ProjectInputs } from '../types'
import { Card, Choice, StatusBadge, statusOptions } from './Controls'
import type { CalculatorProps } from './LeaderboardCalculator'

function ScoreBreakdown({ result, inputs }: { result: ProjectResult; inputs: ProjectInputs }) {
  const items = [
    { label: 'Leaderboard', value: result.leaderboard?.marks ?? null, max: c.leaderboardMax, color: 'leaderboard' },
    { label: 'Submissions', value: valueOf(result.submission), max: c.submissionMax, color: 'submissions' },
    { label: 'Milestones', value: result.milestones, max: c.milestoneMax, color: 'milestones' },
    { label: 'Notebook', value: result.notebook, max: c.notebookMax, color: 'notebook', hint: inputs.notebookSource === 'expected' ? 'Est.' : 'Actual' },
    { label: 'Level-2 viva', value: result.viva, max: c.vivaMax, color: 'viva', hint: inputs.vivaSource === 'expected' ? 'Expected' : 'Actual' },
    { label: 'Bonus', value: result.bonus.marks, max: null, color: 'bonus' },
  ]
  const scale = result.maximum ?? c.baseMax
  return (
    <div className="breakdown">
      <div className="breakdown-heading"><h3>Marks breakdown</h3><span>Points earned</span></div>
      <div className="stacked-track" aria-hidden="true">
        {items.map(({ label, value, color }) => value !== null && value > 0 && <span key={label} className={`plot-${color}`} style={{ width: `${100 * value / scale}%` }} />)}
      </div>
      <dl className="breakdown-list">
        {items.map(({ label, value, max, color, hint }) => (
          <div key={label}>
            <dt><span className={`marker plot-${color}`} aria-hidden="true" />{label}{hint && value !== null && <small>{hint}</small>}</dt>
            <dd>{value === null && color === 'bonus' ? 'Pending' : <>{color === 'bonus' && value !== null && '+'}{marks(value)}{max && <span> / {max}</span>}</>}</dd>
          </div>
        ))}
        <div className="penalty-line"><dt>Registration penalty</dt><dd>{result.penalty !== null && result.penalty > 0 ? '−' : ''}{marks(result.penalty)}</dd></div>
        <div className="base-line"><dt>Base score</dt><dd>{marks(result.base)}<span> / {c.baseMax}</span></dd></div>
      </dl>
    </div>
  )
}

function GradeEstimator({ result, vivaSource }: { result: ProjectResult; vivaSource: ProjectInputs['vivaSource'] }) {
  const { grade, plans } = result
  if (!grade) return <p className="grade-note">Complete the required inputs to see your estimate.</p>
  const { current, next, needed } = grade
  const nextPlan = plans?.find((plan) => plan.letter === next?.letter)
  return (
    <div className="grade-note">
      <p>{current ? `Grade ${current.letter} starts at ${current.threshold} marks.` : 'Below provisional D threshold.'}</p>
      {next && needed !== null ? <p><strong>{marks(needed)} more marks for {next.letter}.</strong>{' '}
        {vivaSource === 'actual' ? 'No viva marks remain to earn with this actual result.' : nextPlan?.achievable
          ? `Achievable with ${marks(nextPlan.display)}/${c.vivaMax} in the viva.`
          : 'The current scores put this grade beyond the viva maximum.'}</p>
        : <p>You’ve reached the highest provisional grade.</p>}
    </div>
  )
}

export function ScoreSummary({ result, inputs, onCopy, onPrint }: {
  result: ProjectResult; inputs: ProjectInputs; onCopy: () => void; onPrint: () => void
}) {
  const { total, maximum, grade } = result
  return (
    <section id="score-summary" className="card summary-card" aria-labelledby="summary-title" tabIndex={-1}>
      <div className="summary-main" aria-live="polite">
        <div className="summary-heading"><h2 id="summary-title">Score summary</h2><span><span aria-hidden="true" />Live estimate</span></div>
        <div className="summary-metrics">
          <div><p>Estimated total</p><div className="summary-number"><strong>{marks(total)}</strong><span>/ {maximum ?? '—'}</span></div></div>
          <div className="summary-grade"><p>Provisional grade</p><strong>{grade?.current?.letter ?? '—'}</strong></div>
        </div>
        <GradeEstimator result={result} vivaSource={inputs.vivaSource} />
        <div className="print-only print-kaggle">
          {inputs.example && <p>Hypothetical example</p>}
          <p>Kaggle score {kaggle(result.best)} · Official cutoff {kaggle(result.cutoff)} · Fixed top score {c.topScore}</p>
        </div>
      </div>
      <ScoreBreakdown result={result} inputs={inputs} />
      <div className="result-actions">
        <button className="button button-secondary" type="button" onClick={onCopy}><Clipboard size={16} aria-hidden="true" />Copy summary</button>
        <button className="button button-secondary" type="button" onClick={onPrint}><Printer size={16} aria-hidden="true" />Print results</button>
      </div>
    </section>
  )
}

export function EligibilityChecker({ inputs, update, result }: CalculatorProps) {
  const { requirements, met, overall } = result.eligibility
  const term = inputs.theory ? c.theoryTerms[inputs.theory] : null
  const descriptions = {
    registration: `Registration deadline: ${c.registrationDeadline}.`,
    cutoffDeadline: term ? `Cutoff deadline: ${term.cutoffDeadline}. Confirm this separately from your current score.` : 'Select your theory term to see the applicable cutoff deadline.',
    milestones: result.milestones === null ? 'Select your completed milestones in the calculator.' : `${result.milestones} of ${c.milestoneMax} completed.`,
    levelOne: term ? `Complete both vivas by ${term.vivaDeadline}.` : 'Report your confirmed clearance in the designated batch.',
    levelTwo: inputs.vivaSource === 'expected' && result.viva !== null && result.viva >= c.vivaMinimum
      ? 'The expected score meets the mark requirement. Confirm clearance and enter actual marks.'
      : `Confirm clearance and enter actual marks of at least ${c.vivaMinimum}/${c.vivaMax}.`,
  }
  return (
    <Card id="eligibility" title="Passing eligibility" description="Track the mandatory project requirements." icon={ShieldCheck}>
      <div className="eligibility-overview">
        <strong>{met} of {requirements.length} requirements met</strong>
        <StatusBadge status={overall} />
      </div>
      <ul className="eligibility-list">
        {requirements.map(({ key, name, status }) => (
          <li key={key}>
            <div className="eligibility-row"><strong>{name}</strong><StatusBadge status={status} /></div>
            <p>{descriptions[key]}</p>
            {key !== 'milestones' && <Choice label={key === 'levelTwo' ? 'Reported Level-2 viva clearance' : name}
              value={inputs[key]} options={statusOptions} onChange={(value) => update(key, value)} hiddenLabel />}
          </li>
        ))}
      </ul>
      <p className="field-hint mt-4">Eligibility reflects the information you enter. IIT Madras determines official project clearance.</p>
    </Card>
  )
}

export function TargetGradePlanner({ result }: { result: ProjectResult }) {
  return (
    <Card id="planner" title="Target grade planner" description="See what you need to earn in the Level-2 viva." icon={Target}>
      {!result.plans && <p className="inline-rule planner-note">Complete your pre-viva marks and bonus status to see your targets.</p>}
      <table className="planner-table">
        <caption className="sr-only">Minimum Level-2 viva marks for each provisional grade</caption>
        <thead><tr><th scope="col">Grade</th><th scope="col">Total needed</th><th scope="col">Viva needed</th><th scope="col">Status</th></tr></thead>
        <tbody>
          {provisionalGrades.map(({ letter, threshold }) => {
            const plan = result.plans?.find((item) => item.letter === letter)
            return (
              <tr key={letter}>
                <th scope="row"><span className="grade-letter">{letter}</span></th>
                <td>{threshold}</td>
                <td>{plan?.achievable ? <>{marks(plan.display)} <span>/ {c.vivaMax}</span></> : '—'}</td>
                <td>{plan ? plan.achievable ? <StatusBadge status="met">Achievable</StatusBadge> : <span className="impossible">Not achievable with current scores.</span> : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="field-hint mt-4">Targets use provisional thresholds, round viva marks upward, and assume all other components stay fixed. Mandatory passing requirements still apply.</p>
      <a href="#methodology" className="method-link">How targets are calculated <ArrowUpRight size={14} aria-hidden="true" /></a>
    </Card>
  )
}
