import { useCallback, useMemo, useState } from 'react'
import AuthContext from './authContext.js'

function readSavedSession() {
  try {
    const savedSession = localStorage.getItem('medislot-session')
    return savedSession ? JSON.parse(savedSession) : { user: null, token: null, role: null }
  } catch {
    return { user: null, token: null, role: null }
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSavedSession)

  const login = useCallback((result) => {
    const nextSession = {
      user: result.user,
      token: result.token,
      role: result.user.role,
    }

    // Saving the whole session keeps the login active after a page refresh.
    localStorage.setItem('medislot-session', JSON.stringify(nextSession))
    setSession(nextSession)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('medislot-session')
    setSession({ user: null, token: null, role: null })
  }, [])

  const value = useMemo(
    () => ({ ...session, login, logout }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
