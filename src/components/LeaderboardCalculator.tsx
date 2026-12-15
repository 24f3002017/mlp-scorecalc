import { ArrowUpRight, BarChart3, ChevronDown, Crosshair, LockKeyhole } from 'lucide-react'
import { competition as c } from '../config/competition'
import { reverseLeaderboard, type ProjectResult } from '../lib/calculations'
import { kaggle, marks } from '../lib/format'
import { bestInput, cutoffInput, targetInput, valueOf } from '../lib/validation'
import type { ProjectInputs, UpdateInput } from '../types'
import { Card, NumberField, StatusBadge } from './Controls'

function ReverseLeaderboardCalculator({ inputs, update, result }: CalculatorProps) {
  const validated = targetInput(inputs.targetLeaderboard)
  const target = valueOf(validated)
  const reverse = target !== null && result.cutoff !== null ? reverseLeaderboard(target, result.cutoff, result.best) : null
  return (
    <details className="reverse-calculator">
      <summary>
        <span className="reverse-icon"><Crosshair size={17} aria-hidden="true" /></span>
        <span><strong>Reverse leaderboard calculator</strong><span>Find the Kaggle score for your target marks</span></span>
        <ChevronDown size={17} className="disclosure-arrow" aria-hidden="true" />
      </summary>
      <div className="reverse-body">
        <NumberField label="How many leaderboard marks are you targeting?" raw={inputs.targetLeaderboard}
          onChange={(value) => update('targetLeaderboard', value)} validation={validated} suffix={`/ ${c.leaderboardMax}`} />
        <dl className="reverse-metrics">
          <div><dt>Required Kaggle score</dt><dd title={String(reverse?.required ?? '')}>{reverse ? String(reverse.required) : '—'}</dd></div>
          <div><dt>Current Kaggle score</dt><dd>{kaggle(result.best)}</dd></div>
          <div><dt>Improvement needed</dt><dd title={String(reverse?.improvement ?? '')}>{kaggle(reverse?.improvement == null ? null : Number(reverse.improvement.toPrecision(12)))}</dd></div>
        </dl>
        {reverse?.achieved != null && <StatusBadge status={reverse.achieved ? 'met' : 'pending'}>{reverse.achieved ? 'Score target reached' : 'Improvement needed'}</StatusBadge>}
        {result.cutoff === null && <p className="field-hint">Enter a valid official cutoff score above to calculate a target.</p>}
        {target === 0 && <p className="field-hint">To cross the cutoff, your Kaggle score must be strictly higher than it.</p>}
      </div>
    </details>
  )
}

export interface CalculatorProps {
  inputs: ProjectInputs
  update: UpdateInput
  result: ProjectResult
}

export function LeaderboardCalculator({ inputs, update, result }: CalculatorProps) {
  const { leaderboard } = result
  const percentage = leaderboard?.percentage ?? 0
  const best = inputs.best.trim()
  const cutoff = inputs.cutoff.trim()
  const substituted = leaderboard
    ? `${c.leaderboardMax} × (${best} − ${cutoff}) / (${c.topScore} − ${cutoff})`
    : `${c.leaderboardMax} × (Your score − Cutoff) / (${c.topScore} − Cutoff)`
  return (
    <Card id="leaderboard" title="Leaderboard calculator" description="Convert your best Kaggle score into project marks." icon={BarChart3} className="leaderboard-card">
      <div className="leaderboard-fields">
        <NumberField label="Your best Kaggle score" raw={inputs.best} onChange={(value) => update('best', value)} validation={bestInput(inputs.best)} placeholder="Enter score" />
        <NumberField label="Official cutoff score" raw={inputs.cutoff} onChange={(value) => update('cutoff', value)} validation={cutoffInput(inputs.cutoff)} placeholder="Enter cutoff" />
        <div className="field">
          <label htmlFor="top-score" className="field-label">Top score</label>
          <div className="input-shell readonly"><input id="top-score" readOnly value={c.topScore} aria-describedby="top-score-hint" /><span><LockKeyhole size={15} aria-hidden="true" /></span></div>
          <span id="top-score-hint" className="sr-only">Fixed competition value</span>
        </div>
      </div>
      <div className="leaderboard-result" aria-live="polite">
        <div className="leaderboard-result-top">
          <div>
            <p className="result-label">Leaderboard marks</p>
            <p className="leaderboard-value"><strong>{marks(leaderboard?.marks ?? null)}</strong> <span>/ {c.leaderboardMax}</span></p>
          </div>
          <StatusBadge status={!leaderboard ? 'pending' : leaderboard.crossed ? 'met' : 'unmet'}>
            {!leaderboard ? 'Awaiting scores' : leaderboard.crossed ? 'Cutoff crossed' : 'Cutoff not crossed'}
          </StatusBadge>
        </div>
        <div className="progress-track" role="progressbar" aria-label="Leaderboard marks earned" aria-valuemin={0} aria-valuemax={100} aria-valuenow={leaderboard ? Math.round(percentage) : undefined}>
          <span style={{ width: `${percentage}%` }} />
        </div>
        <div className="progress-caption"><span>0 marks</span><span>{leaderboard ? `${percentage.toFixed(2)}% earned` : `${c.leaderboardMax} marks max`}</span></div>
      </div>
      <div className="formula-strip">
        <span className="formula-symbol" aria-hidden="true">ƒx</span>
        <div>
          <code>{substituted}{leaderboard && ` → ${marks(leaderboard.marks)} marks`}</code>
          {leaderboard && !leaderboard.crossed && <p className="field-hint">The cutoff must be strictly exceeded. Scores at or below it earn zero marks.</p>}
        </div>
        <a href="#methodology" aria-label="Read the calculation methodology"><ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
      <ReverseLeaderboardCalculator inputs={inputs} update={update} result={result} />
    </Card>
  )
}
