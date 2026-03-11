import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'

const smoothEase = [0.25, 0.1, 0.25, 1] as const

export function WarrantyPage() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <main className="min-h-screen px-6 pt-32 pb-20 md:px-12">
      <motion.div
        className="mx-auto max-w-3xl"
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: smoothEase }}
      >
        <h1 className="text-3xl font-bold uppercase tracking-[0.12em] text-[#FFD700] md:text-4xl">
          Гарантия и возврат
        </h1>
        <p className="mt-4 text-neutral-400">
          KLOUZER STORE заботится о качестве и вашем комфорте при покупке.
        </p>

        <section id="guarantee" className="mt-16 scroll-mt-28">
          <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-white">
            ✅ Условия гарантии
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-400">
            На всю продукцию KLOUZER STORE распространяется официальная гарантия производителя.
            Срок гарантии указан в документации к товару. Гарантия не покрывает механические
            повреждения и повреждения, возникшие при нарушении правил эксплуатации.
          </p>
        </section>

        <section id="return" className="mt-16 scroll-mt-28">
          <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-white">
            📦 Возврат товара
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-400">
            Вы можете вернуть товар надлежащего качества в течение 14 дней с момента получения,
            если сохранён товарный вид и упаковка. Для оформления возврата свяжитесь с нами
            по контактам ниже. Товар с дефектом принимается на возврат или обмен в течение
            гарантийного срока.
          </p>
        </section>

        <section id="contact" className="mt-16 scroll-mt-28">
          <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-white">
            📞 Связаться с нами
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-400">
            По вопросам гарантии, возврата и заказов:
          </p>
          <ul className="mt-4 space-y-2 text-neutral-300">
            <li>Telegram: @klouzeredit</li>
            <li>Email: klouzerlovely@gmail.com</li>
          </ul>
        </section>

        <p className="mt-16">
          <Link href="/" className="text-sm uppercase tracking-[0.12em] text-[#FFD700] hover:underline">
            ← На главную
          </Link>
        </p>
      </motion.div>
    </main>
  )
}
