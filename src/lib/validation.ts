import { competition as c } from '../config/competition'
import type { Validation } from '../types'

export function numberInput(raw: string, options: { max?: number; exclusiveMax?: boolean; integer?: boolean } = {}): Validation {
  const input = raw.trim()
  const { max = Number.MAX_SAFE_INTEGER, exclusiveMax, integer } = options
  if (!input) return { kind: 'missing' }
  const value = Number(input)
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(input) || !Number.isFinite(value)) {
    return { kind: 'invalid', message: 'Enter a valid number.' }
  }
  if (value < 0) return { kind: 'invalid', message: 'Enter a number of zero or more.' }
  if (exclusiveMax ? value >= max : value > max) {
    return { kind: 'invalid', message: exclusiveMax ? `Enter a value below ${max}.` : `Enter a value of ${max} or less.` }
  }
  if (integer && !Number.isSafeInteger(value)) return { kind: 'invalid', message: 'Enter a whole number.' }
  return { kind: 'value', value }
}

export const bestInput = (raw: string) => numberInput(raw, { max: c.topScore })
export const cutoffInput = (raw: string) => numberInput(raw, { max: c.topScore, exclusiveMax: true })
export const countInput = (raw: string) => numberInput(raw, { integer: true })
export const notebookInput = (raw: string) => numberInput(raw, { max: c.notebookMax })
export const vivaInput = (raw: string) => numberInput(raw, { max: c.vivaMax })
export const targetInput = (raw: string) => numberInput(raw, { max: c.leaderboardMax })

export function valueOf<T>(parsed: Validation<T>): T | null {
  return parsed.kind === 'value' ? parsed.value : null
}
