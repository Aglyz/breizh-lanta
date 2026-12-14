import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

async function api(path, body) {
  const res = await fetch(`/api/auth${path}`, {
    method: body !== undefined ? 'POST' : 'GET',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Une erreur est survenue')
  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Au chargement : le cookie de session est-il encore valide ?
  useEffect(() => {
    let active = true
    api('/me')
      .then(user => active && setUser(user))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  const login = async (email, password) => setUser(await api('/login', { email, password }))
  const register = (email, password, code) => api('/register', { email, password, code })
  const logout = async () => {
    await api('/logout', {})
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
