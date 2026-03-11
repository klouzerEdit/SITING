export type CategorySlug = 'mice' | 'keyboards' | 'mousepads' | 'accessories'

export type ContactMethodType = 'telegram' | 'social' | 'email'

export type ContactMethod = {
  type: ContactMethodType
  value: string
  socialPlatform?: string
}

export type Product = {
  id: string
  category: CategorySlug
  name: string
  description: string
  price: number
  specs: string[]
  image?: string
  inStock: boolean
}

export type CartItem = {
  product: Product
  quantity: number
}

export type BlogArticle = {
  id: string
  title: string
  coverImage: string
  content: string
  date: string
  status: 'published' | 'draft'
}

export type CurationCategory = CategorySlug | 'gamer'

export type CurationItem = {
  id: string
  title: string
  description: string
  article: string
  coverImage: string
  category: CurationCategory
  rating: number
  devices: string[]
  status: 'published' | 'draft'
}

export type CategoryShowcase = {
  category: CategorySlug
  image: string
}

export type Order = {
  id: string
  createdAt: string
  customerName: string
  phone: string
  contact: string
  address: string
  comment: string
  total: number
  items: CartItem[]
  status: 'new' | 'processing' | 'done'
}

export type UserData = {
  contactMethod: ContactMethod | null
  phone: string
  name: string
  deliveryPhone: string
  address: string
  comment: string
}
