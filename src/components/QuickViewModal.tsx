import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../data/products'
import { ProductVisual } from './ProductVisual'
import type { Product } from '../types'

export function QuickViewModal() {
  const { ui, closeQuickView, addToCart } = useStore()
  const shouldReduceMotion = useReducedMotion()
  const product = ui.quickViewProduct

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeQuickView()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeQuickView])

  return (
    <AnimatePresence>
      {product ? (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 px-4 backdrop-blur-md"
          initial={shouldReduceMotion ? undefined : { opacity: 0 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          onClick={closeQuickView}
        >
          <motion.div
            className="relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#0A0A0A] bg-[#030303]"
            initial={shouldReduceMotion ? undefined : { scale: 0.95, opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { scale: 1, opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeQuickView}
              className="absolute right-4 top-4 text-neutral-500 transition-colors hover:text-[#FFD700]"
              aria-label="Закрыть быстрый просмотр"
            >
              <X className="h-5 w-5" />
            </button>

            <QuickViewContent
              key={product.id}
              product={product}
              onAddToCart={(quantity) => {
                addToCart(product, quantity)
                closeQuickView()
              }}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

function QuickViewContent({
  product,
  onAddToCart,
}: {
  product: Product
  onAddToCart: (quantity: number) => void
}) {
  const [quantity, setQuantity] = useState(1)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2">
      <div className="aspect-square bg-[#050505] p-5 sm:p-8">
        <ProductVisual
          category={product.category}
          name={product.name}
          image={product.image}
        />
      </div>
      <div className="p-5 sm:p-8">
        <h3 className="text-xl font-bold uppercase tracking-[0.08em] text-[#FFD700] sm:text-2xl">
          {product.name}
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-neutral-500">
          {product.description}
        </p>
        <ul className="mt-6 space-y-2 text-sm leading-relaxed text-neutral-600">
          {product.specs.map((item) => (
            <li key={item}>— {item}</li>
          ))}
        </ul>
        <p className="mt-8 text-3xl font-bold text-[#FFD700]">{formatPrice(product.price)}</p>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="h-10 w-10 rounded border border-[#1A1A1A] text-neutral-500 transition-colors hover:border-[#FFD700] hover:text-[#FFD700]"
          >
            −
          </button>
          <span className="w-10 text-center text-sm text-white">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="h-10 w-10 rounded border border-[#1A1A1A] text-neutral-500 transition-colors hover:border-[#FFD700] hover:text-[#FFD700]"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (product.inStock) onAddToCart(quantity)
          }}
          disabled={!product.inStock}
          className="mt-4 w-full rounded-lg bg-[#FFD700] py-3 text-sm uppercase tracking-wider text-black transition-all duration-300 hover:bg-[#FFD700] disabled:cursor-not-allowed disabled:bg-[#4a3c12] disabled:text-neutral-300"
        >
          {product.inStock ? 'В КОРЗИНУ' : 'НЕТ В НАЛИЧИИ'}
        </button>
      </div>
    </div>
  )
}
