import { categories, posts, professionals } from '@/lib/marketplace'

export type ProfessionalService = {
  id: string
  title: string
  description: string
  categoryId: string
  skills: string[]
}

export type PortfolioItem = {
  id: string
  title: string
  description: string
  url?: string
}

export type ProfessionalProfile = {
  id: string
  name: string
  handle: string
  title: string
  initials: string
  location: string
  bio: string
  experience: string
  skills: string[]
  services: ProfessionalService[]
  portfolio: PortfolioItem[]
  isSample: boolean
}

export const professionalProfileStorageKey = 'umove-professional-profiles'

export const serviceCategoryOptions = categories
  .filter((category) => category !== 'Semua')
  .map((name) => ({ id: categoryId(name), name }))

export function categoryId(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const sampleProfiles: ProfessionalProfile[] = professionals.map((professional) => {
  const authoredPosts = posts.filter((post) => post.author.id === professional.id)
  const servicePosts = authoredPosts.filter((post) => post.type === 'service')
  const skills = Array.from(new Set(authoredPosts.flatMap((post) => post.skills)))

  return {
    id: professional.id,
    name: professional.name,
    handle: professional.handle,
    title: professional.title,
    initials: professional.initials,
    location: professional.location,
    bio: '',
    experience: '',
    skills,
    services: servicePosts.map((post) => ({
      id: post.id,
      title: post.title,
      description: post.body,
      categoryId: categoryId(post.category),
      skills: post.skills,
    })),
    portfolio: authoredPosts.map((post) => ({
      id: post.id,
      title: post.title,
      description: post.body,
    })),
    isSample: true,
  }
})

export function getProfessionalProfiles(): ProfessionalProfile[] {
  if (typeof window === 'undefined') return sampleProfiles

  try {
    const stored = window.localStorage.getItem(professionalProfileStorageKey)
    if (!stored) return sampleProfiles

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return sampleProfiles
    return parsed as ProfessionalProfile[]
  } catch {
    return sampleProfiles
  }
}

export function saveProfessionalProfiles(profiles: ProfessionalProfile[]) {
  window.localStorage.setItem(professionalProfileStorageKey, JSON.stringify(profiles))
}

export function findProfessionalProfiles(category?: string, query = '') {
  const normalizedQuery = query.trim().toLowerCase()
  return getProfessionalProfiles().filter((profile) => {
    const categoryMatches = !category || profile.services.some((service) => service.categoryId === category)
    const searchableText = [
      profile.name,
      profile.title,
      profile.location,
      profile.bio,
      profile.experience,
      ...profile.skills,
      ...profile.services.flatMap((service) => [service.title, service.description]),
    ].join(' ').toLowerCase()

    return categoryMatches && (!normalizedQuery || searchableText.includes(normalizedQuery))
  })
}
