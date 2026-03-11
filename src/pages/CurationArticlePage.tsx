import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useStore } from '../context/StoreContext'

function renderArticle(article: string) {
  const parts = article.split(/(!\[[^\]]*]\([^)]+\))/g).filter(Boolean)

  return parts.map((part, idx) => {
    const imageMatch = part.match(/^!\[([^\]]*)]\(([^)]+)\)$/)
    if (imageMatch) {
      const alt = imageMatch[1] || 'Изображение'
      const src = imageMatch[2]
      return (
        <img
          key={`img-${idx}`}
          src={src}
          alt={alt}
          className="my-6 w-full rounded-xl border border-[#0A0A0A] object-cover"
        />
      )
    }

    return (
      <p key={`txt-${idx}`} className="whitespace-pre-wrap break-words text-sm leading-relaxed text-neutral-300">
        {part}
      </p>
    )
  })
}

export function CurationArticlePage({ id }: { id?: string }) {
  const router = useRouter()
  const shouldReduceMotion = useReducedMotion()
  const { curations } = useStore()

  const curation = curations.find((item) => item.id === id && item.status === 'published')

  useEffect(() => {
    if (id && !curation) {
      router.replace('/curation')
    }
  }, [id, curation, router])

  if (!curation) return null

  return (
    <main className="bg-transparent px-5 pb-20 pt-24 sm:px-6 md:px-12 md:pb-32 md:pt-32">
      <motion.article
        className="mx-auto max-w-4xl"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <Link href="/curation" className="text-xs uppercase tracking-[0.14em] text-neutral-500 transition-colors hover:text-[#FFD700]">
          ← Назад к подборкам
        </Link>
        <p className="mt-8 text-xs uppercase tracking-[0.2em] text-[#FFD700]">
          Рейтинг: {curation.rating.toFixed(1)} / 10
        </p>
        <h1 className="mt-4 text-2xl font-bold uppercase tracking-[0.08em] text-[#FFD700] sm:text-3xl md:text-5xl">
          {curation.title}
        </h1>
        <div className="mt-5 flex flex-wrap gap-2">
          {curation.devices.map((device) => (
            <span
              key={`${curation.id}-${device}`}
              className="rounded border border-[#1A1A1A] bg-[#030303] px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-neutral-500"
            >
              {device}
            </span>
          ))}
        </div>
        <div className="mt-8 space-y-3">
          {curation.coverImage ? (
            <img
              src={curation.coverImage}
              alt={curation.title}
              className="max-h-[62dvh] w-full rounded-xl border border-[#0A0A0A] object-cover"
            />
          ) : null}
          {renderArticle(curation.article)}
        </div>
      </motion.article>
    </main>
  )
}
