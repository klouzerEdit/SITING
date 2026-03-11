import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useStore } from '../context/StoreContext'

export function CurationPage() {
  const shouldReduceMotion = useReducedMotion()
  const { curations } = useStore()
  const publishedCurations = curations.filter((item) => item.status === 'published')

  return (
    <main className="bg-transparent px-5 pb-16 pt-24 sm:px-6 md:px-12 md:pb-24 md:pt-32">
      <motion.section
        className="mx-auto max-w-6xl"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-[#FFD700]">Подборка</p>
        <h1 className="mt-4 text-3xl font-bold uppercase tracking-[0.08em] text-[#FFD700] md:text-5xl md:tracking-[0.1em]">
          Выбор подборок
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-500">
          Выбирай готовую подборку или создай свою через админ-панель.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {publishedCurations.map((item) => (
            <Link
              key={item.id}
              href={`/curation/${item.id}`}
              className="rounded-2xl border border-[#1A1A1A] bg-[#050505] p-6 transition-colors hover:border-[#FFD700]"
            >
              {item.coverImage ? (
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="mb-5 h-36 w-full rounded-xl object-cover"
                />
              ) : null}
              <div className="flex items-center justify-between gap-3">
                <p className="text-base font-semibold uppercase tracking-[0.08em] text-[#FFD700]">{item.title}</p>
                <span className="rounded border border-[#FFD700]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFD700]">
                  {item.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                {item.article.replace(/!\[[^\]]*]\([^)]+\)/g, '').trim().slice(0, 120)}...
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.devices.map((device) => (
                  <span
                    key={`${item.id}-${device}`}
                    className="rounded border border-[#1A1A1A] bg-[#030303] px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-neutral-500"
                  >
                    {device}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </motion.section>
    </main>
  )
}
