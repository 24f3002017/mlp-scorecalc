import { useEffect, useState } from 'react'

export function useLocalStorage<T>(key: string, restore: (stored: unknown) => T) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return restore(saved === null ? null : JSON.parse(saved))
    } catch {
      return restore(null)
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // The calculator remains usable when persistent storage is unavailable.
    }
  }, [key, value])

  return [value, setValue] as const
}
