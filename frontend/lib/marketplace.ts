export type PostType = 'need' | 'service' | 'content'
export type UserRole = 'UMKM' | 'Profesional'
export type WorkMode = 'Remote' | 'On-site' | 'Hybrid'

export type User = { id: string; name: string; handle: string; role: UserRole; title: string; initials: string; location: string; verified?: boolean; avatarTone: string }
export type Comment = { id: string; author: User; body: string; time: string }
export type Post = { id: string; type: PostType; author: User; time: string; title: string; body: string; category: string; skills: string[]; budget?: string; deadline?: string; mode: WorkMode; likes: number; comments: Comment[]; saved?: boolean; image?: string; meta?: string }

export const currentUser: User = { id: 'rina', name: 'Rina Pratiwi', handle: '@rinapratiwi', role: 'UMKM', title: 'Pemilik Kopi Lereng', initials: 'RP', location: 'Bandung, Jawa Barat', avatarTone: 'bg-accent text-accent-foreground' }
export const professionals: User[] = [
  { id: 'alya', name: 'Alya Putri', handle: '@alyaputri', role: 'Profesional', title: 'Graphic Designer', initials: 'AP', location: 'Jakarta · Remote', verified: true, avatarTone: 'bg-secondary text-primary' },
  { id: 'raka', name: 'Raka Pratama', handle: '@rakaweb', role: 'Profesional', title: 'Web Developer', initials: 'RP', location: 'Yogyakarta · Hybrid', verified: true, avatarTone: 'bg-primary text-primary-foreground' },
  { id: 'nadia', name: 'Nadia F', handle: '@nadiaf', role: 'Profesional', title: 'Social Media Specialist', initials: 'NF', location: 'Surabaya · Remote', avatarTone: 'bg-muted text-foreground' },
  { id: 'dimas', name: 'Dimas K', handle: '@dimask', role: 'Profesional', title: 'Photographer', initials: 'DK', location: 'Bandung · On-site', verified: true, avatarTone: 'bg-accent text-accent-foreground' },
]
export const businesses: User[] = [currentUser, { id: 'batik', name: 'Batik Arunika', handle: '@batikarunika', role: 'UMKM', title: 'Produk fashion lokal', initials: 'BA', location: 'Solo, Jawa Tengah', verified: true, avatarTone: 'bg-secondary text-primary' }, { id: 'dapur', name: 'Dapur Nusa', handle: '@dapurnusa', role: 'UMKM', title: 'Makanan rumahan', initials: 'DN', location: 'Malang, Jawa Timur', avatarTone: 'bg-accent text-accent-foreground' }]
const seedComments = (postId: string, count: number): Comment[] => Array.from({ length: count }, (_, index) => ({ id: `${postId}-comment-${index + 1}`, author: [businesses[0], professionals[2], professionals[0]][index % 3], body: ['Terima kasih, informasinya sangat membantu.', 'Setuju, ini insight yang menarik.', 'Semoga kolaborasinya berjalan lancar.'][index % 3], time: `${index + 1} jam lalu` }))

export const posts: Post[] = [
  { id: 'p1', type: 'need', author: businesses[0], time: '2 jam lalu', title: 'Sedang mencari desainer untuk redesign kemasan', body: 'Kami ingin membuat kemasan baru yang lebih mudah dikenali dan tetap terasa hangat. Mencari partner yang memahami brand makanan dan minuman.', category: 'Branding', skills: ['Desain Kemasan', 'Branding'], budget: 'Rp1–3 juta', deadline: '30 September 2026', mode: 'Remote', likes: 18, comments: seedComments('p1', 4) },
  { id: 'p2', type: 'service', author: professionals[0], time: '4 jam lalu', title: 'Jasa desain konten Instagram untuk UMKM', body: 'Saya membantu UMKM membangun tampilan media sosial yang konsisten, dari template konten sampai panduan visual yang mudah digunakan.', category: 'Media Sosial', skills: ['Content Design', 'Branding'], budget: 'Mulai Rp750 ribu', deadline: 'Estimasi 7 hari', mode: 'Remote', likes: 31, comments: seedComments('p2', 7), saved: true },
  { id: 'p3', type: 'content', author: professionals[2], time: 'Kemarin', title: '5 hal yang perlu diperhatikan sebelum membuat logo usaha', body: 'Logo yang baik bukan hanya terlihat menarik. Ia perlu mudah dikenali, relevan dengan pelanggan, dan bisa digunakan secara konsisten di banyak media.', category: 'Bisnis', skills: ['Branding'], mode: 'Remote', likes: 42, comments: seedComments('p3', 9), image: 'Panduan branding' },
  { id: 'p4', type: 'need', author: businesses[1], time: 'Kemarin', title: 'Mencari fotografer untuk katalog produk batik', body: 'Kami sedang menyiapkan koleksi baru dan membutuhkan foto produk yang bisa bercerita tentang detail kain serta proses di baliknya.', category: 'Fotografi & Video', skills: ['Product Photography'], budget: 'Rp500 ribu–1 juta', mode: 'On-site', likes: 12, comments: seedComments('p4', 2) },
  { id: 'p5', type: 'service', author: professionals[1], time: '2 hari lalu', title: 'Website sederhana untuk usaha yang ingin naik kelas', body: 'Membuat landing page ringan untuk memperkenalkan produk, menerima inquiry, dan terlihat lebih kredibel di mata pelanggan.', category: 'Website & Teknologi', skills: ['Next.js', 'Web Design'], budget: 'Mulai Rp2 juta', deadline: 'Estimasi 14 hari', mode: 'Hybrid', likes: 26, comments: seedComments('p5', 5) },
]
export const categories = ['Semua', 'Branding', 'Desain', 'Marketing', 'Media Sosial', 'Website & Teknologi', 'Fotografi & Video', 'Data', 'Bisnis', 'Legalitas']
export const typeLabels: Record<PostType, string> = { need: 'SEDANG MENCARI', service: 'MENAWARKAN JASA', content: 'KONTEN' }
export const typeText: Record<PostType, string> = { need: 'Sedang Mencari', service: 'Menawarkan Jasa', content: 'Konten' }
export const typeClass: Record<PostType, string> = { need: 'bg-accent text-accent-foreground', service: 'bg-secondary text-primary', content: 'bg-muted text-muted-foreground' }
