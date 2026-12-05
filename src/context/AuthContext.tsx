import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthPayload, StaffUser } from '../types/api'
import { loginStaff, logoutStaff } from '../services/auth'
import { readSession } from '../services/session'

type AuthContextValue = {
  ready: boolean
  session: AuthPayload | null
  user: StaffUser | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [session, setSession] = useState<AuthPayload | null>(null)

  useEffect(() => {
    setSession(readSession())
    setReady(true)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      session,
      user: session?.user ?? null,
      login: async (email, password) => {
        const next = await loginStaff(email, password)
        setSession(next)
      },
      logout: async () => {
        await logoutStaff(session?.refreshToken)
        setSession(null)
      },
    }),
    [ready, session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
