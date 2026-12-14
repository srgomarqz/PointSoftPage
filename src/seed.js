// Datos de demostración para que el sistema arranque con información.
const products = [
  ['Café americano', 'Bebidas', 35, 12, 80, 'CAF-001'],
  ['Café latte', 'Bebidas', 48, 16, 60, 'CAF-002'],
  ['Té chai', 'Bebidas', 42, 13, 40, 'BEB-003'],
  ['Agua mineral 600ml', 'Bebidas', 22, 9, 120, 'BEB-004'],
  ['Refresco lata', 'Bebidas', 25, 11, 6, 'BEB-005'],
  ['Croissant', 'Panadería', 32, 12, 30, 'PAN-001'],
  ['Concha', 'Panadería', 18, 6, 45, 'PAN-002'],
  ['Muffin de arándano', 'Panadería', 38, 14, 4, 'PAN-003'],
  ['Sándwich de pavo', 'Alimentos', 75, 32, 20, 'ALI-001'],
  ['Ensalada César', 'Alimentos', 89, 38, 12, 'ALI-002'],
  ['Bagel con queso crema', 'Alimentos', 55, 20, 18, 'ALI-003'],
  ['Galletas avena (paq)', 'Abarrotes', 29, 14, 50, 'ABA-001'],
  ['Café en grano 500g', 'Abarrotes', 210, 120, 15, 'ABA-002'],
  ['Termo PointSoft', 'Accesorios', 249, 110, 8, 'ACC-001'],
  ['Taza cerámica', 'Accesorios', 159, 60, 3, 'ACC-002'],
].map(([name, category, price, cost, stock, sku], i) => ({
  id: `p-seed-${i + 1}`,
  name,
  category,
  price,
  cost,
  stock,
  minStock: 10,
  sku,
}))

const customers = [
  { id: 'c-general', name: 'Público en general', phone: '', email: '', notes: '' },
  { id: 'c-seed-1', name: 'María López', phone: '55 1234 5678', email: 'maria@example.com', notes: 'Cliente frecuente' },
  { id: 'c-seed-2', name: 'Jorge Hernández', phone: '33 9876 5432', email: 'jorge@example.com', notes: '' },
  { id: 'c-seed-3', name: 'Oficinas Delta S.A.', phone: '81 5555 0101', email: 'compras@example.com', notes: 'Requiere factura' },
]

const methods = ['efectivo', 'tarjeta', 'transferencia']

function randomSales() {
  // Pseudoaleatorio determinista para que la demo sea estable
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const sales = []
  let folio = 1000
  for (let d = 13; d >= 0; d--) {
    const n = 3 + Math.floor(rnd() * 6)
    for (let k = 0; k < n; k++) {
      const date = new Date()
      date.setDate(date.getDate() - d)
      date.setHours(8 + Math.floor(rnd() * 11), Math.floor(rnd() * 60), 0, 0)
      if (date > new Date()) continue
      const lines = 1 + Math.floor(rnd() * 3)
      const items = []
      for (let l = 0; l < lines; l++) {
        const p = products[Math.floor(rnd() * products.length)]
        if (items.find((i) => i.productId === p.id)) continue
        items.push({ productId: p.id, name: p.name, price: p.price, cost: p.cost, category: p.category, qty: 1 + Math.floor(rnd() * 2) })
      }
      const total = items.reduce((s, i) => s + i.price * i.qty, 0)
      folio++
      sales.push({
        id: `s-seed-${folio}`,
        folio,
        date: date.toISOString(),
        items,
        subtotal: +(total / 1.16).toFixed(2),
        tax: +(total - total / 1.16).toFixed(2),
        discount: 0,
        total,
        method: methods[Math.floor(rnd() * 3)],
        customerId: rnd() > 0.7 ? customers[1 + Math.floor(rnd() * 3)].id : 'c-general',
        status: 'pagada',
      })
    }
  }
  return { sales: sales.reverse(), folio }
}

export function seedData() {
  const { sales, folio } = randomSales()
  return {
    settings: { businessName: 'Mi Negocio', taxRate: 16, address: 'Av. Reforma 123, CDMX', phone: '55 0000 0000', ticketFooter: '¡Gracias por su compra!' },
    products: products.map((p) => ({ ...p })),
    customers: customers.map((c) => ({ ...c })),
    sales,
    lastFolio: folio,
  }
}
