# PointSoft

Sistema de punto de venta (POS) web para pequeños negocios, hecho con React + Vite.

## Funciones

- **Inicio**: ventas del día, tickets, ticket promedio, gráfica de 7 días, productos más vendidos y alertas de stock bajo.
- **Vender**: catálogo con búsqueda por nombre/SKU y categorías, carrito, descuentos, IVA incluido, cobro en efectivo (con cambio), tarjeta o transferencia, y ticket imprimible.
- **Ventas**: historial filtrable por fecha y método de pago, detalle de ticket y cancelación (devuelve el stock).
- **Productos**: alta/edición/baja, costos, márgenes, stock mínimo y ajustes de entrada/salida.
- **Clientes**: directorio con historial de compras y total gastado.
- **Reportes**: ventas, utilidad bruta, IVA, desglose por método de pago, categoría y hora.
- **Configuración**: datos del negocio, tasa de IVA, pie del ticket, respaldo JSON y restablecer demo.

Los datos se guardan en `localStorage` del navegador (incluye datos de demostración).

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```
