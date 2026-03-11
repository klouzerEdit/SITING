import { Keyboard, Mouse, Package, RectangleHorizontal } from 'lucide-react'
import type { CategorySlug } from '../types'

type ProductVisualProps = {
  category: CategorySlug
  name: string
  image?: string
  compact?: boolean
}

export function ProductVisual({
  category,
  name,
  image,
  compact = false,
}: ProductVisualProps) {
  if (image) {
    return (
      <div className="h-full w-full overflow-hidden rounded-[8px] border border-[#2A2A2A] bg-[#050505]">
        <img
          src={image}
          alt={name}
          className={`h-full w-full scale-[0.9] object-cover ${compact ? 'scale-100' : ''}`}
        />
      </div>
    )
  }

  const iconClass = compact ? 'h-6 w-6' : 'h-12 w-12'

  const icon = (() => {
    if (category === 'mice') return <Mouse className={iconClass} />
    if (category === 'keyboards') return <Keyboard className={iconClass} />
    if (category === 'mousepads') return <RectangleHorizontal className={iconClass} />
    return <Package className={iconClass} />
  })()

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-neutral-600">
      {icon}
      <span className="max-w-[80%] text-center text-xs uppercase tracking-[0.15em] text-neutral-700">
        {name}
      </span>
    </div>
  )
}
