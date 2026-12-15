import type { competition } from '../config/competition'

export const statuses = ['pending', 'met', 'unmet'] as const
export type Status = (typeof statuses)[number]
export type TheoryTerm = keyof typeof competition.theoryTerms
export type VivaBatch = 'unknown' | 'batch1' | 'batch2'
export type MarkSource = 'expected' | 'actual'

export interface ProjectInputs {
  best: string
  cutoff: string
  submissions: string
  maximumSubmissions: string
  topTwenty: boolean
  milestones: number | null
  notebook: string
  notebookSource: MarkSource
  viva: string
  vivaSource: MarkSource
  theory: TheoryTerm | ''
  batch: VivaBatch
  bonusEligibility: Status
  penalty: string
  registration: Status
  cutoffDeadline: Status
  levelOne: Status
  levelTwo: Status
  targetLeaderboard: string
  example: boolean
}

export type UpdateInput = <K extends keyof ProjectInputs>(key: K, value: ProjectInputs[K]) => void

export type Validation<T = number> =
  | { kind: 'value'; value: T }
  | { kind: 'missing' }
  | { kind: 'invalid'; message: string }
