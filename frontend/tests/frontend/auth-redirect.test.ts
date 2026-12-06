import { describe, expect, it } from 'vitest'
import { profilePathForUser, roleLabel, safeNextPath, userInitials } from '@/lib/auth'

describe('safeNextPath', () => {
  it('falls back to the role dashboard when next is missing', () => {
    expect(safeNextPath(null, 'umkm')).toBe('/app')
    expect(safeNextPath(undefined, 'freelancer')).toBe('/discover')
    expect(safeNextPath('', 'admin')).toBe('/admin')
  })

  it('keeps internal protected paths', () => {
    expect(safeNextPath('/business/assessment', 'umkm')).toBe('/business/assessment')
    expect(safeNextPath('/projects/new?professional=1', 'umkm')).toBe('/projects/new?professional=1')
  })

  it('rejects external and auth-loop redirects', () => {
    expect(safeNextPath('https://example.com', 'umkm')).toBe('/app')
    expect(safeNextPath('//example.com', 'umkm')).toBe('/app')
    expect(safeNextPath('/login?next=/app', 'umkm')).toBe('/app')
    expect(safeNextPath('/register', 'freelancer')).toBe('/discover')
  })
})

describe('auth display helpers', () => {
  it('builds initials from the authenticated name', () => {
    expect(userInitials('Rina Pratiwi')).toBe('RP')
    expect(userInitials('  Budi  ')).toBe('B')
    expect(userInitials('')).toBe('?')
  })

  it('labels roles consistently', () => {
    expect(roleLabel('umkm')).toBe('UMKM')
    expect(roleLabel('freelancer')).toBe('Freelancer')
    expect(roleLabel('admin')).toBe('Admin')
  })

  it('routes each role to the correct profile surface', () => {
    expect(profilePathForUser({ id: 1, role: 'umkm' })).toBe('/business/profile')
    expect(profilePathForUser({ id: 2, role: 'freelancer' })).toBe('/professionals/me/edit')
    expect(profilePathForUser({ id: 3, role: 'admin' })).toBe('/admin')
  })
})
