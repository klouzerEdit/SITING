import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useStore } from '../context/StoreContext'
import { CATEGORIES, formatPrice } from '../data/products'
import type { Product } from '../types'

function productOrderValue(product: Product): number {
  const [, rawSuffix = '0'] = product.id.split('-').slice(-2)
  const parsed = Number.parseInt(rawSuffix, 36)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function NewArrivalsPage() {
  const shouldReduceMotion = useReducedMotion()
  const { products } = useStore()
  const latestProducts = CATEGORIES.map((category) =>
    products
      .filter((product) => product.category === category.slug)
      .sort((a, b) => productOrderValue(b) - productOrderValue(a))[0],
  ).filter((product): product is Product => Boolean(product))

  return (
    <main className="bg-transparent px-5 pb-16 pt-24 sm:px-6 md:px-12 md:pb-24 md:pt-32">
      <motion.section
        className="mx-auto max-w-6xl"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-[#FFD700]">Новые поступления</p>
        <h1 className="mt-4 text-3xl font-bold uppercase tracking-[0.08em] text-[#FFD700] md:text-5xl md:tracking-[0.1em]">
          Свежие позиции каталога
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {latestProducts.map((product) => (
            <Link
              key={product.id}
              href={`/${product.category}`}
              className="rounded-2xl border border-[#1A1A1A] bg-[#050505] p-7 transition-colors hover:border-[#FFD700]"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-lg font-semibold uppercase tracking-[0.06em] text-white">
                  {product.name}
                </p>
                <span className="rounded border border-[#1A1A1A] px-2 py-1 text-[10px] uppercase text-neutral-500">
                  {product.inStock ? 'В наличии' : 'Нет в наличии'}
                </span>
              </div>
              <p className="mt-2 text-sm text-neutral-500">{product.description}</p>
              <p className="mt-4 text-base font-semibold text-[#FFD700]">{formatPrice(product.price)}</p>
            </Link>
          ))}
        </div>
      </motion.section>
    </main>
  )
}
