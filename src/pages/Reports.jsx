import { useState } from 'react'
import { dayKey, money, useStore } from '../store.jsx'

const RANGES = { 7: 'Últimos 7 días', 14: 'Últimos 14 días', 30: 'Últimos 30 días' }

export default function Reports() {
  const { state } = useStore()
  const [range, setRange] = useState(7)
  const start = new Date()
  start.setDate(start.getDate() - (range - 1))
  const startKey = dayKey(start)
  const sales = state.sales.filter((s) => s.status !== 'cancelada' && dayKey(s.date) >= startKey)

  const revenue = sales.reduce((a, s) => a + s.total, 0)
  const cost = sales.reduce((a, s) => a + s.items.reduce((b, i) => b + (i.cost || 0) * i.qty, 0), 0)
  const discounts = sales.reduce((a, s) => a + (s.discount || 0), 0)
  const tax = sales.reduce((a, s) => a + s.tax, 0)
  const profit = revenue - tax - cost

  const group = (fn) => {
    const m = {}
    sales.forEach((s) => fn(s).forEach(([k, v]) => (m[k] = (m[k] || 0) + v)))
    return Object.entries(m).sort((a, b) => b[1] - a[1])
  }
  const byMethod = group((s) => [[s.method, s.total]])
  const byCategory = group((s) => s.items.map((i) => [i.category || 'General', i.price * i.qty]))
  const byHour = group((s) => [[String(new Date(s.date).getHours()).padStart(2, '0') + ':00', 1]]).sort((a, b) => a[0].localeCompare(b[0]))

  return (
    <div className="stack">
      <div className="toolbar">
        <div className="segmented">
          {Object.entries(RANGES).map(([k, label]) => (
            <button key={k} className={range === Number(k) ? 'active' : ''} onClick={() => setRange(Number(k))}>{label}</button>
          ))}
        </div>
      </div>
      <div className="kpis">
        <div className="card kpi"><div><span className="muted">Ventas totales</span><strong>{money(revenue)}</strong></div></div>
        <div className="card kpi"><div><span className="muted">Utilidad bruta (sin IVA)</span><strong>{money(profit)}</strong></div></div>
        <div className="card kpi"><div><span className="muted">IVA cobrado</span><strong>{money(tax)}</strong></div></div>
        <div className="card kpi"><div><span className="muted">Descuentos</span><strong>{money(discounts)}</strong></div></div>
      </div>
      <div className="grid-3">
        <Breakdown title="Por método de pago" rows={byMethod} total={revenue} fmt={money} cap />
        <Breakdown title="Por categoría" rows={byCategory} total={byCategory.reduce((a, r) => a + r[1], 0)} fmt={money} />
        <Breakdown title="Tickets por hora" rows={byHour} total={Math.max(...byHour.map((r) => r[1]), 1)} fmt={(n) => `${n} tickets`} relative />
      </div>
    </div>
  )
}

function Breakdown({ title, rows, total, fmt, cap, relative }) {
  return (
    <section className="card">
      <div className="card-head"><h3>{title}</h3></div>
      {rows.length ? (
        <ul className="breakdown">
          {rows.map(([k, v]) => (
            <li key={k}>
              <div className="row"><span className={cap ? 'cap' : ''}>{k}</span><span>{fmt(v)}{!relative && <em className="muted"> · {((v / (total || 1)) * 100).toFixed(0)}%</em>}</span></div>
              <div className="meter"><div style={{ width: `${(v / (total || 1)) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      ) : <p className="empty">Sin datos en este periodo.</p>}
    </section>
  )
}
