import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { trackEvent } from '../lib/analytics'
import { INITIAL_BLOG_ARTICLES } from '../data/blog'
import { INITIAL_CATEGORY_SHOWCASE } from '../data/categoryShowcase'
import { INITIAL_CURATIONS } from '../data/curations'
import { PRODUCTS } from '../data/products'
import type {
  BlogArticle,
  CartItem,
  CategoryShowcase,
  CurationItem,
  Order,
  Product,
  UserData,
} from '../types'

const CART_KEY = 'klzgear_cart'
const USER_DATA_KEY = 'klzgear_user_data'
const PRODUCTS_KEY = 'klzgear_products'
const BLOG_KEY = 'klzgear_blog'
const CURATIONS_KEY = 'klzgear_curations'
const SHOWCASE_KEY = 'klzgear_category_showcase'
const HERO_VIDEO_KEY = 'klzgear_hero_video'
const ADMIN_KEY = 'klzgear_admin_auth'

type Toast = {
  id: string
  message: string
}

type UIState = {
  cartOpen: boolean
  profileOpen: boolean
  searchOpen: boolean
  quickViewProduct: Product | null
}

type StoreContextValue = {
  cart: CartItem[]
  products: Product[]
  blogArticles: BlogArticle[]
  curations: CurationItem[]
  categoryShowcase: CategoryShowcase[]
  heroVideoUrl: string
  setHeroVideoUrl: (url: string) => void
  orders: Order[]
  userData: UserData | null
  toasts: Toast[]
  ui: UIState
  isAdminAuthed: boolean
  loginAdmin: (password: string) => Promise<boolean>
  logoutAdmin: () => void
  openCart: () => void
  closeCart: () => void
  openProfile: () => void
  closeProfile: () => void
  openSearch: () => void
  closeSearch: () => void
  openQuickView: (product: Product) => void
  closeQuickView: () => void
  addToCart: (product: Product, quantity?: number) => void
  removeFromCart: (productId: string) => void
  changeQuantity: (productId: string, delta: number) => void
  clearCart: () => void
  saveUserData: (data: UserData) => void
  addProduct: (product: Omit<Product, 'id'>) => void
  updateProduct: (id: string, payload: Omit<Product, 'id'>) => void
  deleteProduct: (id: string) => void
  addBlogArticle: (article: Omit<BlogArticle, 'id'>) => void
  updateBlogArticle: (id: string, payload: Omit<BlogArticle, 'id'>) => void
  deleteBlogArticle: (id: string) => void
  addCuration: (curation: Omit<CurationItem, 'id'>) => void
  updateCuration: (id: string, payload: Omit<CurationItem, 'id'>) => void
  deleteCuration: (id: string) => void
  updateCategoryShowcase: (category: CategoryShowcase['category'], image: string) => void
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => void
  deleteOrder: (id: string, password: string) => Promise<boolean>
  pushToast: (message: string) => void
  totalItems: number
  totalPrice: number
}

const StoreContext = createContext<StoreContextValue | null>(null)

const readCart = (): CartItem[] => {
  if (typeof window === 'undefined') {
    return []
  }

  const raw = window.localStorage.getItem(CART_KEY)
  if (!raw) {
    return []
  }

  try {
    return JSON.parse(raw) as CartItem[]
  } catch {
    return []
  }
}

const readUserData = (): UserData | null => {
  if (typeof window === 'undefined') {
    return null
  }

  const raw = window.localStorage.getItem(USER_DATA_KEY)
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<UserData> & {
      telegram?: string
      email?: string
      social?: string
    }
    const migratedContact =
      parsed.contactMethod ||
      (parsed.telegram
        ? { type: 'telegram' as const, value: parsed.telegram }
        : parsed.email
          ? { type: 'email' as const, value: parsed.email }
          : parsed.social
            ? {
                type: 'social' as const,
                value: parsed.social,
                socialPlatform: 'Соцсеть',
              }
            : null)
    return {
      contactMethod: migratedContact,
      phone: parsed.phone || '',
      name: parsed.name || '',
      deliveryPhone: parsed.deliveryPhone || '',
      address: parsed.address || '',
      comment: parsed.comment || '',
    }
  } catch {
    return null
  }
}

