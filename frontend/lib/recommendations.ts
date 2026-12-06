import {
  AnswerValue,
  AssessmentAnswers,
  AssessmentCategory,
  categoryLabels,
  questions,
} from '@/lib/assessment'

export type RecommendationRule = {
  id: string
  enabled: boolean
  validationStatus: 'draft' | 'validated'
  condition: {
    questionId: string
    operator: 'equals' | 'includes'
    expectedAnswer: string
  }
  action: {
    title: string
    description: string
  }
  serviceCategory: {
    id: string
    name: string
  }
}

export type RecommendationMatch = {
  rule: RecommendationRule
  evidence: string
}

export type AssessmentRecommendations = {
  developmentActions: RecommendationMatch[]
  professionalServiceCategories: RecommendationMatch[]
}

export const recommendationRules: RecommendationRule[] = []

function answerMatches(answer: AnswerValue | undefined, rule: RecommendationRule) {
  if (answer === undefined) return false

  if (rule.condition.operator === 'includes') {
    return Array.isArray(answer)
      ? answer.includes(rule.condition.expectedAnswer)
      : answer.includes(rule.condition.expectedAnswer)
  }

  return Array.isArray(answer)
    ? answer.includes(rule.condition.expectedAnswer)
    : answer === rule.condition.expectedAnswer
}

function createEvidence(questionId: string, answer: AnswerValue) {
  const question = questions.find((item) => item.id === questionId)
  if (!question) return 'Berdasarkan jawaban assessment yang cocok dengan aturan ini.'

  const displayedAnswer = Array.isArray(answer) ? answer.join(', ') : answer
  const dimension = categoryLabels[question.category as AssessmentCategory]
  return `Berdasarkan indikator “${question.question}” pada dimensi ${dimension} (jawaban: ${displayedAnswer}).`
}

export function getAssessmentRecommendations(
  answers: AssessmentAnswers,
  rules: RecommendationRule[] = recommendationRules,
): AssessmentRecommendations {
  const matches = rules.flatMap((rule) => {
    if (!rule.enabled || rule.validationStatus !== 'validated') return []

    const answer = answers[rule.condition.questionId]
    if (!answerMatches(answer, rule)) return []

    return [{ rule, evidence: createEvidence(rule.condition.questionId, answer) }]
  })

  return {
    developmentActions: matches,
    professionalServiceCategories: matches,
  }
}
