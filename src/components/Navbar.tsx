import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, Menu, Search, ShoppingBag, UserCircle2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { CATEGORIES, CATEGORY_DESCRIPTIONS } from '../data/products'
import { useStore } from '../context/StoreContext'
import type { CategorySlug } from '../types'

type MegaMenuId = 'shop' | 'useful' | null

const usefulItems = [
  {
    to: '/curation',
    icon: '🔥',
    title: 'Подборки',
    description: 'Готовые сеты и рекомендации под стиль игры',
  },
  {
    to: '/reviews',
    icon: '📖',
    title: 'Обзоры',
    description: 'Детальные разборы продуктов и сравнения',
  },
  {
    to: '/new-arrivals',
    icon: '🆕',
    title: 'Новые поступления',
    description: 'Свежие модели и ограниченные серии',
  },
]

function getCategoryIcon(slug: CategorySlug): string {
  switch (slug) {
    case 'mice':
      return '🖱'
    case 'keyboards':
      return '⌨️'
    case 'mousepads':
      return '🖱'
    case 'accessories':
      return '📦'
    default:
      return '📦'
  }
}

export function Navbar() {
  const { openCart, openProfile, openSearch, totalItems } = useStore()
  const shouldReduceMotion = useReducedMotion()
  const [openMenu, setOpenMenu] = useState<MegaMenuId>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSectionOpen, setMobileSectionOpen] = useState<'catalog' | 'useful' | 'service' | null>(null)
  const shopRef = useRef<HTMLDivElement>(null)
  const usefulRef = useRef<HTMLDivElement>(null)

  const handleEnter = (id: MegaMenuId) => {
    setOpenMenu(id)
  }

  const handleLeave = (e: React.MouseEvent, menuId: MegaMenuId) => {
    const ref = menuId === 'shop' ? shopRef : usefulRef
    const wrapper = ref.current
    if (!wrapper) return
    const related = e.relatedTarget as Node | null
    if (related && wrapper.contains(related)) return
    setOpenMenu(null)
  }

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileMenuOpen])

  return (
    <motion.header
      className="fixed left-0 top-0 z-50 w-full border-b border-white/10 bg-[#0B0B0D]/95 backdrop-blur-md"
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: -20 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.1 }}
    >
      <div className="mx-auto hidden h-20 max-w-[1600px] items-center justify-between px-8 lg:flex">
        <Link href="/" className="text-sm font-semibold uppercase tracking-[0.28em] text-[#FFD700]">
          KLOUZER STORE
        </Link>

        <nav className="flex items-center gap-1">
          {/* МАГАЗИН */}
          <div
            ref={shopRef}
            className="relative py-3"
            onMouseEnter={() => handleEnter('shop')}
            onMouseLeave={(e) => handleLeave(e, 'shop')}
          >
            <button
              type="button"
              className="flex items-center gap-1 px-4 py-0 text-xs uppercase tracking-[0.12em] text-white/90 transition-colors hover:text-[#FFD700]"
              aria-expanded={openMenu === 'shop'}
              aria-haspopup="true"
            >
              МАГАЗИН
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'shop' ? 'rotate-180' : ''}`} />
            </button>
            {openMenu === 'shop' && (
              <>
                <div
                  className="absolute left-1/2 top-full z-40 -translate-x-1/2"
                  style={{ width: 480, height: 14, marginTop: -2 }}
                  aria-hidden
                />
                <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute left-1/2 top-full z-50 -translate-x-1/2"
                style={{ marginTop: '-2px', paddingTop: '4px' }}
                onMouseLeave={(e) => handleLeave(e, 'shop')}
              >
                <div className="w-[min(92vw,480px)] rounded-xl border border-white/10 bg-[#0B0B0D] p-4 shadow-2xl pointer-events-auto">
                  <div className="grid grid-cols-2 gap-3">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/${cat.slug}`}
                        className="group flex flex-col rounded-lg border border-white/5 p-4 transition-colors hover:border-[#FFD700]/30 hover:bg-white/[0.03]"
                      >
                        <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[#FFD700]">
                          {getCategoryIcon(cat.slug)} {cat.title}
                        </span>
                        <span className="mt-1 text-xs text-neutral-500">
                          {CATEGORY_DESCRIPTIONS[cat.slug]}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
              </>
            )}
          </div>

          {/* ПОЛЕЗНОЕ */}
          <div
            ref={usefulRef}
            className="relative py-3"
            onMouseEnter={() => handleEnter('useful')}
            onMouseLeave={(e) => handleLeave(e, 'useful')}
          >
            <button
              type="button"
              className="flex items-center gap-1 px-4 py-0 text-xs uppercase tracking-[0.12em] text-white/90 transition-colors hover:text-[#FFD700]"
              aria-expanded={openMenu === 'useful'}
              aria-haspopup="true"
            >
              ПОЛЕЗНОЕ
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'useful' ? 'rotate-180' : ''}`} />
            </button>
            {openMenu === 'useful' && (
              <>
                <div
                  className="absolute left-1/2 top-full z-40 -translate-x-1/2"
                  style={{ width: 480, height: 14, marginTop: -2 }}
                  aria-hidden
                />
                <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute left-1/2 top-full z-50 -translate-x-1/2"
                style={{ marginTop: '-2px', paddingTop: '4px' }}
                onMouseLeave={(e) => handleLeave(e, 'useful')}
              >
                <div className="w-[min(92vw,480px)] rounded-xl border border-white/10 bg-[#0B0B0D] p-4 shadow-2xl pointer-events-auto">
                  <div className="grid grid-cols-2 gap-3">
                    {usefulItems.slice(0, 2).map((item) => (
                      <Link
                        key={item.to}
                        href={item.to}
                        className="group flex flex-col rounded-lg border border-white/5 p-4 transition-colors hover:border-[#FFD700]/30 hover:bg-white/[0.03]"
                      >
                        <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[#FFD700]">
                          {item.icon} {item.title}
                        </span>
                        <span className="mt-1 text-xs text-neutral-500">{item.description}</span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={usefulItems[2].to}
                    className="mt-3 flex flex-col rounded-lg border border-white/5 p-4 transition-colors hover:border-[#FFD700]/30 hover:bg-white/[0.03]"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[#FFD700]">
                      {usefulItems[2].icon} {usefulItems[2].title}
                    </span>
                    <span className="mt-1 text-xs text-neutral-500">{usefulItems[2].description}</span>
                  </Link>
                </div>
              </motion.div>
              </>
            )}
          </div>

          <Link
            href="/warranty"
            className="px-4 py-3 text-xs uppercase tracking-[0.12em] text-white/90 transition-colors hover:text-[#FFD700]"
          >
            СЕРВИС
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={openSearch}
            className="group relative inline-flex items-center gap-2 text-white transition-colors duration-150 hover:text-[#FFD700]"
            aria-label="Открыть поиск"
          >
            <Search className="h-5 w-5" />
            <span className="hidden text-[10px] text-white/65 2xl:inline">⌘K</span>
          </button>
          <button
            type="button"
            onClick={openProfile}
            className="text-white transition-colors duration-150 hover:text-[#FFD700]"
            aria-label="Открыть профиль"
          >
            <UserCircle2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={openCart}
            className="relative text-white transition-colors duration-150 hover:text-[#FFD700]"
            aria-label="Открыть корзину"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFD700] text-[10px] font-medium text-black">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile */}
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between bg-[#0B0B0D]/95 px-4 backdrop-blur-xl sm:h-20 sm:px-6 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="rounded-lg p-2 text-white transition-colors hover:text-[#FFD700]"
          aria-label="Меню"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link
          href="/"
          className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFD700] sm:text-sm sm:tracking-[0.18em]"
          data-clickable="true"
          onClick={() => setMobileMenuOpen(false)}
        >
          KLOUZER STORE
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={openSearch} className="rounded-lg p-2 text-white transition-colors hover:text-[#FFD700]" aria-label="Поиск">
            <Search className="h-5 w-5" />
          </button>
          <button type="button" onClick={openProfile} className="rounded-lg p-2 text-white transition-colors hover:text-[#FFD700]" aria-label="Профиль">
            <UserCircle2 className="h-5 w-5" />
          </button>
          <button type="button" onClick={openCart} className="relative rounded-lg p-2 text-white transition-colors hover:text-[#FFD700]" aria-label="Корзина">
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFD700] text-[10px] font-medium text-black">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            className="border-t border-white/10 bg-[#0B0B0D]/98 px-4 pb-5 pt-3 lg:hidden"
          >
            {[
              { id: 'catalog', title: 'Каталог' },
              { id: 'useful', title: 'Полезное' },
              { id: 'service', title: 'Сервис' },
            ].map((section) => (
              <div key={section.id} className="border-b border-white/10 py-2 last:border-b-0">
                <button
                  type="button"
                  className="flex w-full items-center justify-between py-2 text-left text-xs uppercase tracking-[0.18em] text-white"
                  onClick={() =>
                    setMobileSectionOpen((prev) =>
                      prev === section.id ? null : (section.id as 'catalog' | 'useful' | 'service'),
                    )
                  }
                >
                  {section.title}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${mobileSectionOpen === section.id ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileSectionOpen === section.id ? (
                  <div className="flex flex-col gap-2 pb-2 pt-1">
                    {section.id === 'catalog' &&
                      CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/${cat.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-neutral-300 transition-colors hover:border-[#FFD700]/40 hover:text-[#FFD700]"
                        >
                          {cat.title}
                        </Link>
                      ))}
                    {section.id === 'useful' &&
                      usefulItems.map((item) => (
                        <Link
                          key={item.to}
                          href={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-neutral-300 transition-colors hover:border-[#FFD700]/40 hover:text-[#FFD700]"
                        >
                          {item.title}
                        </Link>
                      ))}
                    {section.id === 'service' && (
                      <>
                        <Link
                          href="/warranty"
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-neutral-300 transition-colors hover:border-[#FFD700]/40 hover:text-[#FFD700]"
                        >
                          Гарантия и возврат
                        </Link>
                        <Link
                          href="/privacy"
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-neutral-300 transition-colors hover:border-[#FFD700]/40 hover:text-[#FFD700]"
                        >
                          Политика конфиденциальности
                        </Link>
                      </>
                    )}
                  </div>
                ) : null}
              </div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  )
}
