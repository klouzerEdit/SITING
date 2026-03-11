import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useState, type ChangeEvent, type ClipboardEvent, type Dispatch, type SetStateAction } from 'react'
import Link from 'next/link'
import { ProductVisual } from '../components/ProductVisual'
import { useStore } from '../context/StoreContext'
import { CATEGORIES, CATEGORY_LABELS, formatPrice } from '../data/products'
import type { CategorySlug, CurationCategory, Product } from '../types'
import { extractExcerpt, formatBlogDate } from '../utils/helpers'

type ProductFormState = {
  category: CategorySlug
  name: string
  image: string
  description: string
  specs: string
  price: string
  inStock: boolean
}

type BlogFormState = {
  title: string
  coverImage: string
  content: string
  date: string
  status: 'published' | 'draft'
}

type CurationFormState = {
  title: string
  article: string
  coverImage: string
  category: CurationCategory
  rating: string
  devices: string
  status: 'published' | 'draft'
}

const defaultProductForm: ProductFormState = {
  category: 'mice',
  name: '',
  image: '',
  description: '',
  specs: '',
  price: '',
  inStock: true,
}

const defaultBlogForm: BlogFormState = {
  title: '',
  coverImage: '',
  content: '',
  date: '',
  status: 'draft',
}

const defaultCurationForm: CurationFormState = {
  title: '',
  article: '',
  coverImage: '',
  category: 'mice',
  rating: '8.5',
  devices: '',
  status: 'published',
}

const tabs: Array<{ id: CategorySlug | 'blog' | 'orders' | 'curations' | 'showcase' | 'hero' | 'analytics' | 'logs'; label: string }> = [
  { id: 'hero', label: 'HERO ВИДЕО' },
  { id: 'analytics', label: 'АНАЛИТИКА' },
  { id: 'logs', label: 'ЛОГИ' },
  { id: 'mice', label: 'МЫШКИ' },
  { id: 'keyboards', label: 'КЛАВИАТУРЫ' },
  { id: 'mousepads', label: 'КОВРИКИ' },
  { id: 'accessories', label: 'АКСЕССУАРЫ' },
  { id: 'curations', label: 'ПОДБОРКИ' },
  { id: 'showcase', label: 'ФОТО КАТЕГОРИЙ' },
  { id: 'blog', label: 'BLOG' },
  { id: 'orders', label: 'ЗАКАЗЫ' },
]

