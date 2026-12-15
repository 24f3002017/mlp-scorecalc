import { describe, expect, it } from 'vitest'
import { bonusMarks, gradeFor, leaderboardMarks, milestoneMarks, passingEligibility, planViva, projectResult, reverseLeaderboard, submissionMarks, sumMarks } from './calculations'
import { defaults, example, restoreInputs } from './inputs'
import { bestInput, countInput, cutoffInput, notebookInput, numberInput, vivaInput } from './validation'

describe('leaderboard marks', () => {
  it('scales Kaggle performance and computes the percentage', () => {
    const result = leaderboardMarks(0.710, 0.650)
    expect(result?.marks).toBeCloseTo(24, 12)
    expect(result?.percentage).toBeCloseTo(80, 12)
    expect(result?.crossed).toBe(true)
  })

  it.each([0.650, 0.649999])('awards zero at or below the cutoff (%s)', (score) => {
    expect(leaderboardMarks(score, 0.650)).toEqual({ marks: 0, percentage: 0, crossed: false })
  })

  it('awards exactly 30 at the fixed top score', () => {
    expect(leaderboardMarks(0.725, 0.650)).toEqual({ marks: 30, percentage: 100, crossed: true })
  })

  it.each([[0.726, 0.650], [0.710, 0.725], [0.710, 0.726], [-1, 0.650], [NaN, 0.650], [0.710, -1], [0.710, Infinity]])(
    'rejects invalid scores and zero denominators (%s, %s)', (best, cutoff) => expect(leaderboardMarks(best, cutoff)).toBeNull(),
  )

  it('accepts long decimals and distinguishes missing fields from invalid fields', () => {
    expect(bestInput('0.710123456789')).toEqual({ kind: 'value', value: 0.710123456789 })
    expect(cutoffInput('')).toEqual({ kind: 'missing' })
    expect(bestInput('abc').kind).toBe('invalid')
    expect(bestInput('0x10').kind).toBe('invalid')
    expect(projectResult(defaults).leaderboard).toBeNull()
  })
})

describe('submission marks', () => {
  it.each([['0', '', 0], ['9', '9', 0], ['10', '150', 0], ['80', '150', 2.5], ['150', '150', 5]])(
    'awards the applicable marks for %s of %s', (count, maximum, expected) => {
      expect(submissionMarks(count, maximum, false)).toMatchObject({ kind: 'value', value: expected })
    },
  )

  it('applies the top-20% override with missing counts or an undefined calculation', () => {
    expect(submissionMarks('', '', true)).toMatchObject({ kind: 'value', value: 5 })
    expect(submissionMarks('10', '10', true)).toMatchObject({ kind: 'value', value: 5 })
  })

  it.each([['-1', '150'], ['1.5', '150'], ['9', '8'], ['11', '10'], ['0', '-1'], ['10', '10'], ['20', '15'], ['5', 'foo']])(
    'rejects invalid or undefined counts (%s, %s)', (count, maximum) => {
      expect(submissionMarks(count, maximum, false).kind).toBe('invalid')
    },
  )

  it('still validates supplied counts when the override is selected', () => {
    expect(submissionMarks('160', '150', true).kind).toBe('invalid')
  })

  it('keeps the result incomplete when required counts are missing', () => {
    expect(submissionMarks('', '150', false).kind).toBe('missing')
    expect(submissionMarks('10', '', false).kind).toBe('missing')
    expect(countInput('9007199254740992').kind).toBe('invalid')
  })
})

describe('project inputs', () => {
  it.each([0, 1, 2, 3, 4, 5])('awards one mark per milestone (%s)', (count) => {
    expect(milestoneMarks(count)).toBe(count)
    expect(passingEligibility(defaults, count, null).requirements[2].status).toBe(count >= 2 ? 'met' : 'unmet')
  })

  it('rejects missing and invalid milestone counts', () => {
    for (const invalid of [null, -1, 1.5, 6]) expect(milestoneMarks(invalid)).toBeNull()
    expect(passingEligibility(defaults, null, null).requirements[2].status).toBe('pending')
  })

  it('validates decimal notebook and viva marks', () => {
    expect(notebookInput('8.25')).toEqual({ kind: 'value', value: 8.25 })
    expect(vivaInput('24.75')).toEqual({ kind: 'value', value: 24.75 })
    expect(notebookInput('10').kind).toBe('value')
    expect(vivaInput('50').kind).toBe('value')
    expect(notebookInput('10.1').kind).toBe('invalid')
    expect(vivaInput('50.1').kind).toBe('invalid')
    expect(vivaInput('-1').kind).toBe('invalid')
    expect(notebookInput('').kind).toBe('missing')
  })

  it('safely restores supported values from outdated or malformed data', () => {
    expect(restoreInputs(null)).toEqual(defaults)
    expect(restoreInputs({ best: 0.71, milestones: 6, vivaSource: 'actual', theory: '<bad>', levelOne: true })).toMatchObject({
      best: '0.71', milestones: null, vivaSource: 'actual', theory: '', levelOne: 'pending',
    })
  })
})

