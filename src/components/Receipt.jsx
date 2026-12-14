import { fmtDate, money, useStore } from '../store.jsx'

export default function Receipt({ sale }) {
  const { state } = useStore()
  const s = state.settings
  const customer = state.customers.find((c) => c.id === sale.customerId)
  return (
    <div className="receipt printable">
      <div className="center">
        <strong>{s.businessName}</strong>
        <div>{s.address}</div>
        <div>Tel. {s.phone}</div>
      </div>
      <hr />
      <div className="row"><span>Folio</span><span>#{sale.folio}</span></div>
      <div className="row"><span>Fecha</span><span>{fmtDate(sale.date)}</span></div>
      <div className="row"><span>Cliente</span><span>{customer?.name || 'Público en general'}</span></div>
      {sale.status === 'cancelada' && <div className="center danger-text">*** VENTA CANCELADA ***</div>}
      <hr />
      {sale.items.map((i) => (
        <div key={i.productId} className="row">
          <span>{i.qty} × {i.name}</span>
          <span>{money(i.qty * i.price)}</span>
        </div>
      ))}
      <hr />
      {sale.discount > 0 && <div className="row"><span>Descuento</span><span>-{money(sale.discount)}</span></div>}
      <div className="row"><span>Subtotal</span><span>{money(sale.subtotal)}</span></div>
      <div className="row"><span>IVA</span><span>{money(sale.tax)}</span></div>
      <div className="row big"><span>Total</span><span>{money(sale.total)}</span></div>
      <div className="row"><span>Pago</span><span className="cap">{sale.method}</span></div>
      {sale.method === 'efectivo' && sale.received != null && (
        <>
          <div className="row"><span>Recibido</span><span>{money(sale.received)}</span></div>
          <div className="row"><span>Cambio</span><span>{money(sale.change)}</span></div>
        </>
      )}
      <hr />
      <div className="center">{s.ticketFooter}</div>
    </div>
  )
}