export function AdminPage() {
  const shouldReduceMotion = useReducedMotion()
  const {
    products,
    blogArticles,
    curations,
    categoryShowcase,
    orders,
    isAdminAuthed,
    loginAdmin,
    logoutAdmin,
    addProduct,
    updateProduct,
    deleteProduct,
    addBlogArticle,
    updateBlogArticle,
    deleteBlogArticle,
    addCuration,
    updateCuration,
    deleteCuration,
    updateCategoryShowcase,
    heroVideoUrl,
    setHeroVideoUrl,
    deleteOrder,
    pushToast,
  } = useStore()

  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [activeTab, setActiveTab] = useState<CategorySlug | 'blog' | 'orders' | 'curations' | 'showcase' | 'hero' | 'analytics' | 'logs'>('hero')
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null)
  const [editingCurationId, setEditingCurationId] = useState<string | null>(null)
  const [productForm, setProductForm] = useState<ProductFormState>(defaultProductForm)
  const [blogForm, setBlogForm] = useState<BlogFormState>(defaultBlogForm)
  const [curationForm, setCurationForm] = useState<CurationFormState>(defaultCurationForm)
  const [formError, setFormError] = useState('')
  const [heroVideoInput, setHeroVideoInput] = useState(heroVideoUrl)
  const [analyticsData, setAnalyticsData] = useState<{
    pageViews: Record<string, number>
    sources: Record<string, number>
    exits: Record<string, number>
    clicks: Record<string, number>
    customEvents: Record<string, number>
    sessionsCount: number
    events: number
    recent: Array<{ type: string; payload: Record<string, unknown>; path: string | null; referrer: string; ts: number }>
  } | null>(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [securityLog, setSecurityLog] = useState<Array<{ ts: string; type: string; ip: string; [k: string]: unknown }>>([])
  const [securityLogLoading, setSecurityLogLoading] = useState(false)
  const [adminApiKey, setAdminApiKey] = useState<string>(() => {
    if (typeof window === 'undefined') return ''
    return window.sessionStorage.getItem('admin_api_key') || ''
  })

  useEffect(() => {
    if (activeTab === 'hero') setHeroVideoInput(heroVideoUrl)
  }, [activeTab, heroVideoUrl])

  const ensureAdminApiKey = () => {
    if (process.env.NODE_ENV !== 'production') return adminApiKey
    if (adminApiKey) return adminApiKey
    const entered = window.prompt('Введите ADMIN_API_KEY для защищённых API') || ''
    const key = entered.trim()
    if (!key) return ''
    setAdminApiKey(key)
    window.sessionStorage.setItem('admin_api_key', key)
    return key
  }

  useEffect(() => {
    if (activeTab !== 'analytics') return
    setAnalyticsLoading(true)
    const key = ensureAdminApiKey()
    fetch('/api/analytics', {
      headers: key ? { 'x-admin-key': key } : {},
    })
      .then((r) => r.json())
      .then((data) => {
        setAnalyticsData(data)
        setAnalyticsLoading(false)
      })
      .catch(() => setAnalyticsLoading(false))
  }, [activeTab, adminApiKey])

  useEffect(() => {
    if (activeTab !== 'logs') return
    setSecurityLogLoading(true)
    const key = ensureAdminApiKey()
    fetch('/api/security-log', {
      headers: key ? { 'x-admin-key': key } : {},
    })
      .then((r) => r.json())
      .then((data) => {
        setSecurityLog(Array.isArray(data.log) ? data.log : [])
        setSecurityLogLoading(false)
      })
      .catch(() => setSecurityLogLoading(false))
  }, [activeTab, adminApiKey])

  const activeCategory: CategorySlug =
    activeTab === 'mice' || activeTab === 'keyboards' || activeTab === 'mousepads' || activeTab === 'accessories'
      ? activeTab
      : 'mice'

  const tabProducts = useMemo(
    () => products.filter((product) => product.category === activeCategory),
    [activeCategory, products],
  )

  if (!isAdminAuthed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-transparent px-6 pt-20">
        <div className="w-full max-w-md rounded-2xl border border-[#0A0A0A] bg-[#050505] p-8">
          <h1 className="text-2xl font-bold uppercase tracking-[0.12em] text-white">ADMIN</h1>
          <p className="mt-3 text-sm text-neutral-500">
            Введите пароль администратора для доступа к панели.
          </p>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Пароль"
            className="mt-6 w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
          />
          {authError ? <p className="mt-2 text-xs text-[#a46c6c]">{authError}</p> : null}
          <button
            type="button"
            onClick={async () => {
              setAuthError('')
              const success = await loginAdmin(password)
              if (!success) setAuthError('Неверный пароль')
            }}
            className="mt-4 w-full rounded-lg bg-[#FFD700] py-3 text-sm font-medium uppercase tracking-wider text-black transition-colors hover:bg-[#FFD700]"
          >
            Войти
          </button>
          <Link href="/" className="mt-4 block text-center text-xs text-neutral-600 hover:text-[#FFD700]">
            Вернуться на сайт
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-transparent px-6 pb-20 pt-28 md:px-12">
      <motion.section
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold uppercase tracking-[0.12em] text-white">Admin Panel</h1>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs uppercase tracking-[0.14em] text-neutral-500 hover:text-[#FFD700]">
              На сайт
            </Link>
            <button
              type="button"
              onClick={logoutAdmin}
              className="rounded-lg border border-[#1A1A1A] px-4 py-2 text-xs uppercase tracking-[0.14em] text-neutral-500 hover:text-[#FFD700]"
            >
              Выйти
            </button>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2 rounded-xl border border-[#0A0A0A] bg-[#050505] p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-4 py-2 text-xs uppercase tracking-[0.14em] transition-all ${
                tab.id === 'blog' || tab.id === 'curations' || tab.id === 'showcase' || tab.id === 'hero' || tab.id === 'analytics' || tab.id === 'logs'
                  ? activeTab === tab.id
                    ? 'bg-[#FFD700] text-black'
                    : 'text-[#FFD700] hover:bg-[#FFD700]/10'
                  : activeTab === tab.id
                    ? 'bg-[#FFD700] text-black'
                    : 'text-neutral-500 hover:text-[#FFD700]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'analytics' ? (
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
              <h2 className="text-lg font-bold uppercase tracking-[0.1em] text-[#FFD700]">Аналитика</h2>
              <p className="mt-1 text-sm text-neutral-500">
                Откуда приходят, какие страницы смотрят, куда кликают и где отваливаются. Данные сбрасываются при перезапуске сервера.
              </p>
            </div>
            {analyticsLoading ? (
              <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-500">
                Загрузка…
              </div>
            ) : analyticsData ? (
              <>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-white">Источники (откуда пришли)</h3>
                    <div className="mt-4 space-y-2">
                      {Object.entries(analyticsData.sources || {}).length
                        ? Object.entries(analyticsData.sources)
                            .sort((a, b) => b[1] - a[1])
                            .map(([source, count]) => (
                              <div key={source} className="flex items-center justify-between gap-4">
                                <span className="text-sm text-neutral-400">{source === 'direct' ? 'Прямой заход' : source}</span>
                                <span className="text-sm font-medium text-[#FFD700]">{count}</span>
                              </div>
                            ))
                        : <p className="text-sm text-neutral-600">Нет данных</p>}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-white">Просмотры страниц</h3>
                    <div className="mt-4 space-y-2">
                      {Object.entries(analyticsData.pageViews || {}).length
                        ? Object.entries(analyticsData.pageViews)
                            .sort((a, b) => b[1] - a[1])
                            .map(([path, count]) => (
                              <div key={path} className="flex items-center justify-between gap-4">
                                <span className="truncate text-sm text-neutral-400">{path || '/'}</span>
                                <span className="text-sm font-medium text-[#FFD700]">{count}</span>
                              </div>
                            ))
                        : <p className="text-sm text-neutral-600">Нет данных</p>}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-white">Где отваливаются (уход со страницы)</h3>
                  <p className="mt-1 text-xs text-neutral-500">С какой страницы пользователь ушёл (перешёл на другую или закрыл)</p>
                  <div className="mt-4 space-y-2">
                    {Object.entries(analyticsData.exits || {}).length
                      ? Object.entries(analyticsData.exits)
                          .sort((a, b) => b[1] - a[1])
                          .map(([path, count]) => (
                            <div key={path} className="flex items-center justify-between gap-4">
                              <span className="truncate text-sm text-neutral-400">{path || '/'}</span>
                              <span className="text-sm font-medium text-amber-400">{count}</span>
                            </div>
                          ))
                      : <p className="text-sm text-neutral-600">Нет данных (переходы между страницами появятся здесь)</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-white">Клики (по тексту/ссылке)</h3>
                    <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                      {Object.entries(analyticsData.clicks || {}).length
                        ? Object.entries(analyticsData.clicks)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 30)
                            .map(([label, count]) => (
                              <div key={label} className="flex items-center justify-between gap-4">
                                <span className="truncate text-sm text-neutral-400" title={label}>{label || '—'}</span>
                                <span className="text-sm font-medium text-[#FFD700]">{count}</span>
                              </div>
                            ))
                        : <p className="text-sm text-neutral-600">Нет данных</p>}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-white">События (корзина, заказы)</h3>
                    <div className="mt-4 space-y-2">
                      {Object.entries(analyticsData.customEvents || {}).length
                        ? Object.entries(analyticsData.customEvents)
                            .sort((a, b) => b[1] - a[1])
                            .map(([name, count]) => (
                              <div key={name} className="flex items-center justify-between gap-4">
                                <span className="text-sm text-neutral-400">
                                  {name === 'cart_open' ? 'Открыли корзину' : name === 'add_to_cart' ? 'Добавили в корзину' : name === 'order_submit' ? 'Оформили заказ' : name}
                                </span>
                                <span className="text-sm font-medium text-[#FFD700]">{count}</span>
                              </div>
                            ))
                        : <p className="text-sm text-neutral-600">Нет данных</p>}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
                  <div className="mb-4 flex flex-wrap items-center gap-4">
                    <span className="text-sm text-neutral-500">Всего событий: <strong className="text-white">{analyticsData.events ?? 0}</strong></span>
                    <span className="text-sm text-neutral-500">Уникальных сессий: <strong className="text-white">{analyticsData.sessionsCount ?? 0}</strong></span>
                  </div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-white">Последние события</h3>
                  <div className="mt-3 max-h-48 space-y-1 overflow-y-auto text-xs">
                    {(analyticsData.recent || []).map((ev, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-2 rounded border border-[#111] bg-[#030303] px-3 py-2">
                        <span className="font-medium text-[#FFD700]">{ev.type}</span>
                        <span className="text-neutral-500">{ev.path || '—'}</span>
                        <span className="text-neutral-600">{ev.referrer ? `from: ${ev.referrer}` : ''}</span>
                        <span className="text-neutral-600">{new Date(ev.ts).toLocaleString('ru-RU')}</span>
                      </div>
                    ))}
                    {!(analyticsData.recent || []).length && <p className="text-neutral-600">Нет событий</p>}
                  </div>
                </div>
              </>
            ) : !analyticsLoading ? (
              <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-500">
                Не удалось загрузить аналитику. Запущен ли сервер (npm run server)?
              </div>
            ) : null}
          </section>
        ) : activeTab === 'logs' ? (
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
              <h2 className="text-lg font-bold uppercase tracking-[0.1em] text-[#FFD700]">Логи безопасности и ошибок</h2>
              <p className="mt-1 text-sm text-neutral-500">
                События: honeypot, rate limit, ошибка капчи, отказ в согласии, ошибка валидации, ошибка Telegram, слишком большой body. Данные сбрасываются при перезапуске сервера.
              </p>
            </div>
            {securityLogLoading ? (
              <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-500">
                Загрузка…
              </div>
            ) : (
              <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
                <div className="max-h-[60vh] space-y-2 overflow-y-auto">
                  {securityLog.length === 0 ? (
                    <p className="text-sm text-neutral-600">Записей пока нет</p>
                  ) : (
                    securityLog.map((entry, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded border border-[#111] bg-[#030303] px-3 py-2 text-xs"
                      >
                        <span className="font-mono text-neutral-500">{entry.ts}</span>
                        <span className="font-medium text-[#FFD700]">{entry.type}</span>
                        <span className="text-neutral-400">{entry.ip}</span>
                        {Object.entries(entry)
                          .filter(([k]) => k !== 'ts' && k !== 'type' && k !== 'ip')
                          .map(([k, v]) => (
                            <span key={k} className="text-neutral-500">
                              {k}: {String(v)}
                            </span>
                          ))}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        ) : activeTab === 'hero' ? (
          <section className="space-y-4">
            <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
              <p className="mb-4 text-sm text-neutral-500">
                Видео показывается на главной странице за надписью «KLOUZER STORE» и «ПРЕМИАЛЬНАЯ ИГРОВАЯ ПЕРИФЕРИЯ». Загрузите файл (MP4, WebM, OGG) или вставьте ссылку. MOV не поддерживается — конвертируйте в MP4.
              </p>

              <label className="mb-4 block">
                <span className="mb-2 block text-xs uppercase tracking-[0.12em] text-neutral-500">
                  Загрузить видеофайл
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/ogg"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const isMov =
                      file.type === 'video/quicktime' ||
                      file.name.toLowerCase().endsWith('.mov')
                    if (isMov) {
                      pushToast(
                        'MOV в браузере часто не воспроизводится (чёрный экран). Конвертируйте видео в MP4 и загрузите снова.',
                      )
                      e.target.value = ''
                      return
                    }
                    if (file.size > 8 * 1024 * 1024) {
                      pushToast('Файл больше 8 МБ — лучше использовать короткий ролик или ссылку')
                    }
                    const reader = new FileReader()
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setHeroVideoUrl(reader.result)
                        setHeroVideoInput('')
                      }
                    }
                    reader.readAsDataURL(file)
                    e.target.value = ''
                  }}
                  className="w-full text-sm text-neutral-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFD700] file:px-4 file:py-2 file:text-xs file:font-medium file:uppercase file:tracking-wider file:text-black file:transition-colors hover:file:bg-[#FFD700]"
                />
                <p className="mt-1 text-xs text-neutral-600">До ~8 МБ. MP4, WebM, OGG (MOV конвертируйте в MP4)</p>
              </label>

              <p className="mb-2 text-xs uppercase tracking-[0.12em] text-neutral-500">или ссылка на видео</p>
              <label className="block">
                <input
                  type="url"
                  value={heroVideoInput}
                  onChange={(e) => setHeroVideoInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#FFD700] placeholder:text-neutral-600"
                />
              </label>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setHeroVideoUrl(heroVideoInput.trim())
                  }}
                  className="rounded-lg bg-[#FFD700] px-4 py-2 text-sm font-medium uppercase tracking-wider text-black transition-colors hover:bg-[#FFD700]"
                >
                  Сохранить ссылку
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHeroVideoInput('')
                    setHeroVideoUrl('')
                  }}
                  className="rounded-lg border border-[#1A1A1A] px-4 py-2 text-xs uppercase tracking-[0.08em] text-neutral-500 transition-colors hover:text-[#FFD700]"
                >
                  Удалить видео
                </button>
              </div>
              {heroVideoUrl ? (
                <p className="mt-4 text-xs text-neutral-500">
                  {heroVideoUrl.startsWith('data:')
                    ? 'Сейчас используется: загруженный файл'
                    : `Сейчас: ${heroVideoUrl.slice(0, 60)}${heroVideoUrl.length > 60 ? '…' : ''}`}
                </p>
              ) : null}
            </div>
          </section>
        ) : activeTab === 'orders' ? (
          <section className="space-y-4">
            {orders.length ? (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-neutral-600">
                        Заказ {order.id.toUpperCase()}
                      </p>
                      <p className="mt-2 text-sm text-neutral-500">
                        {new Intl.DateTimeFormat('ru-RU', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(order.createdAt))}
                      </p>
                    </div>
                    <span className="rounded border border-[#1A1A1A] px-3 py-1 text-[10px] uppercase tracking-wide text-neutral-500">
                      {order.status === 'new'
                        ? 'Новый'
                        : order.status === 'processing'
                          ? 'В работе'
                          : 'Завершён'}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="space-y-2 text-sm">
                      <p className="text-neutral-600">Клиент</p>
                      <p className="text-white">{order.customerName}</p>
                      <p className="text-neutral-600">Контакт</p>
                      <p className="text-white">{order.contact}</p>
                      <p className="text-neutral-600">Адрес</p>
                      <p className="text-white">{order.address}</p>
                      {order.comment ? (
                        <>
                          <p className="text-neutral-600">Комментарий</p>
                          <p className="text-white">{order.comment}</p>
                        </>
                      ) : null}
                    </div>

                    <div>
                      <p className="text-sm uppercase tracking-[0.14em] text-neutral-600">
                        Состав заказа
                      </p>
                      <div className="mt-3 space-y-3">
                        {order.items.map((item) => (
                          <div
                            key={`${order.id}-${item.product.id}`}
                            className="flex items-center justify-between rounded-lg border border-[#111] bg-[#030303] px-4 py-3"
                          >
                            <div>
                              <p className="text-sm text-white">{item.product.name}</p>
                              <p className="text-xs text-neutral-600">
                                {item.quantity} шт. × {formatPrice(item.product.price)}
                              </p>
                            </div>
                            <p className="text-sm font-medium text-white">
                              {formatPrice(item.product.price * item.quantity)}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-4 text-right text-lg font-bold text-white">
                        Итого: {formatPrice(order.total)}
                      </p>
                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={async () => {
                            const password = window.prompt(
                              'Введите пароль для удаления заказа',
                            )
                            if (!password) return
                            const success = await deleteOrder(order.id, password)
                            if (!success) {
                              window.alert('Неверный пароль')
                            }
                          }}
                          className="rounded-lg border border-[#3a1f1f] px-4 py-2 text-xs uppercase tracking-wide text-neutral-600 transition-colors hover:text-[#FFD700]"
                        >
                          Удалить заказ
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-600">
                Пока нет заказов.
              </div>
            )}
          </section>
        ) : activeTab === 'curations' ? (
          <section className="grid grid-cols-1 gap-8 xl:grid-cols-[380px_1fr]">
            <CurationEditor
              form={curationForm}
              setForm={setCurationForm}
              error={formError}
              onFile={(base64) => setCurationForm((prev) => ({ ...prev, coverImage: base64 }))}
              onSubmit={() => {
                if (!curationForm.title.trim() || !curationForm.article.trim()) {
                  setFormError('Заполните название и текст статьи')
                  return
                }
                const rating = Number(curationForm.rating)
                if (Number.isNaN(rating) || rating < 0 || rating > 10) {
                  setFormError('Рейтинг должен быть от 0 до 10')
                  return
                }
                setFormError('')
                const payload = {
                  title: curationForm.title.trim(),
                  description: '',
                  article: curationForm.article.trim(),
                  coverImage: curationForm.coverImage,
                  category: curationForm.category,
                  rating,
                  devices: curationForm.devices
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean),
                  status: curationForm.status,
                }
                if (editingCurationId) {
                  updateCuration(editingCurationId, payload)
                } else {
                  addCuration(payload)
                }
                setEditingCurationId(null)
                setCurationForm(defaultCurationForm)
              }}
              isEditing={Boolean(editingCurationId)}
              onReset={() => {
                setEditingCurationId(null)
                setCurationForm(defaultCurationForm)
              }}
            />

            <div className="space-y-4">
              {curations.length ? (
                curations.map((item) => (
                  <article key={item.id} className="overflow-hidden rounded-2xl border border-[#0A0A0A] bg-[#050505]">
                    <div className="grid grid-cols-1 md:grid-cols-[240px_1fr]">
                      <div className="aspect-[4/3] bg-[#030303]">
                        {item.coverImage ? (
                          <img src={item.coverImage} alt={item.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-neutral-700">
                            CURATION COVER
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-xl font-bold uppercase tracking-[0.08em] text-white">{item.title}</h3>
                          <span
                            className={`rounded border px-2 py-1 text-[10px] uppercase tracking-wide ${
                              item.status === 'published'
                                ? 'border-[#FFD700] text-[#FFD700]'
                                : 'border-[#1A1A1A] text-neutral-600'
                            }`}
                          >
                            {item.status === 'published' ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <p className="mt-2 text-xs uppercase tracking-[0.14em] text-[#FFD700]">
                          Рейтинг: {item.rating.toFixed(1)} / 10
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                          {extractExcerpt(item.article.replace(/!\[[^\]]*]\([^)]+\)/g, ''), 220)}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {item.devices.map((device) => (
                            <span
                              key={`${item.id}-${device}`}
                              className="rounded border border-[#1A1A1A] bg-[#030303] px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-neutral-500"
                            >
                              {device}
                            </span>
                          ))}
                        </div>
                        <div className="mt-6 flex gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCurationId(item.id)
                              setCurationForm({
                                title: item.title,
                                article: item.article,
                                coverImage: item.coverImage,
                                category: item.category,
                                rating: String(item.rating),
                                devices: item.devices.join(', '),
                                status: item.status,
                              })
                            }}
                            className="rounded-lg border border-[#1A1A1A] px-4 py-2 text-xs uppercase tracking-wide text-neutral-500 hover:text-[#FFD700]"
                          >
                            Редактировать
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('Удалить подборку?')) {
                                deleteCuration(item.id)
                              }
                            }}
                            className="rounded-lg border border-[#3a1f1f] px-4 py-2 text-xs uppercase tracking-wide text-neutral-600 hover:text-[#FFD700]"
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-600">
                  Пока нет подборок. Создайте первую подборку.
                </div>
              )}
            </div>
          </section>
        ) : activeTab === 'showcase' ? (
          <section className="space-y-4">
            <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
              <p className="text-sm text-neutral-500">
                Загружай фото для карточек категорий на главной странице (блок КАТАЛОГ).
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              {categoryShowcase.map((item) => (
                <article key={item.category} className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[#FFD700]">
                    {CATEGORY_LABELS[item.category]}
                  </p>
                  <div className="mt-4 aspect-[4/3] overflow-hidden rounded-lg border border-[#111] bg-[#030303]">
                    {item.image ? (
                      <img src={item.image} alt={CATEGORY_LABELS[item.category]} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.12em] text-neutral-700">
                        NO IMAGE
                      </div>
                    )}
                  </div>
                  <label className="mt-4 block">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        handleFileChange(event, (base64) => updateCategoryShowcase(item.category, base64))
                      }
                      className="w-full text-xs text-neutral-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#111] file:px-3 file:py-2 file:text-xs file:text-neutral-400"
                    />
                  </label>
                  {item.image ? (
                    <button
                      type="button"
                      onClick={() => updateCategoryShowcase(item.category, '')}
                      className="mt-3 w-full rounded-lg border border-[#1A1A1A] py-2 text-xs uppercase tracking-[0.08em] text-neutral-500 transition-colors hover:text-[#FFD700]"
                    >
                      Удалить фото
                    </button>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        ) : activeTab === 'blog' ? (
          <section className="grid grid-cols-1 gap-8 xl:grid-cols-[380px_1fr]">
            <BlogEditor
              form={blogForm}
              setForm={setBlogForm}
              error={formError}
              onFile={(base64) => setBlogForm((prev) => ({ ...prev, coverImage: base64 }))}
              onSubmit={() => {
                if (!blogForm.title.trim() || !blogForm.content.trim() || !blogForm.date) {
                  setFormError('Заполните заголовок, дату и текст статьи')
                  return
                }
                setFormError('')
                if (editingBlogId) {
                  updateBlogArticle(editingBlogId, blogForm)
                } else {
                  addBlogArticle(blogForm)
                }
                setEditingBlogId(null)
                setBlogForm(defaultBlogForm)
              }}
              isEditing={Boolean(editingBlogId)}
              onReset={() => {
                setEditingBlogId(null)
                setBlogForm(defaultBlogForm)
              }}
            />

            <div className="space-y-4">
              {blogArticles.length ? (
                blogArticles.map((article) => (
                  <article
                    key={article.id}
                    className="overflow-hidden rounded-2xl border border-[#0A0A0A] bg-[#050505]"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-[240px_1fr]">
                      <div className="aspect-[4/3] bg-[#030303]">
                        {article.coverImage ? (
                          <img
                            src={article.coverImage}
                            alt={article.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-neutral-700">
                            BLOG COVER
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-xl font-bold uppercase tracking-[0.08em] text-white">
                            {article.title}
                          </h3>
                          <span
                            className={`rounded border px-2 py-1 text-[10px] uppercase tracking-wide ${
                              article.status === 'published'
                                ? 'border-[#FFD700] text-[#FFD700]'
                                : 'border-[#1A1A1A] text-neutral-600'
                            }`}
                          >
                            {article.status === 'published' ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <p className="mt-2 text-xs uppercase tracking-[0.14em] text-neutral-700">
                          {formatBlogDate(article.date)}
                        </p>
                        <p className="mt-3 text-sm text-neutral-500">
                          {extractExcerpt(article.content, 180)}
                        </p>
                        <div className="mt-6 flex gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBlogId(article.id)
                              setBlogForm({
                                title: article.title,
                                coverImage: article.coverImage,
                                content: article.content,
                                date: article.date,
                                status: article.status,
                              })
                            }}
                            className="rounded-lg border border-[#1A1A1A] px-4 py-2 text-xs uppercase tracking-wide text-neutral-500 hover:text-[#FFD700]"
                          >
                            Редактировать
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('Удалить статью?')) {
                                deleteBlogArticle(article.id)
                              }
                            }}
                            className="rounded-lg border border-[#3a1f1f] px-4 py-2 text-xs uppercase tracking-wide text-neutral-600 hover:text-[#FFD700]"
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-600">
                  Пока нет статей. Создайте первую публикацию.
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 gap-8 xl:grid-cols-[380px_1fr]">
            <ProductEditor
              form={productForm}
              setForm={setProductForm}
              error={formError}
              onFile={(base64) => setProductForm((prev) => ({ ...prev, image: base64 }))}
              onSubmit={() => {
                if (
                  !productForm.name.trim() ||
                  !productForm.description.trim() ||
                  !productForm.price
                ) {
                  setFormError('Заполните название, описание и цену')
                  return
                }
                const payload: Omit<Product, 'id'> = {
                  category: productForm.category,
                  name: productForm.name,
                  image: productForm.image,
                  description: productForm.description,
                  price: Number(productForm.price),
                  specs: productForm.specs
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean),
                  inStock: productForm.inStock,
                }
                setFormError('')
                if (editingProductId) {
                  updateProduct(editingProductId, payload)
                } else {
                  addProduct(payload)
                }
                setEditingProductId(null)
                setProductForm({ ...defaultProductForm, category: activeCategory })
              }}
              isEditing={Boolean(editingProductId)}
              onReset={() => {
                setEditingProductId(null)
                setProductForm({ ...defaultProductForm, category: activeCategory })
              }}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {tabProducts.length ? (
                tabProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group relative cursor-pointer overflow-hidden rounded-xl border border-[#1A1A1A] bg-[#050505] transition-all duration-500 ease-out hover:scale-[1.02] hover:border-[#FFD700]"
                    onClick={() => {
                      setEditingProductId(product.id)
                      setProductForm({
                        category: product.category,
                        name: product.name,
                        image: product.image || '',
                        description: product.description,
                        price: String(product.price),
                        specs: product.specs.join(', '),
                        inStock: product.inStock,
                      })
                    }}
                  >
                    <div className="aspect-square bg-[#050505] p-[2px]">
                      <ProductVisual
                        category={product.category}
                        name={product.name}
                        image={product.image}
                      />
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-medium text-white">{product.name}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-neutral-500">
                        {product.description}
                      </p>
                      <p className="mt-4 text-xl font-bold text-[#FFD700]">
                        {formatPrice(product.price)}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span
                          className={`text-xs uppercase tracking-wide ${
                            product.inStock ? 'text-neutral-500' : 'text-neutral-700'
                          }`}
                        >
                          {product.inStock ? 'В наличии' : 'Нет в наличии'}
                        </span>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            if (window.confirm('Удалить товар?')) {
                              deleteProduct(product.id)
                            }
                          }}
                          className="text-xs uppercase tracking-wide text-neutral-600 hover:text-[#FFD700]"
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-[#0A0A0A] bg-[#050505] p-10 text-center text-neutral-600 md:col-span-2">
                  В этой категории пока нет товаров.
                </div>
              )}
            </div>
          </section>
        )}
      </motion.section>
    </main>
  )
}

function ProductEditor({
  form,
  setForm,
  error,
  onFile,
  onSubmit,
  isEditing,
  onReset,
}: {
  form: ProductFormState
  setForm: Dispatch<SetStateAction<ProductFormState>>
  error: string
  onFile: (base64: string) => void
  onSubmit: () => void
  isEditing: boolean
  onReset: () => void
}) {
  return (
    <div className="h-fit rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
      <h2 className="text-lg font-medium uppercase tracking-[0.12em] text-white">
        {isEditing ? 'Редактирование товара' : 'Новый товар'}
      </h2>
      <div className="mt-4 space-y-3">
        <select
          value={form.category}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, category: event.target.value as CategorySlug }))
          }
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        >
          {CATEGORIES.map((category) => (
            <option key={category.slug} value={category.slug}>
              {CATEGORY_LABELS[category.slug]}
            </option>
          ))}
        </select>
        <input
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          placeholder="Название товара"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-wide text-neutral-600">
            Фото товара
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => handleFileChange(event, onFile)}
            className="w-full text-xs text-neutral-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#111] file:px-3 file:py-2 file:text-xs file:text-neutral-400"
          />
        </label>
        {form.image ? (
          <img src={form.image} alt="preview" className="h-28 w-full rounded-lg object-cover" />
        ) : null}
        <textarea
          rows={3}
          value={form.description}
          onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          placeholder="Описание"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <input
          value={form.specs}
          onChange={(event) => setForm((prev) => ({ ...prev, specs: event.target.value }))}
          placeholder="Характеристики через запятую"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <input
          type="number"
          value={form.price}
          onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
          placeholder="Цена, BYN"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <button
          type="button"
          onClick={() => setForm((prev) => ({ ...prev, inStock: !prev.inStock }))}
          className={`w-full rounded-lg border px-4 py-3 text-xs uppercase tracking-wide transition-colors ${
            form.inStock
              ? 'border-[#1A1A1A] text-white'
              : 'border-[#3a1f1f] text-neutral-600'
          }`}
        >
          {form.inStock ? 'In Stock' : 'Out of Stock'}
        </button>
      </div>
      {error ? <p className="mt-3 text-xs text-[#a46c6c]">{error}</p> : null}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={onSubmit}
          className="flex-1 rounded-lg bg-[#FFD700] py-3 text-sm font-medium uppercase tracking-wider text-black transition-colors hover:bg-[#FFD700]"
        >
          {isEditing ? 'Сохранить' : 'Добавить'}
        </button>
        {isEditing ? (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-[#1A1A1A] px-4 py-3 text-xs uppercase tracking-wide text-neutral-500 hover:text-[#FFD700]"
          >
            Сбросить
          </button>
        ) : null}
      </div>
    </div>
  )
}

function CurationEditor({
  form,
  setForm,
  error,
  onFile,
  onSubmit,
  isEditing,
  onReset,
}: {
  form: CurationFormState
  setForm: Dispatch<SetStateAction<CurationFormState>>
  error: string
  onFile: (base64: string) => void
  onSubmit: () => void
  isEditing: boolean
  onReset: () => void
}) {
  return (
    <div className="h-fit rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
      <h2 className="text-lg font-medium uppercase tracking-[0.12em] text-[#FFD700]">
        {isEditing ? 'Редактирование подборки' : 'Новая подборка'}
      </h2>
      <div className="mt-4 space-y-3">
        <input
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="Название подборки"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <textarea
          rows={5}
          value={form.article}
          onChange={(event) => setForm((prev) => ({ ...prev, article: event.target.value }))}
          onPaste={(event) =>
            handlePasteImageIntoText(event, (token, selectionStart, selectionEnd) =>
              setForm((prev) => ({
                ...prev,
                article: `${prev.article.slice(0, selectionStart)}${token}${prev.article.slice(selectionEnd)}`,
              })),
            )
          }
          placeholder="Текст статьи: в чём славится подборка"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <select
          value={form.category}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              category: event.target.value as CurationCategory,
            }))
          }
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        >
          <option value="mice">Мышки</option>
          <option value="keyboards">Клавиатуры</option>
          <option value="mousepads">Коврики</option>
          <option value="accessories">Аксессуары</option>
          <option value="gamer">Подборка геймера</option>
        </select>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={form.rating}
            onChange={(event) => setForm((prev) => ({ ...prev, rating: event.target.value }))}
            placeholder="Рейтинг (0-10)"
            className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
          />
          <input
            value={form.devices}
            onChange={(event) => setForm((prev) => ({ ...prev, devices: event.target.value }))}
            placeholder="Девайсы через запятую"
            className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
          />
        </div>
        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-wide text-neutral-600">
            Фото подборки
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => handleFileChange(event, onFile)}
            className="w-full text-xs text-neutral-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#111] file:px-3 file:py-2 file:text-xs file:text-neutral-400"
          />
        </label>
        {form.coverImage ? (
          <img src={form.coverImage} alt="preview" className="h-28 w-full rounded-lg object-cover" />
        ) : null}
        <button
          type="button"
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              status: prev.status === 'published' ? 'draft' : 'published',
            }))
          }
          className={`w-full rounded-lg border px-4 py-3 text-xs uppercase tracking-wide transition-colors ${
            form.status === 'published'
              ? 'border-[#FFD700] text-[#FFD700]'
              : 'border-[#1A1A1A] text-neutral-500'
          }`}
        >
          {form.status === 'published' ? 'Published' : 'Draft'}
        </button>
      </div>
      {error ? <p className="mt-3 text-xs text-[#a46c6c]">{error}</p> : null}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={onSubmit}
          className="flex-1 rounded-lg bg-[#FFD700] py-3 text-sm font-medium uppercase tracking-wider text-black transition-colors hover:bg-[#FFD700]"
        >
          {isEditing ? 'Сохранить' : 'Добавить'}
        </button>
        {isEditing ? (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-[#1A1A1A] px-4 py-3 text-xs uppercase tracking-wide text-neutral-500 hover:text-[#FFD700]"
          >
            Сбросить
          </button>
        ) : null}
      </div>
    </div>
  )
}

