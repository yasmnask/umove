import { ApiError, apiFetch, firstValidationError } from '@/lib/api'

export type AssessmentStatus = 'draft' | 'submitted'
export type AssessmentIndicatorType = 'single' | 'multiple' | 'frequency' | 'rating'
export type AssessmentAnswerValue = string | string[] | null

export type AssessmentIndicatorData = {
  id: number
  slug: string
  question: string
  type: AssessmentIndicatorType
  options: string[]
  required: boolean
  validation_status: string
  sort_order: number
}

export type AssessmentDimensionData = {
  id: number
  slug: string
  label: string
  status: string
  sort_order: number
  indicators: AssessmentIndicatorData[]
}

export type AssessmentAnswerData = {
  indicator_id: number
  answer: string | string[] | null
}

export type AssessmentSession = {
  id: number
  status: AssessmentStatus
  submitted_at: string | null
  created_at: string | null
  updated_at: string | null
  answers: AssessmentAnswerData[]
}

export type AssessmentSessionResponse = {
  assessment: AssessmentSession | null
  progress: { answered: number; required: number }
  meta: { score_available: boolean; message: string }
}

export type AssessmentIndicatorsResponse = {
  dimensions: AssessmentDimensionData[]
  meta: { baseline: boolean; total_dimensions: number; total_indicators: number; message: string }
}

export function assessmentErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return firstValidationError(error) ?? error.message
  return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.'
}

export function getAssessmentIndicators() {
  return apiFetch<AssessmentIndicatorsResponse>('/assessment/indicators')
}

export function getCurrentAssessment() {
  return apiFetch<AssessmentSessionResponse>('/assessments/current')
}

export function createAssessment() {
  return apiFetch<AssessmentSessionResponse>('/assessments', { method: 'POST' })
}

export function getAssessmentSession(id: number) {
  return apiFetch<AssessmentSessionResponse>(`/assessments/${id}`)
}

export function saveAssessmentAnswers(id: number, answers: AssessmentAnswerData[]) {
  return apiFetch<{ message: string } & AssessmentSessionResponse>(`/assessments/${id}/answers`, {
    method: 'PATCH',
    body: JSON.stringify({ answers }),
  })
}

export function submitAssessment(id: number) {
  return apiFetch<{ message: string } & AssessmentSessionResponse>(`/assessments/${id}/submit`, {
    method: 'POST',
  })
}
