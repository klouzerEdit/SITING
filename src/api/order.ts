import type { CartItem } from '../types'

export type OrderPayload = {
  customerName: string
  contact: string
  address: string
  comment: string
  total: number
  items: CartItem[]
}

export type OrderApiResult =
  | { ok: true }
  | { ok: false; error: string; message: string }

export async function submitOrderApi(
  order: OrderPayload,
  opts?: { hp?: string; consent?: boolean }
): Promise<OrderApiResult> {
  const res = await fetch('/api/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order, hp: opts?.hp, consent: opts?.consent }),
  })
  const data = await res.json().catch(() => ({}))
  if (res.ok) return { ok: true }
  return {
    ok: false,
    error: data.error || 'error',
    message: data.message || 'Ошибка отправки заказа',
  }
}
