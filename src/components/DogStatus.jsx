import { createContext, useContext, useState } from 'react'

const DogStatusContext = createContext(null)

export function DogStatusProvider({ children }) {
  const [status, setStatus] = useState({})
  const toggle = (id, value) =>
    setStatus((s) => ({ ...s, [id]: s[id] === value ? null : value }))
  return <DogStatusContext.Provider value={{ status, toggle }}>{children}</DogStatusContext.Provider>
}

export const useDogStatus = () => useContext(DogStatusContext)
