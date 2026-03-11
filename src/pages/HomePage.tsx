import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { AnimatedLetters } from '../components/AnimatedLetters'
import { CATEGORIES } from '../data/products'
import { useStore } from '../context/StoreContext'
import { extractExcerpt, formatBlogDate } from '../utils/helpers'

const smoothEase = [0.25, 0.1, 0.25, 1] as const

const fadeIn = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-15%' },
  transition: { duration: 1, ease: smoothEase },
}

export function HomePage() {
  const shouldReduceMotion = useReducedMotion()
  const sectionMotion = shouldReduceMotion ? {} : fadeIn
  const { blogArticles, categoryShowcase, heroVideoUrl } = useStore()
  const publishedArticles = blogArticles
    .filter((article) => article.status === 'published')
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))

  return (
    <>
      <section className="relative flex min-h-[80svh] items-center justify-center overflow-hidden bg-transparent px-5 pt-20 sm:px-6 md:min-h-screen md:min-h-[100svh] md:px-12">
        {heroVideoUrl ? (
          <>
            <video
              src={heroVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="absolute inset-0 hidden h-full w-full object-cover md:block"
              aria-hidden
            />
          </>
        ) : null}
        <div className="absolute inset-0 bg-black/55" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/45 to-black/70 md:hidden" aria-hidden />
        <div className="relative z-10 max-w-4xl text-center">
          <AnimatedLetters
            text="KLOUZER STORE"
            className="text-4xl font-bold tracking-[0.08em] text-[#FFD700] sm:text-6xl lg:text-8xl"
            letterClassName="text-[#FFD700]"
          />
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: smoothEase, delay: 0.5 }}
          >
            <p className="mt-4 text-sm font-light tracking-[0.12em] text-white/90 sm:mt-5 sm:text-xl sm:tracking-[0.15em]">
              ПРЕМИАЛЬНАЯ ИГРОВАЯ ПЕРИФЕРИЯ
            </p>
          </motion.div>
        </div>
      </section>

      <motion.section id="new-arrivals" className="bg-transparent px-6 py-20 md:px-12 md:py-32" {...sectionMotion}>
        <p className="mb-12 text-center text-xs uppercase tracking-[0.26em] text-[#FFD700] md:mb-16 md:tracking-[0.3em]">ФИЛОСОФИЯ</p>
        <div className="mx-auto max-w-4xl text-center">
          <AnimatedLetters
            text="МЫ ВЕРИМ В ПОСТОЯННОЕ РАЗВИТИЕ. КАЖДЫЙ ПРОДУКТ — ШАГ ВПЕРЁД К СОВЕРШЕНСТВУ"
            className="text-2xl font-light leading-relaxed text-white sm:text-3xl lg:text-5xl"
            letterClassName="text-white"
            triggerOnView
          />
        </div>
        <div className="mt-24 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {[
            {
              num: '01',
              title: 'ИННОВАЦИИ',
              text: 'Передовые технологии в каждом устройстве. Мы не следуем трендам — мы их создаём.',
            },
            {
              num: '02',
              title: 'КАЧЕСТВО',
              text: 'Премиальные материалы и безупречная сборка. Каждый продукт проходит строжайший контроль.',
            },
            {
              num: '03',
              title: 'ПОБЕДА',
              text: 'Мы создаём инструменты для победителей. Ваше преимущество начинается с оборудования.',
            },
          ].map((pillar) => (
            <article key={pillar.num} className="group rounded-2xl border border-transparent p-8">
              <p className="text-6xl font-bold text-neutral-800 transition-colors duration-500 group-hover:text-[#FFD700]">
                {pillar.num}
              </p>
              <h3 className="mt-4 text-lg uppercase tracking-[0.15em] text-[#FFD700]">{pillar.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-neutral-500">{pillar.text}</p>
            </article>
          ))}
        </div>
      </motion.section>

      <motion.section id="blog" className="bg-transparent px-6 py-20 md:px-12 md:py-32" {...sectionMotion}>
        <p className="mb-16 text-center text-xs uppercase tracking-[0.3em] text-[#FFD700]">
          БЛОГ
        </p>
        {publishedArticles.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedArticles.map((post) => (
              <Link
                href={`/blog/${post.id}`}
                key={post.id}
                className="group overflow-hidden rounded-2xl border border-[#0A0A0A] bg-[#050505] transition-colors duration-300 hover:border-[#171717]"
              >
                <div className="aspect-[16/7] bg-[#030303]">
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-neutral-700">
                      KLOUZER STORE JOURNAL
                    </div>
                  )}
                </div>
                <article className="p-6">
                  <h3 className="text-xl font-bold uppercase tracking-[0.08em] text-[#FFD700]">
                    {post.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-neutral-500">
                    {extractExcerpt(post.content, 150)}
                  </p>
                  <p className="mt-6 text-xs uppercase tracking-[0.18em] text-neutral-700">
                    {formatBlogDate(post.date)}
                  </p>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-600">
            Опубликованные статьи появятся здесь после публикации в админ-панели.
          </div>
        )}
      </motion.section>

      <motion.section className="bg-transparent px-6 py-20 md:px-12 md:py-32" {...sectionMotion}>
        <p className="mb-12 text-center text-xs uppercase tracking-[0.3em] text-[#FFD700]">
          ИСТОРИЯ БРЕНДА
        </p>
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-3xl font-bold uppercase tracking-[0.1em] text-[#FFD700] md:text-5xl">
            KLOUZER STORE — ЭТО КОМАНДА ИНЖЕНЕРОВ И КИБЕРСПОРТСМЕНОВ
          </h2>
          <p className="mx-auto mt-8 max-w-4xl text-base font-light leading-relaxed text-neutral-500 md:text-lg">
            Мы объединили опыт профессионального гейминга с передовыми технологиями
            производства. Каждый продукт KLOUZER STORE проходит тестирование на турнирах и
            проверку в реальных условиях соревнований, прежде чем попасть к вам.
          </p>
        </div>

        <div className="mx-auto mt-20 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
          {[
            { value: '2025', label: 'ОСНОВАНИЕ БРЕНДА' },
            { value: '10', label: 'ПРОФЕССИОНАЛЬНЫХ ТЕСТЕРОВ' },
            { value: '24/7', label: 'ПОДДЕРЖКА КЛИЕНТОВ' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-8 text-center"
            >
              <p className="text-5xl font-bold uppercase tracking-[0.12em] text-[#FFD700] md:text-6xl">
                {item.value}
              </p>
              <p className="mt-4 text-xs uppercase tracking-[0.2em] text-neutral-600">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section id="catalog" className="bg-transparent px-6 py-20 md:px-12 md:py-32" {...sectionMotion}>
        <p className="mb-16 text-center text-xs uppercase tracking-[0.3em] text-[#FFD700]">
          КАТАЛОГ
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/${category.slug}`}
              className="group relative flex min-h-[230px] cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6 transition-all duration-500 ease-out hover:scale-[1.02] hover:border-[#FFD700] hover:shadow-[0_0_60px_rgba(255,215,0,0.08)] sm:min-h-[280px] sm:p-8 md:aspect-[16/10] md:p-12"
              data-clickable="true"
            >
              {categoryShowcase.find((item) => item.category === category.slug)?.image ? (
                <img
                  src={categoryShowcase.find((item) => item.category === category.slug)?.image}
                  alt={category.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-45 transition-opacity duration-500 group-hover:opacity-65"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
              <h3 className="relative z-10 text-2xl font-bold uppercase tracking-[0.08em] text-white sm:text-3xl sm:tracking-[0.1em]">
                {category.title}
              </h3>
              <p className="relative z-10 mt-2 text-sm text-neutral-300">{category.blurb}</p>
            </Link>
          ))}
        </div>
      </motion.section>
    </>
  )
}
