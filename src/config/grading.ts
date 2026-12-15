export const provisionalGrades = [
  { letter: 'S', threshold: 90 },
  { letter: 'A', threshold: 80 },
  { letter: 'B', threshold: 70 },
  { letter: 'C', threshold: 60 },
  { letter: 'D', threshold: 50 },
] as const

export type Grade = (typeof provisionalGrades)[number]
