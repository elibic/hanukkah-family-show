import { useEffect, useRef } from 'react'

export type KeyName = 'space' | 'enter' | 'left' | 'right' | 'up' | 'down'
export type Handlers = Partial<Record<KeyName, (e: KeyboardEvent) => void>>

type Entry = { current: Handlers; modal: boolean }
const stack: Entry[] = []

export function dispatchKey(name: KeyName, e: KeyboardEvent) {
  const modals = stack.filter((x) => x.modal)
  const top = modals.length ? modals[modals.length - 1] : stack[stack.length - 1]
  // OK on a projector remote is Enter: wherever a screen only defines Space ("next"), Enter does the same.
  const h = top?.current[name] ?? (name === 'enter' ? top?.current.space : undefined)
  e.preventDefault()
  if (h) h(e)
}

/** Register key handlers. The latest mounted wins; modal layers (menu, splash) always win. */
export function useKeys(handlers: Handlers, enabled = true, modal = false) {
  const ref = useRef(handlers)
  ref.current = handlers
  useEffect(() => {
    if (!enabled) return
    const entry: Entry = {
      get current() {
        return ref.current
      },
      modal,
    }
    stack.push(entry)
    return () => {
      const i = stack.indexOf(entry)
      if (i >= 0) stack.splice(i, 1)
    }
  }, [enabled, modal])
}
