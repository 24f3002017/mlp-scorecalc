import { competition as c } from '../config/competition'
import { provisionalGrades, type Grade } from '../config/grading'
import type { ProjectInputs, Status, Validation } from '../types'
import { bestInput, countInput, cutoffInput, notebookInput, numberInput, valueOf, vivaInput } from './validation'

export function leaderboardMarks(best: number, cutoff: number) {
  if (bestInput(String(best)).kind !== 'value' || cutoffInput(String(cutoff)).kind !== 'value') return null
  const crossed = best > cutoff
  const marks = Math.min(c.leaderboardMax, Math.max(0, c.leaderboardMax * ((best - cutoff) / (c.topScore - cutoff))))
  return { marks, percentage: 100 * marks / c.leaderboardMax, crossed }
}

type SubmissionResult = Validation & { rule: string }

export function submissionMarks(rawCount: string, rawMaximum: string, topTwenty: boolean): SubmissionResult {
  const count = countInput(rawCount)
  const maximum = countInput(rawMaximum)
  if (count.kind === 'invalid') return { ...count, rule: 'Check your valid submission count.' }
  if (maximum.kind === 'invalid') return { ...maximum, rule: 'Check the leaderboard maximum.' }
  if (count.kind === 'value' && maximum.kind === 'value' && count.value > maximum.value) {
    return { kind: 'invalid', message: 'Your submission count cannot exceed the leaderboard maximum.', rule: 'Check both submission counts.' }
  }
  if (topTwenty) return { kind: 'value', value: c.submissionMax, rule: 'Rule 1 · Top 20% earns full submission marks.' }
  if (count.kind === 'missing') return { kind: 'missing', rule: 'Enter your number of valid submissions.' }
  if (count.value < c.submissionMinimum) return { kind: 'value', value: 0, rule: `Rule 2 · Fewer than ${c.submissionMinimum} valid submissions earns zero marks.` }
  if (maximum.kind === 'missing') return { kind: 'missing', rule: 'Enter the leaderboard maximum to apply Rule 3.' }
  if (maximum.value <= c.submissionMinimum) {
    return { kind: 'invalid', message: `The formula requires a leaderboard maximum greater than ${c.submissionMinimum}.`, rule: 'Rule 3 · The calculation is undefined for these counts.' }
  }
  return {
    kind: 'value', value: c.submissionMax * (count.value - c.submissionMinimum) / (maximum.value - c.submissionMinimum),
    rule: 'Rule 3 · Marks scale with valid submissions above the minimum.',
  }
}

export function milestoneMarks(count: number | null) {
  return count !== null && Number.isInteger(count) && count >= 0 && count <= c.milestoneMax ? count : null
}

export function bonusMarks({ theory, batch, bonusEligibility }: Pick<ProjectInputs, 'theory' | 'batch' | 'bonusEligibility'>) {
  if (!theory) return { marks: null, reason: 'Select your theory completion term to check bonus eligibility.' }
  if (!c.theoryTerms[theory].bonusEligible) return { marks: 0, reason: 'This theory completion term earns zero bonus marks.' }
  if (batch === 'batch2') return { marks: 0, reason: 'Batch 2 earns zero bonus marks.' }
  if (batch === 'unknown') return { marks: null, reason: 'Bonus is pending until your viva batch is confirmed.' }
  if (bonusEligibility === 'pending') return { marks: null, reason: 'Confirm whether you meet the Batch 1 bonus conditions.' }
  if (bonusEligibility === 'unmet') return { marks: 0, reason: 'The Batch 1 bonus conditions are unmet.' }
  return { marks: c.bonusMax, reason: 'Batch 1 and bonus eligibility are confirmed for this theory term.' }
}

export function sumMarks(values: readonly (number | null)[]): number | null {
  return values.reduce<number | null>((sum, value) => sum === null || value === null ? null : sum + value, 0)
}

function atLeast(value: number, threshold: number) {
  // Allow for arithmetic noise from combining the unrounded marking components.
  return value >= threshold || threshold - value <= 4 * Number.EPSILON * Math.abs(threshold)
}

export function gradeFor(total: number) {
  const index = provisionalGrades.findIndex(({ threshold }) => atLeast(total, threshold))
  const current = provisionalGrades[index] ?? null
  const next = index === 0 ? null : provisionalGrades[index < 0 ? provisionalGrades.length - 1 : index - 1]
  return { current, next, needed: next ? next.threshold - total : null }
}

