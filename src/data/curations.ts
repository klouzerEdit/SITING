import type { CurationItem } from '../types'

export const INITIAL_CURATIONS: CurationItem[] = [
  {
    id: 'cur-mice',
    title: 'ПОДБОРКА МЫШЕК',
    description: 'Лёгкие и точные модели для динамичных игр и повседневной работы.',
    article:
      'Эта подборка ценится за баланс лёгкости, точного сенсора и стабильного хвата. Подходит тем, кто играет в шутеры и хочет максимум контроля без перегруза кисти.',
    coverImage: '',
    category: 'mice',
    rating: 9.2,
    devices: ['KLZ PHANTOM PRO', 'KLZ PHANTOM LITE', 'KLZ VIPER X'],
    status: 'published',
  },
  {
    id: 'cur-keyboards',
    title: 'ПОДБОРКА КЛАВИАТУР',
    description: 'Механические решения с разным форм-фактором и характером нажатия.',
    article:
      'Славится отзывчивыми свитчами и чёткой стабилизацией. Отличный выбор для тех, кто много играет и печатает, и хочет премиальную сборку без компромиссов.',
    coverImage: '',
    category: 'keyboards',
    rating: 9.4,
    devices: ['KLZ MECHSTRIKE TKL', 'KLZ MECHSTRIKE 65', 'KLZ RAPID 60'],
    status: 'published',
  },
  {
    id: 'cur-mousepads',
    title: 'ПОДБОРКА КОВРИКОВ',
    description: 'Поверхности под контроль и скорость для разных стилей игры.',
    article:
      'Подборка известна стабильным скольжением и износостойкостью. Здесь есть решения как для резких фликов, так и для аккуратного трекинга.',
    coverImage: '',
    category: 'mousepads',
    rating: 8.9,
    devices: ['KLZ SURFACE XL', 'KLZ SURFACE SPEED', 'KLZ GLASS PAD'],
    status: 'published',
  },
  {
    id: 'cur-gamer',
    title: 'ПОДБОРКА ГЕЙМЕРА',
    description: 'Готовые наборы девайсов под бюджет, жанр и интенсивность тренировок.',
    article:
      'Сильная сторона этой подборки - готовый комплексный сетап. Все девайсы подобраны так, чтобы вместе давать комфорт, контроль и надёжность на каждый день.',
    coverImage: '',
    category: 'gamer',
    rating: 9.1,
    devices: ['KLZ PHANTOM PRO', 'KLZ MECHSTRIKE TKL', 'KLZ SURFACE XL', 'KLZ WRIST REST'],
    status: 'published',
  },
]
