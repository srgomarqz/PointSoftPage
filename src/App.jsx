import { useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Icon from './components/Icon.jsx'
import { useStore } from './store.jsx'
import Dashboard from './pages/Dashboard.jsx'
import POS from './pages/POS.jsx'
import Products from './pages/Products.jsx'
import Customers from './pages/Customers.jsx'
import Sales from './pages/Sales.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'

const NAV = [
  { to: '/', label: 'Inicio', icon: 'home' },
  { to: '/vender', label: 'Vender', icon: 'cart' },
  { to: '/ventas', label: 'Ventas', icon: 'receipt' },
  { to: '/productos', label: 'Productos', icon: 'box' },
  { to: '/clientes', label: 'Clientes', icon: 'users' },
  { to: '/reportes', label: 'Reportes', icon: 'chart' },
  { to: '/configuracion', label: 'Configuración', icon: 'gear' },
]

export default function App() {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const current = NAV.find((n) => n.to === location.pathname) || NAV[0]
  const lowStock = state.products.filter((p) => p.stock <= p.minStock).length

  return (
    <div className="layout">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark" />
          <div>
            <strong>PointSoft</strong>
            <small>{state.settings.businessName}</small>
          </div>
        </div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end onClick={() => setOpen(false)} className="nav-item">
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.to === '/productos' && lowStock > 0 && <em className="badge warn">{lowStock}</em>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">v0.1 · Datos guardados en este navegador</div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <main className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Abrir menú">
            <Icon name="menu" />
          </button>
          <h1>{current.label}</h1>
          <div className="topbar-right">
            <span className="muted">
              {new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
            <div className="avatar">{state.settings.businessName.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>
        <div className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/vender" element={<POS />} />
            <Route path="/ventas" element={<Sales />} />
            <Route path="/productos" element={<Products />} />
            <Route path="/clientes" element={<Customers />} />
            <Route path="/reportes" element={<Reports />} />
            <Route path="/configuracion" element={<Settings />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
