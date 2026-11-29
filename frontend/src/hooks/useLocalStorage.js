import { useEffect, useState } from 'react'

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v)

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key))
      return isObject(stored) ? { ...initial, ...stored } : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.warn('Could not save data in this browser.', error)
    }
  }, [key, value])

  return [value, setValue]
}
