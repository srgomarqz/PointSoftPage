import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import { fmtDate, money, useStore } from '../store.jsx'

const EMPTY = { name: '', phone: '', email: '', notes: '' }

export default function Customers() {
  const { state, dispatch } = useStore()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)

  const stats = {}
  state.sales.filter((s) => s.status !== 'cancelada').forEach((s) => {
    stats[s.customerId] = stats[s.customerId] || { count: 0, total: 0, last: null }
    stats[s.customerId].count++
    stats[s.customerId].total += s.total
    if (!stats[s.customerId].last || s.date > stats[s.customerId].last) stats[s.customerId].last = s.date
  })

  const q = query.trim().toLowerCase()
  const rows = state.customers.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email.toLowerCase().includes(q)
  )

  const remove = (c) => {
    if (confirm(`¿Eliminar a "${c.name}"? Sus ventas pasadas se conservan.`)) dispatch({ type: 'deleteCustomer', id: c.id })
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input placeholder="Buscar cliente, teléfono o correo" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="spacer" />
        <button className="btn primary" onClick={() => setEditing(EMPTY)}><Icon name="plus" /> Nuevo cliente</button>
      </div>
      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr><th>Cliente</th><th>Teléfono</th><th>Correo</th><th className="num">Compras</th><th className="num">Total gastado</th><th>Última compra</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const st = stats[c.id] || { count: 0, total: 0 }
              return (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong>{c.notes && <div className="muted small">{c.notes}</div>}</td>
                  <td>{c.phone || '—'}</td>
                  <td>{c.email || '—'}</td>
                  <td className="num">{st.count}</td>
                  <td className="num">{money(st.total)}</td>
                  <td className="muted">{st.last ? fmtDate(st.last) : '—'}</td>
                  <td className="actions">
                    {c.id !== 'c-general' && (
                      <>
                        <button className="icon-btn" onClick={() => setEditing(c)} aria-label="Editar"><Icon name="edit" /></button>
                        <button className="icon-btn danger" onClick={() => remove(c)} aria-label="Eliminar"><Icon name="trash" /></button>
                      </>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {editing && <CustomerForm initial={editing} onClose={() => setEditing(null)} onSave={(customer) => { dispatch({ type: 'saveCustomer', customer }); setEditing(null) }} />}
    </div>
  )
}

function CustomerForm({ initial, onClose, onSave }) {
  const [f, setF] = useState(initial)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const valid = f.name.trim()
  const submit = (e) => {
    e.preventDefault()
    if (valid) onSave({ ...f, name: f.name.trim() })
  }
  return (
    <Modal title={initial.id ? 'Editar cliente' : 'Nuevo cliente'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" form="cform" disabled={!valid}>Guardar</button></>}>
      <form id="cform" className="form-grid" onSubmit={submit}>
        <label className="field span-2"><span>Nombre *</span><input autoFocus value={f.name} onChange={set('name')} /></label>
        <label className="field"><span>Teléfono</span><input value={f.phone} onChange={set('phone')} /></label>
        <label className="field"><span>Correo</span><input type="email" value={f.email} onChange={set('email')} /></label>
        <label className="field span-2"><span>Notas</span><textarea rows="3" value={f.notes} onChange={set('notes')} /></label>
      </form>
    </Modal>
  )
}
