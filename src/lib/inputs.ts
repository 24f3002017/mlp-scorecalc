import { competition as c } from '../config/competition'
import { statuses, type ProjectInputs } from '../types'

export const defaults: ProjectInputs = {
  best: '', cutoff: '', submissions: '', maximumSubmissions: '', topTwenty: false,
  milestones: null, notebook: '', notebookSource: 'expected', viva: '', vivaSource: 'expected',
  theory: '', batch: 'unknown', bonusEligibility: 'pending', penalty: '0',
  registration: 'pending', cutoffDeadline: 'pending', levelOne: 'pending', levelTwo: 'pending',
  targetLeaderboard: '25', example: false,
}

export const example: ProjectInputs = {
  ...defaults,
  best: '0.710', cutoff: '0.650', submissions: '80', maximumSubmissions: '150',
  milestones: 4, notebook: '8', viva: '35', theory: 'september', batch: 'batch1',
  bonusEligibility: 'met', registration: 'met', cutoffDeadline: 'met', levelOne: 'met', example: true,
}

export function restoreInputs(stored: unknown): ProjectInputs {
  if (!stored || typeof stored !== 'object') return defaults
  const data = stored as Record<string, unknown>
  const clean = { ...defaults }
  const numericFields = ['best', 'cutoff', 'submissions', 'maximumSubmissions', 'notebook', 'viva', 'penalty', 'targetLeaderboard'] as const
  for (const field of numericFields) {
    const value = data[field]
    if (typeof value === 'number' && Number.isFinite(value)) clean[field] = String(value)
    if (typeof value === 'string' && value.length <= 64) clean[field] = value
  }
  const statusFields = ['bonusEligibility', 'registration', 'cutoffDeadline', 'levelOne', 'levelTwo'] as const
  for (const field of statusFields) {
    const status = statuses.find((status) => status === data[field])
    if (status) clean[field] = status
  }
  const { milestones, theory, batch, notebookSource, vivaSource } = data
  if (typeof milestones === 'number' && Number.isInteger(milestones) && milestones >= 0 && milestones <= c.milestoneMax) clean.milestones = milestones
  if (theory === 'january' || theory === 'may' || theory === 'september') clean.theory = theory
  if (batch === 'batch1' || batch === 'batch2') clean.batch = batch
  if (notebookSource === 'actual') clean.notebookSource = notebookSource
  if (vivaSource === 'actual') clean.vivaSource = vivaSource
  clean.topTwenty = data.topTwenty === true
  clean.example = data.example === true
  return clean
}
