import { Send } from 'lucide-react'
import Link from 'next/link'
import { CATEGORIES } from '../data/products'

export function SiteFooter() {
  return (
    <footer className="border-t border-[#0A0A0A] bg-transparent px-6 py-14 md:px-12 md:py-16">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 md:flex-row">
        <div>
          <p className="text-base font-bold tracking-[0.18em] text-[#FFD700] md:text-lg">KLOUZER STORE</p>
          <p className="mt-2 text-sm text-neutral-600">Премиальная игровая периферия</p>
          <div className="mt-7 space-y-3">
            <p className="text-xs uppercase tracking-[0.15em] text-neutral-500">ДОСТАВКА И ОПЛАТА</p>
            <p className="max-w-md text-xs leading-relaxed text-neutral-600">
              Доставка СДЭК, европочта 2-7 дней. Оплата картой, при получении.
            </p>
            <p className="pt-2 text-xs uppercase tracking-[0.15em] text-neutral-500">ПОДДЕРЖКА</p>
            <p className="break-words text-xs leading-relaxed text-neutral-600">
              Telegram: @klouzeredit | Email: klouzerlovely@gmail.com
            </p>
          </div>
        </div>
        <div className="w-full md:w-auto">
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 md:flex md:flex-wrap md:gap-8">
            {CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/${category.slug}`}
                className="text-xs uppercase tracking-wide text-neutral-600 transition-colors hover:text-[#FFD700]"
              >
                {category.title}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-4 text-neutral-700">
            <a
              href="https://t.me/klouzeredit"
              target="_blank"
              rel="noreferrer"
              className="rounded-md p-1 transition-colors hover:text-[#FFD700]"
              aria-label="Telegram"
            >
              <Send className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
      <p className="mt-12 text-center text-xs text-neutral-800 md:mt-16">
        © 2026 KLOUZER STORE. Все права защищены.
      </p>
    </footer>
  )
}
