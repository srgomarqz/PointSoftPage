import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { dayKey, money, useStore } from '../store.jsx'

export default function Dashboard() {
  const { state } = useStore()
  const paid = state.sales.filter((s) => s.status !== 'cancelada')
  const today = dayKey(new Date())
  const todaySales = paid.filter((s) => dayKey(s.date) === today)
  const todayTotal = todaySales.reduce((a, s) => a + s.total, 0)
  const avg = todaySales.length ? todayTotal / todaySales.length : 0
  const lowStock = state.products.filter((p) => p.stock <= p.minStock)

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = dayKey(d)
    return {
      key,
      label: d.toLocaleDateString('es-MX', { weekday: 'short' }),
      total: paid.filter((s) => dayKey(s.date) === key).reduce((a, s) => a + s.total, 0),
    }
  })
  const max = Math.max(...days.map((d) => d.total), 1)
  const weekTotal = days.reduce((a, d) => a + d.total, 0)

  const byProduct = {}
  paid.forEach((s) =>
    s.items.forEach((i) => {
      byProduct[i.name] = byProduct[i.name] || { name: i.name, qty: 0, total: 0 }
      byProduct[i.name].qty += i.qty
      byProduct[i.name].total += i.qty * i.price
    })
  )
  const top = Object.values(byProduct).sort((a, b) => b.total - a.total).slice(0, 5)

  return (
    <div className="stack">
      <div className="kpis">
        <Kpi label="Ventas de hoy" value={money(todayTotal)} icon="trend" />
        <Kpi label="Tickets de hoy" value={todaySales.length} icon="ticket" />
        <Kpi label="Ticket promedio" value={money(avg)} icon="receipt" />
        <Kpi label="Productos con stock bajo" value={lowStock.length} icon="alert" tone={lowStock.length ? 'warn' : ''} />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <h3>Últimos 7 días</h3>
            <span className="muted">{money(weekTotal)}</span>
          </div>
          <div className="bars">
            {days.map((d) => (
              <div key={d.key} className="bar-col" title={`${d.label}: ${money(d.total)}`}>
                <span className="bar-val">{d.total ? `$${Math.round(d.total)}` : ''}</span>
                <div className={`bar ${d.key === today ? 'today' : ''}`} style={{ height: `${(d.total / max) * 100}%` }} />
                <span className="bar-label">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3>Productos más vendidos</h3>
          </div>
          <table className="table compact">
            <tbody>
              {top.map((p, i) => (
                <tr key={p.name}>
                  <td className="muted">{i + 1}</td>
                  <td>{p.name}</td>
                  <td className="num muted">{p.qty} u.</td>
                  <td className="num">{money(p.total)}</td>
                </tr>
              ))}
              {!top.length && (
                <tr>
                  <td className="empty">Aún no hay ventas</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <h3>Stock bajo</h3>
            <Link to="/productos" className="link">Ver inventario</Link>
          </div>
          {lowStock.length ? (
            <ul className="list">
              {lowStock.map((p) => (
                <li key={p.id}>
                  <span>{p.name}</span>
                  <span className={`pill ${p.stock === 0 ? 'danger' : 'warn'}`}>{p.stock} en stock</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Todo el inventario está en niveles sanos.</p>
          )}
        </section>

        <section className="card cta">
          <h3>¿Listo para vender?</h3>
          <p className="muted">Abre la caja, busca productos por nombre o SKU y cobra en efectivo, tarjeta o transferencia.</p>
          <Link to="/vender" className="btn primary lg">
            <Icon name="cart" /> Ir a vender
          </Link>
        </section>
      </div>
    </div>
  )
}

function Kpi({ label, value, icon, tone = '' }) {
  return (
    <div className={`card kpi ${tone}`}>
      <div className="kpi-icon">
        <Icon name={icon} />
      </div>
      <div>
        <span className="muted">{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}
