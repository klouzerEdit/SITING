import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../context/StoreContext'
import type { ContactMethodType } from '../types'

type SectionKey = 'contacts' | 'about' | 'collab' | 'support' | 'delivery'
type ContactState = {
  type: ContactMethodType
  value: string
  socialPlatform: string
  phone: string
}

export function ProfilePanel() {
  const shouldReduceMotion = useReducedMotion()
  const { ui, closeProfile, userData, saveUserData, pushToast } = useStore()
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    contacts: true,
    about: false,
    collab: false,
    support: false,
    delivery: false,
  })
  const [contacts, setContacts] = useState<ContactState>(() => ({
    type: userData?.contactMethod?.type || 'telegram',
    value: userData?.contactMethod?.value || '',
    socialPlatform: userData?.contactMethod?.socialPlatform || 'VK',
    phone: userData?.phone || '',
  }))

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeProfile()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeProfile])

  const toggle = (key: SectionKey) => {
    setOpenSections((previous) => ({ ...previous, [key]: !previous[key] }))
  }

  const save = () => {
    saveUserData({
      contactMethod: {
        type: contacts.type,
        value: contacts.value,
        socialPlatform: contacts.type === 'social' ? contacts.socialPlatform : undefined,
      },
      phone: contacts.phone,
      name: userData?.name || '',
      deliveryPhone: userData?.deliveryPhone || contacts.phone,
      address: userData?.address || '',
      comment: userData?.comment || '',
    })
    pushToast('Данные сохранены')
  }

  return (
    <AnimatePresence>
      {ui.profileOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Закрыть профиль"
            onClick={closeProfile}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
            initial={shouldReduceMotion ? undefined : { opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#0A0A0A] bg-[#030303]"
            initial={shouldReduceMotion ? undefined : { x: '100%' }}
            animate={shouldReduceMotion ? undefined : { x: 0 }}
            exit={shouldReduceMotion ? undefined : { x: '100%' }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <div className="flex items-center justify-between border-b border-[#0A0A0A] p-6">
              <h2 className="text-lg font-medium uppercase tracking-[0.15em] text-white">
                ПРОФИЛЬ
              </h2>
              <button
                type="button"
                onClick={closeProfile}
                className="text-neutral-500 transition-colors hover:text-[#FFD700]"
                aria-label="Закрыть профиль"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <AccordionHeader
                title="КОНТАКТНЫЕ ДАННЫЕ"
                open={openSections.contacts}
                onToggle={() => toggle('contacts')}
              />
              <AnimatePresence initial={false}>
                {openSections.contacts ? (
                  <motion.div
                    initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                    animate={shouldReduceMotion ? undefined : { height: 'auto', opacity: 1 }}
                    exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="overflow-hidden py-4"
                  >
                    <div className="mb-3 grid grid-cols-3 gap-2 rounded-lg border border-[#0A0A0A] bg-[#050505] p-1">
                      {[
                        { id: 'telegram', label: 'Telegram' },
                        { id: 'social', label: 'Social Network' },
                        { id: 'email', label: 'Email' },
                      ].map((method) => (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() =>
                            setContacts((previous) => ({
                              ...previous,
                              type: method.id as ContactMethodType,
                              value: '',
                            }))
                          }
                          className={`rounded-md px-2 py-2 text-[11px] uppercase tracking-wide transition-all ${
                            contacts.type === method.id
                              ? 'bg-[#FFD700] text-black'
                              : 'text-neutral-500 hover:text-[#FFD700]'
                          }`}
                        >
                          {method.label}
                        </button>
                      ))}
                    </div>

                    <AnimatePresence mode="wait">
                      {contacts.type === 'telegram' ? (
                        <motion.input
                          key="telegram"
                          initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
                          animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                          transition={{ duration: 0.25 }}
                          value={contacts.value}
                          onChange={(event) =>
                            setContacts((previous) => ({
                              ...previous,
                              value: event.target.value,
                            }))
                          }
                          placeholder="@username или ссылка"
                          className="mb-3 w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#1A1A1A]"
                        />
                      ) : null}
                      {contacts.type === 'social' ? (
                        <motion.div
                          key="social"
                          initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
                          animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                          transition={{ duration: 0.25 }}
                          className="mb-3 space-y-3"
                        >
                          <select
                            value={contacts.socialPlatform}
                            onChange={(event) =>
                              setContacts((previous) => ({
                                ...previous,
                                socialPlatform: event.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
                          >
                            <option>VK</option>
                            <option>Instagram</option>
                            <option>Twitter</option>
                            <option>Facebook</option>
                            <option>Другое</option>
                          </select>
                          <input
                            value={contacts.value}
                            onChange={(event) =>
                              setContacts((previous) => ({
                                ...previous,
                                value: event.target.value,
                              }))
                            }
                            placeholder="Ссылка на профиль"
                            className="w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#1A1A1A]"
                          />
                        </motion.div>
                      ) : null}
                      {contacts.type === 'email' ? (
                        <motion.input
                          key="email"
                          initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
                          animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                          transition={{ duration: 0.25 }}
                          value={contacts.value}
                          onChange={(event) =>
                            setContacts((previous) => ({
                              ...previous,
                              value: event.target.value,
                            }))
                          }
                          placeholder="email@example.com"
                          className="mb-3 w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#1A1A1A]"
                        />
                      ) : null}
                    </AnimatePresence>

                    <input
                      value={contacts.phone}
                      onChange={(event) =>
                        setContacts((previous) => ({
                          ...previous,
                          phone: event.target.value,
                        }))
                      }
                      placeholder="+7 (999) 123-45-67"
                      className="mb-3 w-full rounded-lg border border-[#0A0A0A] bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-700 outline-none transition-colors focus:border-[#1A1A1A]"
                    />
                    <button
                      type="button"
                      onClick={save}
                      className="w-full rounded-lg bg-[#FFD700] py-3 text-sm font-medium uppercase tracking-wider text-black transition-colors hover:bg-[#FFD700]"
                    >
                      СОХРАНИТЬ
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <AccordionText
                title="О НАС"
                open={openSections.about}
                onToggle={() => toggle('about')}
                text="KLOUZER STORE — белорусский бренд премиальной игровой периферии. Мы создаём устройства для тех, кто не приемлет компромиссов. Основан в 2025 году командой профессиональных киберспортсменов и инженеров."
              />
              <AccordionText
                title="СОТРУДНИЧЕСТВО"
                open={openSections.collab}
                onToggle={() => toggle('collab')}
                text="Мы открыты для партнёрства со стримерами, командами и магазинами. Для предложений: klouzerlovely@gmail.com"
              />
              <AccordionText
                title="ПОДДЕРЖКА"
                open={openSections.support}
                onToggle={() => toggle('support')}
                text="По всем вопросам: klouzerlovely@gmail.com | Telegram: @klouzeredit | Ответ в течение 24 часов"
              />
              <AccordionText
                title="ДОСТАВКА И ОПЛАТА"
                open={openSections.delivery}
                onToggle={() => toggle('delivery')}
                text="Доставка: СДЭК, европочта 2-7 дней. Оплата: картой, при получении."
              />
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}

function AccordionHeader({
  title,
  open,
  onToggle,
}: {
  title: string
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between border-b border-[#0A0A0A] py-4 text-left text-sm uppercase tracking-wide text-neutral-500 transition-colors hover:text-[#FFD700]"
    >
      {title}
      <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
  )
}

function AccordionText({
  title,
  open,
  onToggle,
  text,
}: {
  title: string
  open: boolean
  onToggle: () => void
  text: string
}) {
  const shouldReduceMotion = useReducedMotion()
  return (
    <>
      <AccordionHeader title={title} open={open} onToggle={onToggle} />
      <AnimatePresence initial={false}>
        {open ? (
          <motion.p
            initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { height: 'auto', opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="overflow-hidden py-4 text-sm leading-relaxed text-neutral-600"
          >
            {text}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </>
  )
}
