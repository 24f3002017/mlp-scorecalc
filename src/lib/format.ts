import { competition } from '../config/competition'
import type { ProjectResult } from './calculations'
import { valueOf } from './validation'
import type { ProjectInputs, Status } from '../types'

export const statusLabels: Record<Status, string> = { met: 'Met', unmet: 'Not met', pending: 'Pending' }

export function marks(value: number | null) {
  return value === null ? '—' : value.toFixed(2)
}

export function kaggle(value: number | null) {
  if (value === null) return '—'
  const exact = String(value)
  if (exact.includes('e')) return exact
  const decimals = exact.split('.')[1]?.length ?? 0
  return decimals < 3 ? value.toFixed(3) : exact
}

export const independence = 'MLP ScoreCalc is an independent, student-made project. It is not an official IIT Madras portal and is not affiliated with or endorsed by IIT Madras.'
export const estimateDisclaimer = 'All calculations and grade predictions are estimates for informational purposes only. Please refer to the official MLP Project guidelines for final evaluation criteria.'

export function scoreText(result: ProjectResult, inputs: ProjectInputs) {
  const { leaderboard, submission, notebook, milestones, viva, bonus, penalty, total, maximum, grade, eligibility } = result
  const score = (value: number | null, max: number | null) => `${marks(value)}${max !== null ? `/${max}` : ''}`
  return [
    `MLP ScoreCalc · ${competition.term}`,
    inputs.example ? 'Hypothetical example' : '',
    `Kaggle score: ${kaggle(result.best)}`,
    `Leaderboard: ${score(leaderboard?.marks ?? null, competition.leaderboardMax)}`,
    `Submissions: ${score(valueOf(submission), competition.submissionMax)}`,
    `Notebook (${inputs.notebookSource === 'actual' ? 'actual' : 'estimated'}): ${score(notebook, competition.notebookMax)}`,
    `Milestones: ${score(milestones, competition.milestoneMax)}`,
    `Level-2 viva (${inputs.vivaSource}): ${score(viva, competition.vivaMax)}`,
    `Bonus: ${bonus.marks === null ? 'Pending' : marks(bonus.marks)}`,
    `Registration penalty: ${marks(penalty)}`,
    `Estimated total: ${total === null ? 'Incomplete' : score(total, maximum)}`,
    `Estimated grade: ${grade ? grade.current?.letter ?? 'Below provisional D threshold' : 'Incomplete'}`,
    `Mandatory requirements: ${eligibility.met}/${eligibility.requirements.length} met · ${statusLabels[eligibility.overall]}`,
    ...eligibility.requirements.map(({ name, status }) => `  ${name}: ${statusLabels[status]}`),
    '',
    independence,
    estimateDisclaimer,
  ].filter((line, index) => index !== 1 || line !== '').join('\n')
}
