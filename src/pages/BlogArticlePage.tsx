import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useStore } from '../context/StoreContext'
import { formatBlogDate } from '../utils/helpers'

export function BlogArticlePage({ id }: { id?: string }) {
  const router = useRouter()
  const { blogArticles } = useStore()
  const shouldReduceMotion = useReducedMotion()

  const article = blogArticles.find((item) => item.id === id && item.status === 'published')

  useEffect(() => {
    if (id && !article) {
      router.replace('/')
    }
  }, [id, article, router])

  if (!article) return null

  return (
    <main className="bg-transparent px-5 pb-20 pt-24 sm:px-6 md:px-12 md:pb-32 md:pt-32">
      <motion.article
        className="mx-auto max-w-4xl"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <Link href="/" className="text-xs uppercase tracking-[0.14em] text-neutral-500 transition-colors hover:text-[#FFD700]">
          ← Назад на главную
        </Link>
        <p className="mt-8 text-xs uppercase tracking-[0.2em] text-[#FFD700]">
          {formatBlogDate(article.date)}
        </p>
        <h1 className="mt-4 text-2xl font-bold uppercase tracking-[0.08em] text-[#FFD700] sm:text-3xl md:text-5xl">
          {article.title}
        </h1>
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#1A1A1A] bg-[#050505]">
          <div className="aspect-[16/9] bg-[#030303]">
            {article.coverImage ? (
              <img
                src={article.coverImage}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-neutral-700">
                KLOUZER STORE JOURNAL
              </div>
            )}
          </div>
          <div className="p-5 sm:p-8">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-neutral-300">
              {article.content}
            </p>
          </div>
        </div>
      </motion.article>
    </main>
  )
}
