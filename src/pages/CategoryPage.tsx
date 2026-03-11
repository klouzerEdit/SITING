import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useStore } from '../context/StoreContext'
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  formatPrice,
} from '../data/products'
import type { CategorySlug } from '../types'
import { ProductVisual } from '../components/ProductVisual'

const validCategories: CategorySlug[] = [
  'mice',
  'keyboards',
  'mousepads',
  'accessories',
]

export function CategoryPage({ category: categoryProp }: { category?: string }) {
  const router = useRouter()
  const category = (categoryProp || router.query?.category) as CategorySlug | undefined
  const shouldReduceMotion = useReducedMotion()
  const { addToCart, openQuickView, products } = useStore()

  useEffect(() => {
    if (category && !validCategories.includes(category)) {
      router.replace('/')
    }
  }, [category, router])

  if (!category || !validCategories.includes(category)) return null

  const items = products.filter((product) => product.category === category)

  return (
    <main className="bg-transparent px-5 pb-20 pt-24 sm:px-6 md:px-12 md:pb-32 md:pt-32">
      <div className="pb-10 md:pb-16">
        <p className="text-xs text-neutral-600">
          <Link href="/" className="transition-colors hover:text-[#FFD700]">
            Главная
          </Link>{' '}
          → {CATEGORY_LABELS[category]}
        </p>
        <h1 className="mt-4 text-3xl font-bold uppercase tracking-[0.08em] text-[#FFD700] md:text-5xl md:tracking-[0.1em]">
          {CATEGORY_LABELS[category]}
        </h1>
        <p className="mt-3 max-w-3xl text-base text-neutral-500 md:mt-4 md:text-lg">{CATEGORY_DESCRIPTIONS[category]}</p>
      </div>

      <motion.section
        className="grid grid-cols-1 gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-3 md:gap-6 md:pb-32"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 40 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={shouldReduceMotion ? undefined : { once: true, margin: '-20%' }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        {items.map((product) => (
          <article
            key={product.id}
            onClick={() => openQuickView(product)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                openQuickView(product)
              }
            }}
            role="button"
            tabIndex={0}
            data-clickable="true"
            className="group relative cursor-pointer overflow-hidden rounded-xl border border-[#1A1A1A] bg-[#050505] transition-all duration-500 ease-out hover:scale-[1.02] hover:border-[#FFD700]"
          >
            <div className="aspect-square bg-[#050505] p-[2px]">
              <ProductVisual
                category={product.category}
                name={product.name}
                image={product.image}
              />
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="line-clamp-2 min-h-[3rem] text-base font-medium text-white sm:text-lg">{product.name}</h3>
                <span
                  className={`rounded border px-2 py-1 text-[10px] uppercase tracking-wide ${
                    product.inStock
                      ? 'border-[#1A1A1A] text-neutral-500'
                      : 'border-[#3a1f1f] text-neutral-700'
                  }`}
                >
                  {product.inStock ? 'В наличии' : 'Нет в наличии'}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-neutral-500">
                {product.description}
              </p>
              <p className="mt-4 text-xl font-bold text-[#FFD700]">{formatPrice(product.price)}</p>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  if (product.inStock) {
                    addToCart(product)
                  }
                }}
                disabled={!product.inStock}
                className="mt-4 w-full rounded-lg bg-[#FFD700] py-3.5 text-sm uppercase tracking-wider text-black transition-all duration-300 hover:bg-[#FFD700]"
              >
                В КОРЗИНУ
              </button>
            </div>
          </article>
        ))}
      </motion.section>
    </main>
  )
}
