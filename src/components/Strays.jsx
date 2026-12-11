import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { localStrayStore, reporterId } from '../strays'

const StraysContext = createContext(null)

export function StraysProvider({ children, store = localStrayStore }) {
  const [strays, setStrays] = useState([])
  const me = useMemo(() => reporterId(), [])

  const refresh = useCallback(() => store.list().then(setStrays), [store])
  useEffect(() => { refresh() }, [refresh])

  const addStray = useCallback(async (s) => {
    const saved = await store.add(s)
    setStrays((prev) => [...prev, saved])
    return saved
  }, [store])

  const removeStray = useCallback(async (id) => {
    await store.remove(id)
    setStrays((prev) => prev.filter((s) => s.id !== id))
  }, [store])

  const value = useMemo(() => ({
    strays, addStray, removeStray, refresh, isMine: (s) => s.reporter === me,
  }), [strays, addStray, removeStray, refresh, me])

  return <StraysContext.Provider value={value}>{children}</StraysContext.Provider>
}

export const useStrays = () => useContext(StraysContext)
