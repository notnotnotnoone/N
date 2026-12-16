import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * Swarm Rebuild: when `key` changes, the old value dissolves into fog, the new
 * one takes its place at the thickest point, and it condenses. With reduced
 * motion the swap is simply instant, never a blank hold.
 */
export function useFogSwap<T>(value: T, key: string, hold = 420): [T, boolean] {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState({ value, key })
  const stale = shown.key !== key
  const veiled = !reduced && stale

  useEffect(() => {
    if (!stale) return
    const id = window.setTimeout(() => setShown({ value, key }), reduced ? 0 : hold)
    return () => window.clearTimeout(id)
  }, [stale, value, key, hold, reduced])

  // Same key, or reduced motion: pass the current value straight through.
  return [reduced || !veiled ? value : shown.value, veiled]
}
