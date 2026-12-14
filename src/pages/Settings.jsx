import { useState } from 'react'
import { useStore } from '../store.jsx'

export default function Settings() {
  const { state, dispatch } = useStore()
  const [f, setF] = useState(state.settings)
  const [saved, setSaved] = useState(false)
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setSaved(false) }

  const save = (e) => {
    e.preventDefault()
    dispatch({ type: 'saveSettings', settings: { ...f, taxRate: Number(f.taxRate) || 0 } })
    setSaved(true)
  }
  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `pointsoft-respaldo-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const reset = () => {
    if (confirm('¿Restablecer todos los datos a la demo? Se perderán productos, clientes y ventas actuales.')) {
      dispatch({ type: 'reset' })
      location.reload()
    }
  }

  return (
    <div className="grid-2">
      <form className="card stack" onSubmit={save}>
        <div className="card-head"><h3>Datos del negocio</h3></div>
        <label className="field"><span>Nombre del negocio</span><input value={f.businessName} onChange={set('businessName')} /></label>
        <label className="field"><span>Dirección</span><input value={f.address} onChange={set('address')} /></label>
        <label className="field"><span>Teléfono</span><input value={f.phone} onChange={set('phone')} /></label>
        <label className="field"><span>Tasa de IVA (%)</span><input type="number" min="0" max="100" value={f.taxRate} onChange={set('taxRate')} /></label>
        <label className="field"><span>Mensaje al pie del ticket</span><input value={f.ticketFooter} onChange={set('ticketFooter')} /></label>
        <div className="row-end">
          {saved && <span className="ok-text">Cambios guardados</span>}
          <button className="btn primary">Guardar</button>
        </div>
      </form>
      <section className="card stack">
        <div className="card-head"><h3>Datos</h3></div>
        <p className="muted">PointSoft guarda la información en el almacenamiento local de este navegador. Descarga un respaldo con regularidad.</p>
        <button className="btn" onClick={exportData}>Descargar respaldo (JSON)</button>
        <button className="btn danger" onClick={reset}>Restablecer datos de demostración</button>
      </section>
    </div>
  )
}
