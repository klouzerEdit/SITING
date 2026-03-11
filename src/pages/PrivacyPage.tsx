import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'

const smoothEase = [0.25, 0.1, 0.25, 1] as const

export function PrivacyPage() {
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
          Политика конфиденциальности
        </h1>
        <p className="mt-4 text-neutral-400">
          KLOUZER STORE собирает и обрабатывает персональные данные только в объёме, необходимом для оформления заказов и связи с вами.
        </p>

        <section className="mt-16 scroll-mt-28">
          <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-white">
            Какие данные мы собираем
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-400">
            При оформлении заказа мы запрашиваем: имя, контактный телефон или мессенджер, адрес доставки и при необходимости комментарий к заказу. Эти данные используются исключительно для обработки заказа и связи с вами по поводу доставки и оплаты.
          </p>
        </section>

        <section className="mt-16 scroll-mt-28">
          <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-white">
            Согласие на обработку данных
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-400">
            Отправляя заказ, вы даёте согласие на обработку указанных персональных данных в целях исполнения заказа. Мы не передаём ваши данные третьим лицам, за исключением случаев, необходимых для доставки (передача данных службе доставки).
          </p>
        </section>

        <section className="mt-16 scroll-mt-28">
          <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-white">
            Хранение и безопасность
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-400">
            Данные заказов обрабатываются и хранятся в соответствии с применимым законодательством. Мы принимаем меры для защиты персональных данных от несанкционированного доступа.
          </p>
        </section>

        <section className="mt-16 scroll-mt-28">
          <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-white">
            Контакты
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-400">
            По вопросам обработки персональных данных и политики конфиденциальности вы можете связаться с нами через контакты, указанные на сайте.
          </p>
        </section>

        <p className="mt-12 text-sm text-neutral-500">
          Последнее обновление: март 2025. При использовании сайта и оформлении заказов вы соглашаетесь с данной политикой.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block text-sm uppercase tracking-wider text-[#FFD700] hover:underline"
        >
          ← На главную
        </Link>
      </motion.div>
    </main>
  )
}
