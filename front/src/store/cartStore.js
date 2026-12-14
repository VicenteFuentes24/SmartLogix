import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCart = create()(
  persist(
    (set, get) => ({
      items: [],
      add: (p, qty = 1) =>
        set(s => {
          const stock = Number(p.stock ?? 0)
          if (stock <= 0) return s
          const quantity = Math.min(Math.max(1, Number(qty) || 1), stock)
          const existing = s.items.find(i => i.product.id === p.id)
          if (existing)
            return { items: s.items.map(i => i.product.id === p.id ? { ...i, quantity: Math.min(i.quantity + quantity, stock) } : i) }
          return { items: [...s.items, { product: p, quantity }] }
        }),
      remove: id => set(s => ({ items: s.items.filter(i => i.product.id !== id) })),
      setQty: (id, qty) =>
        set(s => ({
          items: s.items
            .map(i => i.product.id === id ? { ...i, quantity: Math.max(1, Math.min(qty, i.product.stock)) } : i)
            .filter(i => i.quantity > 0),
        })),
      clear: () => set({ items: [] }),
      total: () => get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
      count: () => get().items.reduce((s, i) => s + i.quantity, 0),
    }),
    { name: 'smartlogix-cart' }
  )
)