describe('bonus, penalties and totals', () => {
  it.each(['batch1', 'batch2', 'unknown'] as const)('gives January students zero bonus in %s', (batch) => {
    expect(bonusMarks({ theory: 'january', batch, bonusEligibility: 'met' }).marks).toBe(0)
  })

  it.each(['may', 'september'] as const)('applies the batch and confirmation rules for %s', (theory) => {
    expect(bonusMarks({ theory, batch: 'batch1', bonusEligibility: 'met' }).marks).toBe(5)
    expect(bonusMarks({ theory, batch: 'batch1', bonusEligibility: 'unmet' }).marks).toBe(0)
    expect(bonusMarks({ theory, batch: 'batch1', bonusEligibility: 'pending' }).marks).toBeNull()
    expect(bonusMarks({ theory, batch: 'batch2', bonusEligibility: 'pending' }).marks).toBe(0)
    expect(bonusMarks({ theory, batch: 'unknown', bonusEligibility: 'met' }).marks).toBeNull()
  })

  it('reproduces the hypothetical example and its grade targets', () => {
    const result = projectResult(example)
    expect(result.leaderboard?.marks).toBeCloseTo(24, 12)
    expect(result.submission).toMatchObject({ value: 2.5 })
    expect(result).toMatchObject({ notebook: 8, milestones: 4, viva: 35, bonus: { marks: 5 }, maximum: 105, grade: { current: { letter: 'B' } } })
    expect(result.base).toBeCloseTo(73.5, 12)
    expect(result.total).toBeCloseTo(78.5, 12)
    expect(result.grade?.needed).toBeCloseTo(1.5, 12)
    expect(result.plans?.find((plan) => plan.letter === 'A')?.display).toBe(36.5)
    expect(result.plans?.find((plan) => plan.letter === 'S')?.display).toBe(46.5)
    expect(projectResult({ ...example, viva: '36.50' }).grade?.current?.letter).toBe('A')
    expect(projectResult({ ...example, viva: '46.50' }).grade?.current?.letter).toBe('S')
  })

  it('deducts registration penalties and keeps base marks independent', () => {
    const result = projectResult({ ...example, penalty: '2' })
    expect(result.base).toBeCloseTo(73.5, 12)
    expect(result.total).toBeCloseTo(76.5, 12)
    expect(numberInput('-1').kind).toBe('invalid')
    expect(projectResult({ ...example, penalty: '-1' }).total).toBeNull()
  })

  it('supports 105 points without capping or normalization', () => {
    const result = projectResult({ ...example, best: '0.725', submissions: '150', notebook: '10', milestones: 5, viva: '50' })
    expect(result.base).toBe(100)
    expect(result.total).toBe(105)
    expect(result.grade?.current?.letter).toBe('S')
  })

  it('preserves incomplete results and supports planning without a viva score', () => {
    expect(sumMarks([3, null, 2])).toBeNull()
    expect(projectResult(defaults)).toMatchObject({ base: null, total: null, grade: null, plans: null })
    expect(projectResult({ ...example, bonusEligibility: 'pending' })).toMatchObject({ total: null, maximum: null, plans: null })
    expect(projectResult({ ...example, viva: '' }).plans?.[0].display).toBe(46.5)
  })
})

describe('grades and target planning', () => {
  it.each([[90, 'S'], [80, 'A'], [70, 'B'], [60, 'C'], [50, 'D'], [89.999, 'A'], [79.999, 'B'], [69.999, 'C'], [59.999, 'D']])(
    'uses the provisional threshold for %s', (score, grade) => expect(gradeFor(score).current?.letter).toBe(grade),
  )

  it('shows the next grade and remaining marks below the D threshold', () => {
    expect(gradeFor(49.5)).toEqual({ current: null, next: { letter: 'D', threshold: 50 }, needed: 0.5 })
    expect(gradeFor(105).next).toBeNull()
  })

  it('uses the minimum viva mark, rounds upward and marks impossible targets', () => {
    expect(planViva(50, 40)).toEqual({ required: 25, display: 25, achievable: true })
    expect(planViva(80, 43.499)).toMatchObject({ display: 36.51, achievable: true })
    expect(planViva(90, 40)).toMatchObject({ display: 50, achievable: true })
    expect(planViva(90, 39.999)).toMatchObject({ achievable: false })
  })

  it('reverses the leaderboard formula and checks achievement', () => {
    expect(reverseLeaderboard(24, 0.650, 0.710)).toEqual({ required: 0.710, improvement: 0, achieved: true })
    expect(reverseLeaderboard(30, 0.650, 0.710)?.improvement).toBeCloseTo(0.015, 12)
    expect(reverseLeaderboard(0, 0.650, 0.650)).toMatchObject({ required: 0.650, achieved: true })
    expect(reverseLeaderboard(20, 0.650, null)).toMatchObject({ improvement: null, achieved: null })
    expect(reverseLeaderboard(30, 0.725, 0.710)).toBeNull()
    expect(reverseLeaderboard(31, 0.650, 0.710)).toBeNull()
  })
})

describe('passing eligibility', () => {
  it('requires independent deadline confirmation', () => {
    expect(projectResult({ ...example, cutoffDeadline: 'pending' }).eligibility.requirements[1].status).toBe('pending')
  })

  it('requires confirmed clearance plus at least 25 actual Level-2 marks', () => {
    const cleared = { ...example, levelTwo: 'met' as const }
    expect(projectResult(cleared).eligibility).toMatchObject({ overall: 'pending', met: 4 })
    expect(projectResult({ ...cleared, vivaSource: 'actual', viva: '24.99' }).eligibility.overall).toBe('unmet')
    expect(projectResult({ ...cleared, vivaSource: 'actual', viva: '25' }).eligibility).toMatchObject({ overall: 'met', met: 5 })
    expect(projectResult({ ...cleared, vivaSource: 'actual', viva: '' }).eligibility.overall).toBe('pending')
    expect(projectResult({ ...cleared, registration: 'unmet' }).eligibility.overall).toBe('unmet')
    expect(projectResult({ ...example, levelTwo: 'unmet' }).eligibility.overall).toBe('unmet')
  })
})
