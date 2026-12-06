import { describe, expect, it } from 'vitest'
import {
  allowedPostTypesForRole,
  parseSkills,
  postAuthorProfileHref,
  postTypeLabels,
  type PostAuthor,
} from '@/lib/post-api'

describe('post API helpers', () => {
  it('cleans and deduplicates comma or newline separated skills', () => {
    expect(parseSkills('Logo, branding, LOGO\n , Copywriting')).toEqual([
      'Logo',
      'branding',
      'Copywriting',
    ])
  })

  it('limits post types by role', () => {
    expect(allowedPostTypesForRole('umkm')).toEqual(['info', 'promo', 'need'])
    expect(allowedPostTypesForRole('freelancer')).toEqual(['info', 'service'])
    expect(allowedPostTypesForRole('admin')).toEqual([])
  })

  it('builds public profile links from post authors', () => {
    const freelancer: PostAuthor = {
      id: 1,
      name: 'Budi Santoso',
      role: 'freelancer',
      profile_id: 12,
      headline: 'Graphic Designer',
      handle: 'budidesign',
      location: 'Jakarta',
      avatar_path: null,
    }
    const umkm: PostAuthor = {
      ...freelancer,
      id: 2,
      name: 'Kopi Lereng',
      role: 'umkm',
      profile_id: 7,
    }

    expect(postAuthorProfileHref(freelancer)).toBe('/professionals/12')
    expect(postAuthorProfileHref(umkm)).toBe('/business/7')
    expect(postAuthorProfileHref({ ...freelancer, profile_id: null })).toBeNull()
  })

  it('exposes labels for each post type', () => {
    expect(postTypeLabels.need).toBe('KEBUTUHAN')
    expect(postTypeLabels.service).toBe('LAYANAN')
  })
})
