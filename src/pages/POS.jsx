import { useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import Receipt from '../components/Receipt.jsx'
import { money, useStore } from '../store.jsx'

const METHODS = [
  { id: 'efectivo', label: 'Efectivo' },
  { id: 'tarjeta', label: 'Tarjeta' },
  { id: 'transferencia', label: 'Transferencia' },
]

export default function POS() {
  const { state, dispatch, uid } = useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todas')
  const [cart, setCart] = useState([])
  const [customerId, setCustomerId] = useState('c-general')
  const [discount, setDiscount] = useState(0)
  const [checkout, setCheckout] = useState(false)
  const [method, setMethod] = useState('efectivo')
  const [received, setReceived] = useState('')
  const [lastSale, setLastSale] = useState(null)

  const categories = ['Todas', ...new Set(state.products.map((p) => p.category))]
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.products.filter(
      (p) =>
        (category === 'Todas' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
    )
  }, [state.products, query, category])

  const inCart = (id) => cart.find((l) => l.productId === id)?.qty || 0

  const add = (p) => {
    if (inCart(p.id) >= p.stock) return
    setCart((c) =>
      c.find((l) => l.productId === p.id)
        ? c.map((l) => (l.productId === p.id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { productId: p.id, name: p.name, price: p.price, cost: p.cost, category: p.category, qty: 1 }]
    )
  }
  const setQty = (id, qty) => {
    const p = state.products.find((x) => x.id === id)
    const q = Math.min(Math.max(0, qty), p ? p.stock : qty)
    setCart((c) => (q === 0 ? c.filter((l) => l.productId !== id) : c.map((l) => (l.productId === id ? { ...l, qty: q } : l))))
  }

  const gross = cart.reduce((a, l) => a + l.price * l.qty, 0)
  const disc = Math.min(Math.max(0, Number(discount) || 0), gross)
  const total = +(gross - disc).toFixed(2)
  const rate = state.settings.taxRate / 100
  const subtotal = +(total / (1 + rate)).toFixed(2)
  const tax = +(total - subtotal).toFixed(2)
  const change = method === 'efectivo' ? (Number(received) || 0) - total : 0
  const canPay = cart.length > 0 && (method !== 'efectivo' || (Number(received) || 0) >= total)

  const onSearchKey = (e) => {
    if (e.key === 'Enter' && filtered.length === 1) {
      add(filtered[0])
      setQuery('')
    }
  }

  const confirm = () => {
    const sale = {
      id: uid('s'),
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      tax,
      discount: disc,
      total,
      method,
      received: method === 'efectivo' ? Number(received) : total,
      change: method === 'efectivo' ? +change.toFixed(2) : 0,
      customerId,
      status: 'pagada',
    }
    dispatch({ type: 'addSale', sale })
    setLastSale({ ...sale, folio: (state.lastFolio || 1000) + 1 })
    setCart([])
    setDiscount(0)
    setReceived('')
    setCustomerId('c-general')
    setCheckout(false)
  }

  return (
    <div className="pos">
      <section className="pos-catalog">
        <div className="toolbar">
          <label className="search">
            <Icon name="search" />
            <input
              autoFocus
              placeholder="Buscar por nombre o SKU (Enter agrega si hay uno solo)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onSearchKey}
            />
          </label>
        </div>
        <div className="chips">
          {categories.map((c) => (
            <button key={c} className={`chip ${c === category ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="product-grid">
          {filtered.map((p) => {
            const left = p.stock - inCart(p.id)
            return (
              <button key={p.id} className="product-tile" onClick={() => add(p)} disabled={left <= 0}>
                <span className="tile-cat">{p.category}</span>
                <strong>{p.name}</strong>
                <span className="tile-price">{money(p.price)}</span>
                <span className={`tile-stock ${left <= p.minStock ? 'low' : ''}`}>
                  {left <= 0 ? 'Agotado' : `${left} disp.`}
                </span>
              </button>
            )
          })}
          {!filtered.length && <p className="empty">No se encontraron productos.</p>}
        </div>
      </section>

      <aside className="pos-cart card">
        <div className="card-head">
          <h3>Venta actual</h3>
          {cart.length > 0 && (
            <button className="link danger" onClick={() => setCart([])}>Vaciar</button>
          )}
        </div>
        <label className="field">
          <span>Cliente</span>
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            {state.customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>

        <div className="cart-lines">
          {cart.map((l) => (
            <div key={l.productId} className="cart-line">
              <div>
                <strong>{l.name}</strong>
                <span className="muted">{money(l.price)} c/u</span>
              </div>
              <div className="qty">
                <button className="icon-btn sm" onClick={() => setQty(l.productId, l.qty - 1)} aria-label="Quitar uno"><Icon name="minus" size={14} /></button>
                <input type="number" min="0" value={l.qty} onChange={(e) => setQty(l.productId, Number(e.target.value))} />
                <button className="icon-btn sm" onClick={() => setQty(l.productId, l.qty + 1)} aria-label="Agregar uno"><Icon name="plus" size={14} /></button>
              </div>
              <span className="num">{money(l.price * l.qty)}</span>
            </div>
          ))}
          {!cart.length && <p className="empty">Toca un producto para agregarlo.</p>}
        </div>

        <div className="totals">
          <label className="row">
            <span>Descuento ($)</span>
            <input type="number" min="0" className="discount" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </label>
          <div className="row muted"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="row muted"><span>IVA ({state.settings.taxRate}%)</span><span>{money(tax)}</span></div>
          <div className="row total"><span>Total</span><span>{money(total)}</span></div>
        </div>
        <button className="btn primary lg block" disabled={!cart.length} onClick={() => setCheckout(true)}>
          Cobrar {money(total)}
        </button>
      </aside>

      {checkout && (
        <Modal
          title="Cobrar venta"
          onClose={() => setCheckout(false)}
          footer={
            <>
              <button className="btn" onClick={() => setCheckout(false)}>Cancelar</button>
              <button className="btn primary" disabled={!canPay} onClick={confirm}>Confirmar pago</button>
            </>
          }
        >
          <div className="pay-total">{money(total)}</div>
          <div className="segmented">
            {METHODS.map((m) => (
              <button key={m.id} className={method === m.id ? 'active' : ''} onClick={() => setMethod(m.id)}>
                {m.label}
              </button>
            ))}
          </div>
          {method === 'efectivo' && (
            <>
              <label className="field">
                <span>Recibido</span>
                <input type="number" min="0" autoFocus value={received} onChange={(e) => setReceived(e.target.value)} placeholder="0.00" />
              </label>
              <div className="quick-cash">
                {[Math.ceil(total), 50, 100, 200, 500, 1000].filter((v, i, a) => v >= total && a.indexOf(v) === i).map((v) => (
                  <button key={v} className="chip" onClick={() => setReceived(String(v))}>{money(v)}</button>
                ))}
              </div>
              <div className={`change ${change < 0 ? 'neg' : ''}`}>
                {change < 0 ? `Faltan ${money(-change)}` : `Cambio: ${money(change)}`}
              </div>
            </>
          )}
          {method !== 'efectivo' && <p className="muted">Confirma cuando el pago por {method} haya sido aprobado.</p>}
        </Modal>
      )}

      {lastSale && (
        <Modal title="Venta registrada" onClose={() => setLastSale(null)} width={380}
          footer={
            <>
              <button className="btn" onClick={() => window.print()}><Icon name="printer" /> Imprimir</button>
              <button className="btn primary" onClick={() => setLastSale(null)}>Nueva venta</button>
            </>
          }
        >
          <Receipt sale={lastSale} />
        </Modal>
      )}
    </div>
  )
}
