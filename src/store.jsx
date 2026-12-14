import { createContext, useContext, useEffect, useReducer } from 'react'
import { seedData } from './seed.js'

const KEY = 'pointsoft-data-v1'
const StoreContext = createContext(null)

const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function reducer(state, action) {
  switch (action.type) {
    case 'saveProduct': {
      const p = action.product
      if (p.id) return { ...state, products: state.products.map((x) => (x.id === p.id ? p : x)) }
      return { ...state, products: [...state.products, { ...p, id: uid('p') }] }
    }
    case 'deleteProduct':
      return { ...state, products: state.products.filter((x) => x.id !== action.id) }
    case 'adjustStock':
      return {
        ...state,
        products: state.products.map((x) =>
          x.id === action.id ? { ...x, stock: Math.max(0, x.stock + action.delta) } : x
        ),
      }
    case 'saveCustomer': {
      const c = action.customer
      if (c.id) return { ...state, customers: state.customers.map((x) => (x.id === c.id ? c : x)) }
      return { ...state, customers: [...state.customers, { ...c, id: uid('c') }] }
    }
    case 'deleteCustomer':
      return { ...state, customers: state.customers.filter((x) => x.id !== action.id) }
    case 'addSale': {
      const sale = action.sale
      const products = state.products.map((p) => {
        const line = sale.items.find((i) => i.productId === p.id)
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p
      })
      const folio = (state.lastFolio || 1000) + 1
      return { ...state, products, lastFolio: folio, sales: [{ ...sale, folio }, ...state.sales] }
    }
    case 'cancelSale': {
      const sale = state.sales.find((s) => s.id === action.id)
      if (!sale || sale.status === 'cancelada') return state
      const products = state.products.map((p) => {
        const line = sale.items.find((i) => i.productId === p.id)
        return line ? { ...p, stock: p.stock + line.qty } : p
      })
      return {
        ...state,
        products,
        sales: state.sales.map((s) => (s.id === action.id ? { ...s, status: 'cancelada' } : s)),
      }
    }
    case 'saveSettings':
      return { ...state, settings: { ...state.settings, ...action.settings } }
    case 'reset':
      return seedData()
    default:
      return state
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* datos corruptos: se regeneran */
  }
  return seedData()
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])
  return <StoreContext.Provider value={{ state, dispatch, uid }}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

export const money = (n) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0)

export const fmtDate = (iso) =>
  new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

export const dayKey = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
