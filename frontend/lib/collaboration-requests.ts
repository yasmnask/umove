export const collaborationStatusOptions = [
  'Menunggu tanggapan',
  'Bersedia berdiskusi',
  'Tidak dapat menerima',
  'Dibatalkan',
] as const

export type CollaborationStatus = (typeof collaborationStatusOptions)[number]

export type CollaborationRequest = {
  id: string
  title: string
  description: string
  category: string
  requesterName: string
  businessName: string
  professionalId: string
  professionalName: string
  status: CollaborationStatus
  response: string
  createdAt: string
  updatedAt: string
}

const storageKey = 'umove-collaboration-requests'
const updateEvent = 'umove:collaboration-requests-updated'

export function getCollaborationRequests(): CollaborationRequest[] {
  if (typeof window === 'undefined') return []
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value) ? value as CollaborationRequest[] : []
  } catch {
    return []
  }
}

export function saveCollaborationRequests(requests: CollaborationRequest[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(storageKey, JSON.stringify(requests))
  window.dispatchEvent(new Event(updateEvent))
}

export function createCollaborationRequest(request: Omit<CollaborationRequest, 'id' | 'status' | 'response' | 'createdAt' | 'updatedAt'>) {
  const now = new Date().toISOString()
  const created: CollaborationRequest = {
    ...request,
    id: crypto.randomUUID(),
    status: collaborationStatusOptions[0],
    response: '',
    createdAt: now,
    updatedAt: now,
  }
  saveCollaborationRequests([created, ...getCollaborationRequests()])
  return created
}

export function updateCollaborationRequest(id: string, patch: Pick<CollaborationRequest, 'status' | 'response'>) {
  saveCollaborationRequests(getCollaborationRequests().map((request) =>
    request.id === id ? { ...request, ...patch, updatedAt: new Date().toISOString() } : request,
  ))
}

export function subscribeToCollaborationRequests(onChange: () => void) {
  if (typeof window === 'undefined') return () => undefined
  window.addEventListener(updateEvent, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(updateEvent, onChange)
    window.removeEventListener('storage', onChange)
  }
}
