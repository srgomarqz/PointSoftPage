import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import Receipt from '../components/Receipt.jsx'
import { dayKey, fmtDate, money, useStore } from '../store.jsx'

export default function Sales() {
  const { state, dispatch } = useStore()
  const [from, setFrom] = useState(() => { const d = new Date(); d.setDate(d.getDate() - 6); return dayKey(d) })
  const [to, setTo] = useState(dayKey(new Date()))
  const [method, setMethod] = useState('todos')
  const [selected, setSelected] = useState(null)

  const customerName = (id) => state.customers.find((c) => c.id === id)?.name || 'Público en general'
  const rows = state.sales.filter((s) => {
    const k = dayKey(s.date)
    return k >= from && k <= to && (method === 'todos' || s.method === method)
  })
  const valid = rows.filter((s) => s.status !== 'cancelada')
  const total = valid.reduce((a, s) => a + s.total, 0)

  const cancel = (s) => {
    if (confirm(`¿Cancelar la venta #${s.folio}? El stock se devolverá al inventario.`)) {
      dispatch({ type: 'cancelSale', id: s.id })
      setSelected({ ...s, status: 'cancelada' })
    }
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <label className="field inline"><span>Desde</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="field inline"><span>Hasta</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <label className="field inline"><span>Pago</span>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="todos">Todos</option><option value="efectivo">Efectivo</option><option value="tarjeta">Tarjeta</option><option value="transferencia">Transferencia</option>
          </select>
        </label>
        <div className="spacer" />
        <span className="muted">{valid.length} ventas · <strong>{money(total)}</strong></span>
      </div>
      <div className="card table-wrap">
        <table className="table hover">
          <thead><tr><th>Folio</th><th>Fecha</th><th>Cliente</th><th>Artículos</th><th>Pago</th><th>Estado</th><th className="num">Total</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} onClick={() => setSelected(s)} className={s.status === 'cancelada' ? 'cancelled' : ''}>
                <td className="mono">#{s.folio}</td>
                <td>{fmtDate(s.date)}</td>
                <td>{customerName(s.customerId)}</td>
                <td className="muted">{s.items.reduce((a, i) => a + i.qty, 0)}</td>
                <td className="cap">{s.method}</td>
                <td><span className={`pill ${s.status === 'cancelada' ? 'danger' : 'ok'}`}>{s.status}</span></td>
                <td className="num">{money(s.total)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan="7" className="empty">No hay ventas en este periodo.</td></tr>}
          </tbody>
        </table>
      </div>
      {selected && (
        <Modal title={`Venta #${selected.folio}`} onClose={() => setSelected(null)} width={400}
          footer={<>
            {selected.status !== 'cancelada' && <button className="btn danger" onClick={() => cancel(selected)}>Cancelar venta</button>}
            <button className="btn" onClick={() => window.print()}><Icon name="printer" /> Imprimir</button>
          </>}>
          <Receipt sale={selected} />
        </Modal>
      )}
    </div>
  )
}