const readProducts = (): Product[] => {
  if (typeof window === 'undefined') {
    return PRODUCTS
  }

  const raw = window.localStorage.getItem(PRODUCTS_KEY)
  if (!raw) {
    return PRODUCTS
  }

  try {
    const parsed = JSON.parse(raw) as Product[]
    return parsed.length ? parsed : PRODUCTS
  } catch {
    return PRODUCTS
  }
}

const readBlog = (): BlogArticle[] => {
  if (typeof window === 'undefined') {
    return INITIAL_BLOG_ARTICLES
  }

  const raw = window.localStorage.getItem(BLOG_KEY)
  if (!raw) {
    return INITIAL_BLOG_ARTICLES
  }

  try {
    const parsed = JSON.parse(raw) as BlogArticle[]
    return parsed.length ? parsed : INITIAL_BLOG_ARTICLES
  } catch {
    return INITIAL_BLOG_ARTICLES
  }
}

const readCurations = (): CurationItem[] => {
  if (typeof window === 'undefined') {
    return INITIAL_CURATIONS
  }

  const raw = window.localStorage.getItem(CURATIONS_KEY)
  if (!raw) {
    return INITIAL_CURATIONS
  }

  try {
    const parsed = JSON.parse(raw) as Array<Partial<CurationItem> & { route?: string }>
    if (!parsed.length) {
      return INITIAL_CURATIONS
    }

    return parsed.map((item, index) => ({
      id: item.id || `cur-${index}`,
      title: item.title || 'ПОДБОРКА',
      description: item.description || '',
      article: item.article || item.description || '',
      coverImage: item.coverImage || '',
      category: item.category || 'gamer',
      rating: typeof item.rating === 'number' ? item.rating : 8.5,
      devices: Array.isArray(item.devices) ? item.devices.filter(Boolean) : [],
      status: item.status === 'draft' ? 'draft' : 'published',
    }))
  } catch {
    return INITIAL_CURATIONS
  }
}

const readOrders = (): Order[] => {
  // Заказы не храним в localStorage, чтобы не оставлять персональные данные в браузере.
  return []
}

const readCategoryShowcase = (): CategoryShowcase[] => {
  if (typeof window === 'undefined') {
    return INITIAL_CATEGORY_SHOWCASE
  }

  const raw = window.localStorage.getItem(SHOWCASE_KEY)
  if (!raw) {
    return INITIAL_CATEGORY_SHOWCASE
  }

  try {
    const parsed = JSON.parse(raw) as CategoryShowcase[]
    if (!parsed.length) {
      return INITIAL_CATEGORY_SHOWCASE
    }
    return INITIAL_CATEGORY_SHOWCASE.map((item) => {
      const matched = parsed.find((p) => p.category === item.category)
      return matched ? { ...item, image: matched.image || '' } : item
    })
  } catch {
    return INITIAL_CATEGORY_SHOWCASE
  }
}