export function planViva(threshold: number, fixedMarks: number) {
  const required = Math.max(c.vivaMinimum, threshold - fixedMarks)
  // Remove binary rounding noise at exact hundredths before rounding upward.
  const scaled = required * 100
  const nearest = Math.round(scaled)
  const display = Math.abs(scaled - nearest) <= 4 * Number.EPSILON * Math.abs(scaled)
    ? nearest / 100
    : Math.ceil(scaled) / 100
  return { required, achievable: atLeast(c.vivaMax, required), display }
}

export function reverseLeaderboard(target: number, cutoff: number, current: number | null) {
  if (valueOf(numberInput(String(target), { max: c.leaderboardMax })) === null || valueOf(cutoffInput(String(cutoff))) === null) return null
  const required = target === c.leaderboardMax ? c.topScore : cutoff + target / c.leaderboardMax * (c.topScore - cutoff)
  const marks = current === null ? null : leaderboardMarks(current, cutoff)
  return {
    required,
    improvement: marks && current !== null ? Math.max(0, required - current) : null,
    achieved: marks && current !== null ? current >= required && (target === 0 || marks.crossed) : null,
  }
}

export function passingEligibility(inputs: ProjectInputs, milestones: number | null, viva: number | null) {
  const milestone: Status = milestones === null ? 'pending' : milestones >= c.milestoneMinimum ? 'met' : 'unmet'
  let levelTwo: Status = 'pending'
  if (inputs.levelTwo === 'unmet' || (inputs.vivaSource === 'actual' && viva !== null && viva < c.vivaMinimum)) {
    levelTwo = 'unmet'
  } else if (inputs.levelTwo === 'met' && inputs.vivaSource === 'actual' && viva !== null && viva >= c.vivaMinimum) {
    levelTwo = 'met'
  }
  const requirements = [
    { key: 'registration', name: 'Project registration', status: inputs.registration },
    { key: 'cutoffDeadline', name: 'Kaggle cutoff crossed by deadline', status: inputs.cutoffDeadline },
    { key: 'milestones', name: `At least ${c.milestoneMinimum} milestones completed`, status: milestone },
    { key: 'levelOne', name: 'Level-1 viva cleared', status: inputs.levelOne },
    { key: 'levelTwo', name: 'Level-2 viva cleared', status: levelTwo },
  ] as const
  const met = requirements.filter(({ status }) => status === 'met').length
  const overall: Status = requirements.some(({ status }) => status === 'unmet') ? 'unmet' : met === requirements.length ? 'met' : 'pending'
  return { requirements, met, overall }
}

export type GradePlan = Grade & ReturnType<typeof planViva>

export function projectResult(inputs: ProjectInputs) {
  const best = valueOf(bestInput(inputs.best))
  const cutoff = valueOf(cutoffInput(inputs.cutoff))
  const leaderboard = best !== null && cutoff !== null ? leaderboardMarks(best, cutoff) : null
  const submission = submissionMarks(inputs.submissions, inputs.maximumSubmissions, inputs.topTwenty)
  const notebook = valueOf(notebookInput(inputs.notebook))
  const viva = valueOf(vivaInput(inputs.viva))
  const milestones = milestoneMarks(inputs.milestones)
  const bonus = bonusMarks(inputs)
  const penalty = valueOf(numberInput(inputs.penalty.trim() || '0'))
  const beforeViva = sumMarks([notebook, milestones, leaderboard?.marks ?? null, valueOf(submission)])
  const base = sumMarks([beforeViva, viva])
  const fixed = sumMarks([beforeViva, bonus.marks, penalty === null ? null : -penalty])
  const total = sumMarks([fixed, viva])
  const maximum = bonus.marks === null ? null : c.baseMax + bonus.marks
  const grade = total === null ? null : gradeFor(total)
  const plans: GradePlan[] | null = fixed === null ? null : provisionalGrades.map((grade) => ({ ...grade, ...planViva(grade.threshold, fixed) }))
  const eligibility = passingEligibility(inputs, milestones, viva)
  return { best, cutoff, leaderboard, submission, notebook, viva, milestones, bonus, penalty, base, total, maximum, grade, plans, eligibility }
}

export type ProjectResult = ReturnType<typeof projectResult>
