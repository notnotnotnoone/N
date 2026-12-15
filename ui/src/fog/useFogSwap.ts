import { useEffect, useState } from 'react'

/**
 * Swarm Rebuild: when `key` changes, the old value dissolves into fog, the new
 * one takes its place at the thickest point, and it condenses.
 */
export function useFogSwap<T>(value: T, key: string, hold = 420): [T, boolean] {
  const [shown, setShown] = useState({ value, key })
  const veiled = shown.key !== key

  useEffect(() => {
    if (!veiled) return
    const id = window.setTimeout(() => setShown({ value, key }), hold)
    return () => window.clearTimeout(id)
  }, [veiled, value, key, hold])

  // Same key: pass edits straight through, no fog.
  return [veiled ? shown.value : value, veiled]
}