const readHeroVideo = (): string => {
  if (typeof window === 'undefined') return ''
  return window.localStorage.getItem(HERO_VIDEO_KEY) || ''
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readCart())
  const [products, setProducts] = useState<Product[]>(() => readProducts())
  const [blogArticles, setBlogArticles] = useState<BlogArticle[]>(() => readBlog())
  const [curations, setCurations] = useState<CurationItem[]>(() => readCurations())
  const [categoryShowcase, setCategoryShowcase] = useState<CategoryShowcase[]>(() => readCategoryShowcase())
  const [heroVideoUrl, setHeroVideoUrlState] = useState<string>(() => readHeroVideo())
  const [orders, setOrders] = useState<Order[]>(() => readOrders())
  const [userData, setUserData] = useState<UserData | null>(() => readUserData())
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.localStorage.getItem(ADMIN_KEY) === '1'
  })
  const [toasts, setToasts] = useState<Toast[]>([])
  const [ui, setUi] = useState<UIState>({
    cartOpen: false,
    profileOpen: false,
    searchOpen: false,
    quickViewProduct: null,
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products))
  }, [products])

  useEffect(() => {
    window.localStorage.setItem(BLOG_KEY, JSON.stringify(blogArticles))
  }, [blogArticles])

  useEffect(() => {
    window.localStorage.setItem(CURATIONS_KEY, JSON.stringify(curations))
  }, [curations])

  useEffect(() => {
    window.localStorage.setItem(SHOWCASE_KEY, JSON.stringify(categoryShowcase))
  }, [categoryShowcase])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(HERO_VIDEO_KEY, heroVideoUrl)
  }, [heroVideoUrl])

  const pushToast = useCallback((message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setToasts((previous) => [...previous, { id, message }])

    window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id))
    }, 3000)
  }, [])

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      setCart((previous) => {
        const existing = previous.find((item) => item.product.id === product.id)
        if (existing) {
          return previous.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        }
        return [...previous, { product, quantity }]
      })
      trackEvent('add_to_cart', { productId: product.id, productName: product.name, quantity })
      pushToast('Товар добавлен в корзину')
    },
    [pushToast],
  )

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((previous) =>
        previous.filter((item) => item.product.id !== productId),
      )
      pushToast('Товар удалён')
    },
    [pushToast],
  )

  const changeQuantity = useCallback((productId: string, delta: number) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const saveUserData = useCallback((data: UserData) => {
    setUserData(data)
    window.localStorage.setItem(USER_DATA_KEY, JSON.stringify(data))
  }, [])

  const addProduct = useCallback((payload: Omit<Product, 'id'>) => {
    setProducts((previous) => [
      {
        ...payload,
        id: `${payload.category}-${Date.now().toString(36)}`,
      },
      ...previous,
    ])
    pushToast('Товар добавлен')
  }, [pushToast])

  const updateProduct = useCallback((id: string, payload: Omit<Product, 'id'>) => {
    setProducts((previous) =>
      previous.map((product) => (product.id === id ? { ...payload, id } : product)),
    )
    setCart((previous) =>
      previous.map((item) =>
        item.product.id === id ? { ...item, product: { ...payload, id } } : item,
      ),
    )
    pushToast('Товар обновлён')
  }, [pushToast])

  const deleteProduct = useCallback((id: string) => {
    setProducts((previous) => previous.filter((product) => product.id !== id))
    setCart((previous) => previous.filter((item) => item.product.id !== id))
    pushToast('Товар удалён')
  }, [pushToast])

  const addBlogArticle = useCallback((payload: Omit<BlogArticle, 'id'>) => {
    setBlogArticles((previous) => [
      {
        ...payload,
        id: `blog-${Date.now().toString(36)}`,
      },
      ...previous,
    ])
    pushToast('Статья добавлена')
  }, [pushToast])

  const updateBlogArticle = useCallback((id: string, payload: Omit<BlogArticle, 'id'>) => {
    setBlogArticles((previous) =>
      previous.map((article) => (article.id === id ? { ...payload, id } : article)),
    )
    pushToast('Статья обновлена')
  }, [pushToast])

  const deleteBlogArticle = useCallback((id: string) => {
    setBlogArticles((previous) => previous.filter((article) => article.id !== id))
    pushToast('Статья удалена')
  }, [pushToast])

  const addCuration = useCallback((payload: Omit<CurationItem, 'id'>) => {
    setCurations((previous) => [
      {
        ...payload,
        id: `cur-${Date.now().toString(36)}`,
      },
      ...previous,
    ])
    pushToast('Подборка добавлена')
  }, [pushToast])

  const updateCuration = useCallback((id: string, payload: Omit<CurationItem, 'id'>) => {
    setCurations((previous) =>
      previous.map((curation) => (curation.id === id ? { ...payload, id } : curation)),
    )
    pushToast('Подборка обновлена')
  }, [pushToast])

  const deleteCuration = useCallback((id: string) => {
    setCurations((previous) => previous.filter((curation) => curation.id !== id))
    pushToast('Подборка удалена')
  }, [pushToast])

  const updateCategoryShowcase = useCallback((category: CategoryShowcase['category'], image: string) => {
    setCategoryShowcase((previous) =>
      previous.map((item) => (item.category === category ? { ...item, image } : item)),
    )
    pushToast('Фото категории обновлено')
  }, [pushToast])

  const setHeroVideoUrl = useCallback((url: string) => {
    setHeroVideoUrlState(url)
    pushToast(url ? 'Видео hero обновлено' : 'Видео hero удалено')
  }, [pushToast])

  const addOrder = useCallback((payload: Omit<Order, 'id' | 'createdAt' | 'status'>) => {
    trackEvent('order_submit', { total: payload.total, itemsCount: payload.items.length })
    setOrders((previous) => [
      {
        ...payload,
        id: `ord-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        status: 'new',
      },
      ...previous,
    ])
  }, [])

  const deleteOrder = useCallback(
    async (id: string, password: string) => {
      try {
        const res = await fetch('/api/admin/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        })
        const data = await res.json().catch(() => ({}))
        if (!data?.ok) return false
      } catch {
        return false
      }
      setOrders((previous) => previous.filter((order) => order.id !== id))
      pushToast('Заказ удалён')
      return true
    },
    [pushToast],
  )

  const loginAdmin = useCallback(async (password: string) => {
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!data?.ok) return false
    } catch {
      return false
    }
    setIsAdminAuthed(true)
    if (typeof window !== 'undefined') window.localStorage.setItem(ADMIN_KEY, '1')
    return true
  }, [])

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthed(false)
    window.localStorage.removeItem(ADMIN_KEY)
  }, [])

  const openCart = useCallback(() => {
    trackEvent('cart_open')
    setUi((previous) => ({
      ...previous,
      cartOpen: true,
      profileOpen: false,
    }))
  }, [])
  const closeCart = useCallback(
    () => setUi((previous) => ({ ...previous, cartOpen: false })),
    [],
  )
  const openProfile = useCallback(
    () =>
      setUi((previous) => ({
        ...previous,
        profileOpen: true,
        cartOpen: false,
      })),
    [],
  )
  const closeProfile = useCallback(
    () => setUi((previous) => ({ ...previous, profileOpen: false })),
    [],
  )
  const openSearch = useCallback(
    () => setUi((previous) => ({ ...previous, searchOpen: true })),
    [],
  )
  const closeSearch = useCallback(
    () => setUi((previous) => ({ ...previous, searchOpen: false })),
    [],
  )
  const openQuickView = useCallback(
    (product: Product) =>
      setUi((previous) => ({ ...previous, quickViewProduct: product })),
    [],
  )
  const closeQuickView = useCallback(
    () => setUi((previous) => ({ ...previous, quickViewProduct: null })),
    [],
  )

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  )
  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity * item.product.price, 0),
    [cart],
  )

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      products,
      blogArticles,
      curations,
      categoryShowcase,
      orders,
      userData,
      toasts,
      ui,
      isAdminAuthed,
      loginAdmin,
      logoutAdmin,
      openCart,
      closeCart,
      openProfile,
      closeProfile,
      openSearch,
      closeSearch,
      openQuickView,
      closeQuickView,
      addToCart,
      removeFromCart,
      changeQuantity,
      clearCart,
      saveUserData,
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
      addOrder,
      deleteOrder,
      pushToast,
      totalItems,
      totalPrice,
    }),
    [
      cart,
      products,
      blogArticles,
      curations,
      categoryShowcase,
      heroVideoUrl,
      setHeroVideoUrl,
      orders,
      userData,
      toasts,
      ui,
      isAdminAuthed,
      loginAdmin,
      logoutAdmin,
      openCart,
      closeCart,
      openProfile,
      closeProfile,
      openSearch,
      closeSearch,
      openQuickView,
      closeQuickView,
      addToCart,
      removeFromCart,
      changeQuantity,
      clearCart,
      saveUserData,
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
      addOrder,
      deleteOrder,
      pushToast,
      totalItems,
      totalPrice,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within StoreProvider')
  }
  return context
}
