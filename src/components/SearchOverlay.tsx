import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../data/products'
import { ProductVisual } from './ProductVisual'

export function SearchOverlay() {
  const { ui, closeSearch, openSearch, products } = useStore()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const shouldReduceMotion = useReducedMotion()
  const router = useRouter()

  const results = useMemo(() => {
    if (!query.trim()) return []
    const term = query.trim().toLowerCase()
    return products.filter((product) =>
      `${product.name} ${product.description}`.toLowerCase().includes(term),
    ).slice(0, 10)
  }, [products, query])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setQuery('')
        openSearch()
      }
      if (event.key === 'Escape') {
        closeSearch()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeSearch, openSearch, ui.searchOpen])

  useEffect(() => {
    if (ui.searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [ui.searchOpen])

  return (
    <AnimatePresence>
      {ui.searchOpen ? (
        <motion.div
          className="fixed inset-0 z-[80] bg-black/95 backdrop-blur-xl"
          initial={shouldReduceMotion ? undefined : { opacity: 0 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button
            type="button"
            onClick={closeSearch}
            className="absolute right-8 top-8 text-neutral-500 transition-colors hover:text-[#FFD700]"
            aria-label="Закрыть поиск"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 pt-32 md:px-8">
            <div className="flex items-center gap-4 border-b border-neutral-800 pb-5">
              <Search className="h-8 w-8 text-neutral-700 md:h-10 md:w-10" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Поиск..."
                className="w-full bg-transparent text-3xl font-light text-white caret-white outline-none placeholder:text-neutral-700 md:text-5xl"
              />
            </div>

            <div className="mt-8 space-y-1">
              {query.trim() === '' ? null : results.length ? (
                results.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      router.push(`/${product.category}`)
                      closeSearch()
                    }}
                    className="flex w-full cursor-pointer items-center gap-4 border-b border-[#0A0A0A] py-4 text-left transition-colors hover:bg-[#050505]"
                  >
                    <div className="h-16 w-16 rounded-lg bg-[#050505]">
                      <ProductVisual
                        category={product.category}
                        name={product.name}
                        image={product.image}
                        compact
                      />
                    </div>
                    <div>
                      <p className="text-sm uppercase tracking-[0.08em] text-white">
                        {product.name}
                      </p>
                      <p className="mt-1 text-sm text-[#FFD700]">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="py-4 text-neutral-600">Ничего не найдено</p>
              )}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
