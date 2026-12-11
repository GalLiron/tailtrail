import { createContext, useContext, useEffect, useState } from 'react'

// Connect / Avoid choices for nearby dogs. Saved in this browser only
// (localStorage) so the friends list is still there after a reload.
const KEY = 'tailtrail:dog-status'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return { status: saved?.status ?? {}, connectedAt: saved?.connectedAt ?? {} }
  } catch {
    return { status: {}, connectedAt: {} }
  }
}

const DogStatusContext = createContext(null)

export function DogStatusProvider({ children }) {
  const [state, setState] = useState(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage unavailable */ }
  }, [state])

  const toggle = (id, value) =>
    setState(({ status, connectedAt }) => {
      const next = status[id] === value ? null : value
      const at = { ...connectedAt }
      if (next === 'connected') at[id] = Date.now()
      else delete at[id]
      return { status: { ...status, [id]: next }, connectedAt: at }
    })

  return (
    <DogStatusContext.Provider value={{ status: state.status, connectedAt: state.connectedAt, toggle }}>
      {children}
    </DogStatusContext.Provider>
  )
}

export const useDogStatus = () => useContext(DogStatusContext)
