"use client"

import { useMemo, useState } from 'react'
import { AuthenticatedShell } from '@/components/authenticated-shell'
import { ChevronDown, LifeBuoy, Search } from 'lucide-react'

const faqs = [
  ['Bagaimana cara menyelesaikan penilaian usaha?', 'Buka Penilaian usaha saya, jawab pertanyaan di setiap kategori, lalu lihat hasil dan rekomendasi yang dibuat dari jawabanmu.'],
  ['Bagaimana cara mengajukan kolaborasi?', 'Buka Kolaborasi atau profil freelancer yang kamu minati. Jelaskan kebutuhan usaha, lalu pantau status dan tanggapan pada detail permintaan. Pengajuan belum berarti pekerjaan telah disepakati.'],
  ['Bagaimana cara menemukan profesional?', 'Gunakan menu Temukan untuk mencari berdasarkan keahlian, jenis layanan, atau kebutuhan usaha. Kamu bisa menyimpan postingan dan menghubungi profil yang relevan.'],
  ['Apakah data usaha saya aman?', 'Data yang kamu masukkan digunakan untuk membantu menyusun pengalaman dan rekomendasi usaha. Hindari memasukkan informasi rahasia yang tidak diperlukan.'],
]

export default function HelpPage() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<number | null>(0)
  const visibleFaqs = useMemo(() => faqs.filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(query.toLowerCase())), [query])

  return (
    <AuthenticatedShell>
      <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1040px]">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_12px_32px_-36px_rgba(46,93,150,0.4)] sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <LifeBuoy className="size-5" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Pusat bantuan</p>
                <h1 className="mt-1.5 font-serif text-[30px] font-semibold leading-tight tracking-[-0.03em] sm:text-[34px]">Ada yang bisa kami bantu?</h1>
                <p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-muted-foreground">Temukan jawaban cepat tentang assessment, kolaborasi, dan cara bertumbuh bersama U-MOVE.</p>
              </div>
            </div>
            <label className="relative mt-5 block">
              <span className="sr-only">Cari pertanyaan</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari pertanyaan atau topik..." className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-4 text-[12px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10" />
            </label>
          </section>

          <section className="mt-4 rounded-2xl border border-border bg-card p-4 shadow-[0_12px_32px_-36px_rgba(46,93,150,0.4)] sm:p-5">
            <h2 className="font-serif text-[20px] font-semibold tracking-[-0.02em]">Pertanyaan yang sering ditanyakan</h2>
            <div className="mt-3 divide-y divide-border">
              {visibleFaqs.map(([question, answer], index) => (
                <div key={question}>
                  <button onClick={() => setOpen(open === index ? null : index)} className="flex w-full items-center justify-between gap-4 py-3.5 text-left text-[12px] font-semibold">
                    <span>{question}</span>
                    <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform ${open === index ? 'rotate-180' : ''}`} />
                  </button>
                  {open === index && <p className="-mt-1 max-w-3xl pb-4 text-[12px] leading-5 text-muted-foreground">{answer}</p>}
                </div>
              ))}
            </div>
            {visibleFaqs.length === 0 && <p className="py-4 text-[12px] text-muted-foreground">Tidak ada pertanyaan yang cocok dengan pencarianmu.</p>}
          </section>
        </div>
      </main>
    </AuthenticatedShell>
  )
}
