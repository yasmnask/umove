'use client'

import { useEffect, useState } from 'react'
import { AUTH_CHANGE_EVENT, getSession, type AuthUser } from '@/lib/auth'

export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    const sync = () => setUser(getSession()?.user ?? null)
    sync()

    window.addEventListener(AUTH_CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return user
}
