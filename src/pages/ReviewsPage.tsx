import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useStore } from '../context/StoreContext'
import { extractExcerpt, formatBlogDate } from '../utils/helpers'

export function ReviewsPage() {
  const shouldReduceMotion = useReducedMotion()
  const { blogArticles } = useStore()
  const publishedArticles = blogArticles
    .filter((article) => article.status === 'published')
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))

  return (
    <main className="bg-transparent px-5 pb-16 pt-24 sm:px-6 md:px-12 md:pb-24 md:pt-32">
      <motion.section
        className="mx-auto max-w-6xl"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-[#FFD700]">Обзоры</p>
        <h1 className="mt-4 text-3xl font-bold uppercase tracking-[0.08em] text-[#FFD700] md:text-5xl md:tracking-[0.1em]">
          Последние обзоры
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-500">
          Чёткие обзоры без лишнего шума: только суть, детали и впечатления от устройств.
        </p>

        {publishedArticles.length ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedArticles.map((post) => (
              <Link
                href={`/blog/${post.id}`}
                key={post.id}
                className="overflow-hidden rounded-2xl border border-[#1A1A1A] bg-[#050505] transition-colors hover:border-[#FFD700]"
              >
                <div className="aspect-[16/8] bg-[#030303]">
                  {post.coverImage ? (
                    <img src={post.coverImage} alt={post.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-neutral-700">
                      KLOUZER STORE REVIEW
                    </div>
                  )}
                </div>
                <article className="p-6">
                  <h3 className="text-xl font-bold uppercase tracking-[0.08em] text-[#FFD700]">
                    {post.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                    {extractExcerpt(post.content, 120)}
                  </p>
                  <p className="mt-5 text-xs uppercase tracking-[0.18em] text-neutral-700">
                    {formatBlogDate(post.date)}
                  </p>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#1A1A1A] bg-[#050505] p-10 text-center text-neutral-500">
            Пока нет опубликованных обзоров.
          </div>
        )}
      </motion.section>
    </main>
  )
}
