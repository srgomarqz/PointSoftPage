import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import { money, useStore } from '../store.jsx'

const EMPTY = { name: '', sku: '', category: '', price: '', cost: '', stock: '', minStock: 10 }

export default function Products() {
  const { state, dispatch } = useStore()
  const [query, setQuery] = useState('')
  const [onlyLow, setOnlyLow] = useState(false)
  const [editing, setEditing] = useState(null)
  const [adjust, setAdjust] = useState(null)

  const q = query.trim().toLowerCase()
  const rows = state.products
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    .filter((p) => !onlyLow || p.stock <= p.minStock)
    .sort((a, b) => a.name.localeCompare(b.name))

  const inventoryValue = state.products.reduce((a, p) => a + p.cost * p.stock, 0)
  const categories = [...new Set(state.products.map((p) => p.category))]

  const remove = (p) => {
    if (confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`)) dispatch({ type: 'deleteProduct', id: p.id })
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input placeholder="Buscar producto, SKU o categoría" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} /> Solo stock bajo
        </label>
        <div className="spacer" />
        <span className="muted">Valor del inventario: <strong>{money(inventoryValue)}</strong></span>
        <button className="btn primary" onClick={() => setEditing(EMPTY)}><Icon name="plus" /> Nuevo producto</button>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th><th>SKU</th><th>Categoría</th>
              <th className="num">Costo</th><th className="num">Precio</th><th className="num">Margen</th>
              <th className="num">Stock</th><th />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const margin = p.price ? ((p.price - p.cost) / p.price) * 100 : 0
              return (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td className="muted mono">{p.sku}</td>
                  <td>{p.category}</td>
                  <td className="num">{money(p.cost)}</td>
                  <td className="num">{money(p.price)}</td>
                  <td className="num">{margin.toFixed(0)}%</td>
                  <td className="num">
                    <button className={`pill btnlike ${p.stock === 0 ? 'danger' : p.stock <= p.minStock ? 'warn' : 'ok'}`} onClick={() => setAdjust(p)} title="Ajustar stock">
                      {p.stock}
                    </button>
                  </td>
                  <td className="actions">
                    <button className="icon-btn" onClick={() => setEditing(p)} aria-label="Editar"><Icon name="edit" /></button>
                    <button className="icon-btn danger" onClick={() => remove(p)} aria-label="Eliminar"><Icon name="trash" /></button>
                  </td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan="8" className="empty">No hay productos que coincidan.</td></tr>}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm
          initial={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSave={(product) => {
            dispatch({ type: 'saveProduct', product })
            setEditing(null)
          }}
        />
      )}
      {adjust && <StockAdjust product={adjust} onClose={() => setAdjust(null)} onSave={(delta) => { dispatch({ type: 'adjustStock', id: adjust.id, delta }); setAdjust(null) }} />}
    </div>
  )
}

function ProductForm({ initial, categories, onClose, onSave }) {
  const [f, setF] = useState(initial)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const valid = f.name.trim() && Number(f.price) > 0
  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    onSave({
      ...f,
      name: f.name.trim(),
      sku: f.sku.trim() || `SKU-${Date.now().toString().slice(-5)}`,
      category: f.category.trim() || 'General',
      price: Number(f.price),
      cost: Number(f.cost) || 0,
      stock: Number(f.stock) || 0,
      minStock: Number(f.minStock) || 0,
    })
  }
  return (
    <Modal title={initial.id ? 'Editar producto' : 'Nuevo producto'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" form="pform" disabled={!valid}>Guardar</button></>}>
      <form id="pform" className="form-grid" onSubmit={submit}>
        <label className="field span-2"><span>Nombre *</span><input autoFocus value={f.name} onChange={set('name')} /></label>
        <label className="field"><span>SKU / código</span><input value={f.sku} onChange={set('sku')} /></label>
        <label className="field"><span>Categoría</span>
          <input list="cats" value={f.category} onChange={set('category')} />
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <label className="field"><span>Costo</span><input type="number" min="0" step="0.01" value={f.cost} onChange={set('cost')} /></label>
        <label className="field"><span>Precio de venta *</span><input type="number" min="0" step="0.01" value={f.price} onChange={set('price')} /></label>
        <label className="field"><span>Stock actual</span><input type="number" min="0" value={f.stock} onChange={set('stock')} /></label>
        <label className="field"><span>Stock mínimo</span><input type="number" min="0" value={f.minStock} onChange={set('minStock')} /></label>
      </form>
    </Modal>
  )
}

function StockAdjust({ product, onClose, onSave }) {
  const [mode, setMode] = useState('entrada')
  const [qty, setQty] = useState('')
  const n = Number(qty) || 0
  const delta = mode === 'entrada' ? n : -n
  return (
    <Modal title={`Ajustar stock · ${product.name}`} onClose={onClose} width={420}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" disabled={!n} onClick={() => onSave(delta)}>Aplicar</button></>}>
      <div className="segmented">
        <button className={mode === 'entrada' ? 'active' : ''} onClick={() => setMode('entrada')}>Entrada</button>
        <button className={mode === 'salida' ? 'active' : ''} onClick={() => setMode('salida')}>Salida / merma</button>
      </div>
      <label className="field"><span>Cantidad</span><input type="number" min="0" autoFocus value={qty} onChange={(e) => setQty(e.target.value)} /></label>
      <p className="muted">Stock actual: {product.stock} → nuevo: <strong>{Math.max(0, product.stock + delta)}</strong></p>
    </Modal>
  )
}