function BlogEditor({
  form,
  setForm,
  error,
  onFile,
  onSubmit,
  isEditing,
  onReset,
}: {
  form: BlogFormState
  setForm: Dispatch<SetStateAction<BlogFormState>>
  error: string
  onFile: (base64: string) => void
  onSubmit: () => void
  isEditing: boolean
  onReset: () => void
}) {
  return (
    <div className="h-fit rounded-2xl border border-[#0A0A0A] bg-[#050505] p-6">
      <h2 className="text-lg font-medium uppercase tracking-[0.12em] text-[#FFD700]">
        {isEditing ? 'Редактирование статьи' : 'Новая статья'}
      </h2>
      <div className="mt-4 space-y-3">
        <input
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="Заголовок статьи"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-wide text-[#FFD700]">
            Обложка
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => handleFileChange(event, onFile)}
            className="w-full text-xs text-neutral-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#2a220b] file:px-3 file:py-2 file:text-xs file:text-[#FFD700]"
          />
        </label>
        {form.coverImage ? (
          <img src={form.coverImage} alt="cover" className="h-28 w-full rounded-lg object-cover" />
        ) : null}
        <textarea
          rows={6}
          value={form.content}
          onChange={(event) => setForm((prev) => ({ ...prev, content: event.target.value }))}
          placeholder="Текст статьи"
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <input
          type="date"
          value={form.date}
          onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
          className="w-full rounded-lg border border-[#0A0A0A] bg-[#030303] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#1A1A1A]"
        />
        <button
          type="button"
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              status: prev.status === 'published' ? 'draft' : 'published',
            }))
          }
          className={`w-full rounded-lg border px-4 py-3 text-xs uppercase tracking-wide transition-colors ${
            form.status === 'published'
              ? 'border-[#FFD700] text-[#FFD700]'
              : 'border-[#1A1A1A] text-neutral-500'
          }`}
        >
          {form.status === 'published' ? 'Published' : 'Draft'}
        </button>
      </div>
      {error ? <p className="mt-3 text-xs text-[#a46c6c]">{error}</p> : null}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={onSubmit}
          className="flex-1 rounded-lg bg-[#FFD700] py-3 text-sm font-medium uppercase tracking-wider text-black transition-colors hover:bg-[#FFD700]"
        >
          {isEditing ? 'Сохранить' : 'Добавить'}
        </button>
        {isEditing ? (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-[#1A1A1A] px-4 py-3 text-xs uppercase tracking-wide text-neutral-500 hover:text-[#FFD700]"
          >
            Сбросить
          </button>
        ) : null}
      </div>
    </div>
  )
}

function handleFileChange(
  event: ChangeEvent<HTMLInputElement>,
  onValue: (base64: string) => void,
) {
  const file = event.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onValue(reader.result)
    }
  }
  reader.readAsDataURL(file)
}

function handlePasteImageIntoText(
  event: ClipboardEvent<HTMLTextAreaElement>,
  onInsert: (token: string, selectionStart: number, selectionEnd: number) => void,
) {
  const imageFile = Array.from(event.clipboardData.files).find((file) => file.type.startsWith('image/'))
  if (!imageFile) {
    return
  }

  event.preventDefault()
  const textarea = event.currentTarget
  const start = textarea.selectionStart ?? 0
  const end = textarea.selectionEnd ?? start

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onInsert(`\n![image](${reader.result})\n`, start, end)
    }
  }
  reader.readAsDataURL(imageFile)
}
