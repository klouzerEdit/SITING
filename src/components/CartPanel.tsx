import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../data/products'
import { formatContactMethod } from '../utils/helpers'
import { ProductVisual } from './ProductVisual'

type FormState = {
  name: string
  address: string
  contact: string
  comment: string
}

const emptyForm: FormState = {
  name: '',
  address: '',
  contact: '',
  comment: '',
}

export function CartPanel() {
  const shouldReduceMotion = useReducedMotion()
  const {
    ui,
    cart,
    closeCart,
    changeQuantity,
    removeFromCart,
    totalPrice,
    userData,
    saveUserData,
    clearCart,
    addOrder,
    pushToast,
  } = useStore()
  const [form, setForm] = useState<FormState>(() => ({
    ...emptyForm,
    contact: formatContactMethod(userData?.contactMethod || null),
  }))
  const [saveForNext, setSaveForNext] = useState(false)
  const [useProfileContact, setUseProfileContact] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [privacyConsent, setPrivacyConsent] = useState(false)

  const hasSavedData = useMemo(() => Boolean(userData), [userData])
  const profileContact = useMemo(
    () => formatContactMethod(userData?.contactMethod || null),
    [userData?.contactMethod],
  )

  const orderContact = useProfileContact && profileContact ? profileContact : form.contact

  const fillSavedData = () => {
    if (!userData) {
      return
    }
    setForm({
      name: userData.name || '',
      address: userData.address || '',
      contact: profileContact,
      comment: userData.comment || '',
    })
  }

  const doSuccessFlow = () => {
    if (saveForNext) {
      saveUserData({
        contactMethod: userData?.contactMethod || null,
        phone: userData?.phone || '',
        name: form.name,
        deliveryPhone: '',
        address: form.address,
        comment: form.comment,
      })
    }
    addOrder({
      customerName: form.name,
      phone: orderContact,
      contact: orderContact,
      address: form.address,
      comment: form.comment,
      total: totalPrice,
      items: cart,
    })
    clearCart()
    setForm(emptyForm)
    pushToast('Спасибо за заказ, с вами свяжутся в течение получаса')
  }

  const submitOrder = async () => {
    if (!form.name.trim() || !form.address.trim() || !orderContact.trim()) {
      pushToast('Заполните обязательные поля')
      return
    }
    if (!privacyConsent) {
      pushToast('Необходимо согласие на обработку персональных данных')
      return
    }
    if (honeypot.trim() !== '') return // бот заполнил honeypot — тихо не отправляем
    if (submitting) return

    setSubmitting(true)

    const orderPayload = {
      customerName: form.name.trim(),
      contact: orderContact.trim(),
      address: form.address.trim(),
      comment: form.comment.trim(),
      total: totalPrice,
      items: cart,
    }

    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order: orderPayload,
          hp: honeypot,
          consent: privacyConsent,
        }),
      })
      if (res.ok) {
        doSuccessFlow()
        setSubmitting(false)
        return
      }
      const data = await res.json().catch(() => ({}))
      if (res.status === 429) {
        pushToast(data.message || 'Слишком много заказов. Попробуйте через час.')
        setSubmitting(false)
        return
      }
      if (res.status === 400 || res.status === 403 || res.status === 413) {
        pushToast(data.message || 'Ошибка отправки. Попробуйте ещё раз.')
        setSubmitting(false)
        return
      }
      pushToast('Не удалось отправить заказ. Попробуйте ещё раз чуть позже.')
    } catch {
      pushToast('Не удалось отправить заказ. Проверьте интернет и попробуйте ещё раз.')
    }
    setSubmitting(false)
  }

  return (
    <AnimatePresence>
      {ui.cartOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Закрыть корзину"
            onClick={closeCart}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
            initial={shouldReduceMotion ? undefined : { opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-[100dvh] w-full max-w-md flex-col border-l border-[#0A0A0A] bg-[#030303]"
            initial={shouldReduceMotion ? undefined : { x: '100%' }}
            animate={shouldReduceMotion ? undefined : { x: 0 }}
            exit={shouldReduceMotion ? undefined : { x: '100%' }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <div className="flex items-center justify-between border-b border-[#0A0A0A] p-4 sm:p-6">
              <h2 className="text-lg font-medium uppercase tracking-[0.15em] text-white">
                КОРЗИНА
              </h2>
              <button
                type="button"
                onClick={closeCart}
                className="text-neutral-500 transition-colors hover:text-[#FFD700]"
                aria-label="Закрыть корзину"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[36dvh] flex-1 overflow-y-auto p-4 sm:max-h-[40dvh] sm:p-6">
              {cart.length ? (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex gap-4 border-b border-[#0A0A0A] py-4"
                  >
                    <div className="h-20 w-20 rounded-lg bg-[#050505] p-2">
                      <ProductVisual
                        category={item.product.category}
                        name={item.product.name}
                        image={item.product.image}
                        compact
                      />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <p className="text-sm font-medium text-white">{item.product.name}</p>
                      <p className="mt-1 text-sm text-neutral-500">
                        <span className="text-[#FFD700]">{formatPrice(item.product.price)}</span>
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => changeQuantity(item.product.id, -1)}
                            className="h-7 w-7 rounded border border-[#1A1A1A] text-neutral-500 transition-colors hover:border-[#FFD700] hover:text-[#FFD700]"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-sm text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeQuantity(item.product.id, 1)}
                            className="h-7 w-7 rounded border border-[#1A1A1A] text-neutral-500 transition-colors hover:border-[#FFD700] hover:text-[#FFD700]"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-xs uppercase tracking-wide text-neutral-600 transition-colors hover:text-[#FFD700]"
                        >
                          УДАЛИТЬ
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-16 text-center text-neutral-600">Корзина пуста</p>
              )}
            </div>

            <div className="overflow-y-auto border-t border-[#0A0A0A] bg-[#030303] p-4 pb-6 sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-sm uppercase tracking-wide text-neutral-500">ИТОГО</span>
                <span className="text-2xl font-bold text-[#FFD700]">{formatPrice(totalPrice)}</span>
              </div>

              <div className="mt-4">
                {hasSavedData ? (
                  <button
                    type="button"
                    onClick={fillSavedData}
                    className="py-2 text-xs text-neutral-600 transition-colors hover:text-[#FFD700]"
                  >
                    ИСПОЛЬЗОВАТЬ СОХРАНЁННЫЕ ДАННЫЕ
                  </button>
                ) : null}

                {profileContact ? (
                  <div className="mb-3 rounded-lg border border-[#0A0A0A] bg-[#050505] p-3">
                    <p className="text-xs uppercase tracking-wide text-neutral-600">
                      Контакт из профиля
                    </p>
                    <p className="mt-1 text-sm text-white">{profileContact}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setUseProfileContact((previous) => {
                          const next = !previous
                          setForm((formPrevious) => ({
                            ...formPrevious,
                            contact: next ? profileContact : '',
                          }))
                          return next
                        })
                      }}
                      className="mt-2 text-xs uppercase tracking-wide text-neutral-500 transition-colors hover:text-[#FFD700]"
                    >
                      {useProfileContact
                        ? 'Использовать другой контакт для заказа'
                        : 'Использовать контакт из профиля'}
                    </button>
                  </div>
                ) : null}

                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, name: event.target.value }))
                  }
                  placeholder="Имя"
                  className="mb-3 w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-base text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#FFD700] md:text-sm"
                />
                <input
                  value={form.address}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, address: event.target.value }))
                  }
                  placeholder="Адрес доставки"
                  className="mb-3 w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-base text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#FFD700] md:text-sm"
                />
                <input
                  value={form.contact}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, contact: event.target.value }))
                  }
                  disabled={Boolean(profileContact && useProfileContact)}
                  placeholder="Контакт"
                  className="mb-3 w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-base text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#FFD700] disabled:opacity-60 md:text-sm"
                />
                <textarea
                  rows={2}
                  value={form.comment}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, comment: event.target.value }))
                  }
                  placeholder="Комментарий"
                  className="w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-base text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#FFD700] md:text-sm"
                />

                {/* Honeypot: скрыто от пользователей, боты заполняют */}
                <div
                  className="absolute -left-[9999px] opacity-0 pointer-events-none"
                  aria-hidden="true"
                >
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    name="website"
                  />
                </div>

                <label className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
                  <input
                    type="checkbox"
                    checked={privacyConsent}
                    onChange={(event) => setPrivacyConsent(event.target.checked)}
                    className="h-4 w-4 appearance-none rounded-[2px] border border-neutral-700 bg-transparent checked:border-[#FFD700] checked:bg-[#FFD700]"
                  />
                  <span>
                    Я согласен на{' '}
                    <Link href="/privacy" className="underline hover:text-[#FFD700]" onClick={closeCart}>
                      обработку персональных данных и политику конфиденциальности
                    </Link>
                  </span>
                </label>

                <label className="mt-2 flex items-center gap-2 text-xs text-neutral-500">
                  <input
                    type="checkbox"
                    checked={saveForNext}
                    onChange={(event) => setSaveForNext(event.target.checked)}
                    className="h-4 w-4 appearance-none rounded-[2px] border border-neutral-700 bg-transparent checked:border-[#FFD700] checked:bg-[#FFD700]"
                  />
                  Сохранить данные для следующего заказа
                </label>

                <button
                  type="button"
                  onClick={submitOrder}
                  disabled={submitting || !privacyConsent}
                  className="mt-4 w-full rounded-lg bg-[#FFD700] py-4 text-sm font-medium uppercase tracking-wider text-black transition-colors duration-300 hover:bg-[#FFD700] disabled:opacity-60 disabled:pointer-events-none"
                >
                  {submitting ? 'ОТПРАВКА…' : 'ОФОРМИТЬ ЗАКАЗ'}
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
