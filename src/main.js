// ---------- Utilidades ----------
const $ = (sel, root = document) => root.querySelector(sel);
const money = (n) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

$('#year').textContent = new Date().getFullYear();

// ---------- Menú móvil ----------
const burger = $('#burger');
const navLinks = $('#nav-links');
burger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});
navLinks.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }
});

// ---------- Demo de punto de venta ----------
const PRODUCTS = [
  { id: 1, name: 'Café latte', price: 48, cat: 'Bebidas', emo: '☕' },
  { id: 2, name: 'Té chai', price: 42, cat: 'Bebidas', emo: '🍵' },
  { id: 3, name: 'Jugo verde', price: 45, cat: 'Bebidas', emo: '🥤' },
  { id: 4, name: 'Agua', price: 22, cat: 'Bebidas', emo: '💧' },
  { id: 5, name: 'Croissant', price: 32, cat: 'Panadería', emo: '🥐' },
  { id: 6, name: 'Muffin', price: 38, cat: 'Panadería', emo: '🧁' },
  { id: 7, name: 'Concha', price: 18, cat: 'Panadería', emo: '🍞' },
  { id: 8, name: 'Sándwich', price: 75, cat: 'Comida', emo: '🥪' },
  { id: 9, name: 'Ensalada', price: 89, cat: 'Comida', emo: '🥗' },
  { id: 10, name: 'Chilaquiles', price: 95, cat: 'Comida', emo: '🍳' },
  { id: 11, name: 'Galletas', price: 25, cat: 'Panadería', emo: '🍪' },
  { id: 12, name: 'Smoothie', price: 58, cat: 'Bebidas', emo: '🍓' },
];
const cats = ['Todo', ...new Set(PRODUCTS.map((p) => p.cat))];
let activeCat = 'Todo';
let query = '';
let cart = new Map(); // id -> cantidad
let folio = 1024;

const tilesEl = $('#pos-tiles');
const catsEl = $('#pos-cats');
const linesEl = $('#pos-lines');
const payBtns = document.querySelectorAll('.pos-pay button');

function renderCats() {
  catsEl.innerHTML = cats
    .map((c) => `<button type="button" class="${c === activeCat ? 'active' : ''}" data-cat="${c}">${c}</button>`)
    .join('');
}
function renderTiles() {
  const q = query.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => (activeCat === 'Todo' || p.cat === activeCat) && p.name.toLowerCase().includes(q));
  tilesEl.innerHTML = list.length
    ? list.map((p) => `<button type="button" data-id="${p.id}"><span class="emo">${p.emo}</span><b>${p.name}</b><small>${money(p.price)}</small></button>`).join('')
    : `<p class="pos-empty">Sin resultados para “${escapeHtml(query)}”</p>`;
}
function totals() {
  let total = 0;
  cart.forEach((qty, id) => (total += PRODUCTS.find((p) => p.id === id).price * qty));
  const sub = total / 1.16; // precios con IVA incluido
  return { sub, iva: total - sub, total };
}
function renderCart() {
  if (!cart.size) {
    linesEl.innerHTML = '<li class="placeholder">Toca un producto para agregarlo</li>';
  } else {
    linesEl.innerHTML = [...cart]
      .map(([id, qty]) => {
        const p = PRODUCTS.find((x) => x.id === id);
        return `<li><span class="qty"><button type="button" data-dec="${id}" aria-label="Quitar uno">−</button>${qty}<button type="button" data-inc="${id}" aria-label="Agregar uno">+</button></span><span>${p.name}</span><b>${money(p.price * qty)}</b></li>`;
      })
      .join('');
  }
  const t = totals();
  $('#pos-sub').textContent = money(t.sub);
  $('#pos-iva').textContent = money(t.iva);
  $('#pos-total').textContent = money(t.total);
  payBtns.forEach((b) => (b.disabled = !cart.size));
}
function change(id, delta) {
  const qty = (cart.get(id) || 0) + delta;
  if (qty <= 0) cart.delete(id);
  else cart.set(id, qty);
  renderCart();
}

catsEl.addEventListener('click', (e) => {
  const c = e.target.dataset.cat;
  if (!c) return;
  activeCat = c;
  renderCats();
  renderTiles();
});
$('#pos-search').addEventListener('input', (e) => {
  query = e.target.value;
  renderTiles();
});
tilesEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (btn) change(Number(btn.dataset.id), 1);
});
linesEl.addEventListener('click', (e) => {
  if (e.target.dataset.inc) change(Number(e.target.dataset.inc), 1);
  if (e.target.dataset.dec) change(Number(e.target.dataset.dec), -1);
});
$('#pos-clear').addEventListener('click', () => {
  cart.clear();
  renderCart();
});
payBtns.forEach((b) =>
  b.addEventListener('click', () => {
    const t = totals();
    const items = [...cart.values()].reduce((a, b) => a + b, 0);
    const points = Math.floor(t.total / 10);
    $('#ticket-body').textContent =
      `Folio #${folio++} · ${items} artículo${items > 1 ? 's' : ''}\n` +
      `Total ${money(t.total)} pagado con ${b.dataset.pay.toLowerCase()}\n` +
      `El cliente ganó ${points} puntos de lealtad`;
    $('#pos-ticket').hidden = false;
    $('#pos-new').focus();
  })
);
$('#pos-new').addEventListener('click', () => {
  cart.clear();
  renderCart();
  $('#pos-ticket').hidden = true;
});
renderCats();
renderTiles();
renderCart();

// ---------- Pestañas de funciones ----------
const FEATURES = [
  {
    key: 'ventas', label: 'Ventas',
    title: 'Cobra rápido, sin filas',
    text: 'Una caja intuitiva que tu equipo aprende en minutos, en cualquier dispositivo.',
    items: ['Cobro en efectivo, tarjeta, transferencia o pago mixto', 'Descuentos, devoluciones y reembolsos', 'Ventas a crédito, apartados y cotizaciones', 'Funciona sin internet y sincroniza después', 'Tickets impresos o por WhatsApp'],
    visual: `<div class="fv-row"><span>Venta #1031</span><b>$412.00</b><span class="fv-pill ok">Pagada</span></div>
             <div class="fv-row"><span>Venta #1032</span><b>$96.00</b><span class="fv-pill info">Tarjeta</span></div>
             <div class="fv-row"><span>Apartado #87</span><b>$1,250.00</b><span class="fv-pill warn">Pendiente</span></div>`,
  },
  {
    key: 'inventario', label: 'Inventario',
    title: 'Tu stock al día en todas tus sucursales',
    text: 'Sabe qué tienes, qué se vende y qué necesitas pedir, sin hojas de cálculo.',
    items: ['Alertas de stock bajo', 'Órdenes de compra a proveedores', 'Traspasos entre sucursales y almacenes', 'Variantes, kits, lotes y caducidades', 'Conteos de inventario desde el celular'],
    visual: `<div class="fv-row"><span>Martillo 16 oz</span><b>42 pzas</b><span class="fv-pill ok">OK</span></div>
             <div class="fv-row"><span>Cinta aislante</span><b>6 pzas</b><span class="fv-pill warn">Stock bajo</span></div>
             <div class="fv-row"><span>Brocha 2"</span><b>0 pzas</b><span class="fv-pill bad">Agotado</span></div>`,
  },
  {
    key: 'facturacion', label: 'Facturación',
    title: 'Factura CFDI 4.0 sin salir de la caja',
    text: 'Timbra facturas al momento y deja que tus clientes se autofacturen.',
    items: ['Facturas CFDI 4.0 desde cualquier venta', 'Factura global automática al cierre', 'Portal de autofacturación con el folio del ticket', 'Notas de crédito y cancelaciones', 'Envío del XML y PDF por correo'],
    visual: `<div class="fv-row"><span>Factura A-221</span><b>$3,480.00</b><span class="fv-pill ok">Timbrada</span></div>
             <div class="fv-row"><span>Factura global · Dic</span><b>$48,920.00</b><span class="fv-pill info">Programada</span></div>
             <div class="fv-row"><span>Autofactura ticket #1029</span><b>$212.00</b><span class="fv-pill ok">Enviada</span></div>`,
  },
  {
    key: 'clientes', label: 'Clientes y lealtad',
    title: 'Convierte compradores en clientes frecuentes',
    text: 'Programa de puntos integrado y una base de clientes que crece sola.',
    items: ['Puntos por compra y canje como descuento', 'Historial de compras por cliente', 'Créditos y saldos pendientes', 'Segmentos de clientes para promociones', 'Pantalla para que el cliente vea sus puntos'],
    visual: `<div class="fv-row"><span>Laura M.</span><b>1,240 pts</b><span class="fv-pill info">VIP</span></div>
             <div class="fv-row"><span>Carlos D.</span><b>380 pts</b><span class="fv-pill ok">Frecuente</span></div>
             <div class="fv-row"><span>Sofía G.</span><b>60 pts</b><span class="fv-pill warn">Nueva</span></div>`,
  },
  {
    key: 'empleados', label: 'Empleados',
    title: 'Controla a tu equipo sin estar presente',
    text: 'Cada empleado con su acceso, sus permisos y sus ventas medidas.',
    items: ['Permisos por rol: cajero, gerente, administrador', 'Registro de entradas y salidas', 'Ventas por empleado y comisiones', 'Cortes de caja por turno', 'Historial de cambios y cancelaciones'],
    visual: `<div class="fv-row"><span>Pedro · Cajero</span><b>$8,420</b><span class="fv-pill ok">En turno</span></div>
             <div class="fv-row"><span>Diana · Gerente</span><b>$5,130</b><span class="fv-pill ok">En turno</span></div>
             <div class="fv-row"><span>Luis · Cajero</span><b>$0</b><span class="fv-pill warn">Descanso</span></div>`,
  },
  {
    key: 'reportes', label: 'Reportes',
    title: 'Decide con datos, no con corazonadas',
    text: 'Ventas, ganancias y productos estrella en tiempo real, desde tu celular.',
    items: ['Ventas por día, hora, producto y sucursal', 'Utilidad y márgenes por producto', 'Productos más y menos vendidos', 'Comparativos contra periodos anteriores', 'Exporta todo a Excel'],
    visual: `<div class="fv-bars"><i style="height:40%"></i><i style="height:62%"></i><i style="height:48%"></i><i style="height:80%"></i><i style="height:70%"></i><i style="height:95%"></i><i style="height:86%"></i></div>
             <div class="fv-row"><span>Ventas de la semana</span><b>$84,310</b><span class="fv-pill ok">+18%</span></div>`,
  },
];
const tabsEl = $('#feature-tabs');
const panelEl = $('#feature-panel');
function showFeature(key) {
  const f = FEATURES.find((x) => x.key === key);
  tabsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.key === key)));
  panelEl.innerHTML = `
    <div>
      <h3>${f.title}</h3>
      <p>${f.text}</p>
      <ul>${f.items.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>
    <div class="feature-visual" aria-hidden="true">${f.visual}</div>`;
}
tabsEl.innerHTML = FEATURES.map(
  (f) => `<button type="button" role="tab" data-key="${f.key}" aria-controls="feature-panel">${f.label}</button>`
).join('');
tabsEl.addEventListener('click', (e) => {
  if (e.target.dataset.key) showFeature(e.target.dataset.key);
});
showFeature('ventas');

// ---------- Tipos de negocio ----------
const BUSINESS = {
  Gastronomía: [
    { emo: '🍽️', name: 'Restaurantes', text: 'Mesas, meseros y comandas que llegan solas a la cocina.', items: ['Mapa de mesas', 'Comandas a cocina y barra', 'Dividir cuentas y propinas', 'Modificadores e ingredientes'] },
    { emo: '☕', name: 'Cafeterías', text: 'Cobra en la fila y fideliza a tus clientes de todos los días.', items: ['Venta rápida en mostrador', 'Tarjeta de puntos digital', 'Recetas y consumo de insumos', 'Pantalla para clientes'] },
    { emo: '🍺', name: 'Bares', text: 'Cuentas abiertas, control de botellas y cierres de turno claros.', items: ['Cuentas abiertas por cliente', 'Control de inventario por copeo', 'Happy hour automático', 'Cortes por turno'] },
    { emo: '🍕', name: 'Comida rápida', text: 'Pedidos para llevar y a domicilio sin errores.', items: ['Pedidos por teléfono', 'Pantalla de cocina', 'Combos y promociones', 'Tiempos de preparación'] },
  ],
  Comercios: [
    { emo: '🛒', name: 'Abarrotes', text: 'Miles de productos con lector de código de barras y báscula.', items: ['Venta a granel con báscula', 'Recargas y pago de servicios', 'Ventas a crédito (fiado)', 'Alertas de stock bajo'] },
    { emo: '👗', name: 'Ropa y calzado', text: 'Tallas y colores organizados, con apartados y cambios fáciles.', items: ['Variantes por talla y color', 'Apartados y abonos', 'Etiquetas con código', 'Tienda en línea sincronizada'] },
    { emo: '🔧', name: 'Ferreterías', text: 'Catálogos enormes, cotizaciones y varias sucursales bajo control.', items: ['Cotizaciones a clientes', 'Venta por pieza, metro o kilo', 'Traspasos entre sucursales', 'Precios por mayoreo'] },
    { emo: '💊', name: 'Farmacias', text: 'Lotes, caducidades y control de recetas sin complicaciones.', items: ['Lotes y caducidades', 'Registro de recetas', 'Búsqueda por sustancia', 'Facturación CFDI'] },
  ],
  Servicios: [
    { emo: '💇', name: 'Belleza y estéticas', text: 'Servicios, productos y comisiones de tus estilistas.', items: ['Venta de servicios', 'Comisiones por empleado', 'Historial por cliente', 'Puntos de lealtad'] },
    { emo: '🚗', name: 'Lavado de autos', text: 'Paquetes de servicio y clientes frecuentes registrados.', items: ['Paquetes y membresías', 'Registro por placas', 'Tickets por WhatsApp', 'Reportes por turno'] },
  ],
};
const bizList = $('#biz-list');
const bizDetail = $('#biz-detail');
function showBiz(name) {
  const b = Object.values(BUSINESS).flat().find((x) => x.name === name);
  bizList.querySelectorAll('button').forEach((btn) => btn.classList.toggle('active', btn.dataset.biz === name));
  bizDetail.innerHTML = `
    <span class="big" aria-hidden="true">${b.emo}</span>
    <h3>PointSoft para ${b.name.toLowerCase()}</h3>
    <p>${b.text}</p>
    <ul>${b.items.map((i) => `<li>✓ ${i}</li>`).join('')}</ul>
    <a href="#contacto" class="btn">Empezar gratis</a>`;
}
bizList.innerHTML = Object.entries(BUSINESS)
  .map(([group, list]) => `<h4>${group}</h4>` + list.map((b) => `<button type="button" data-biz="${b.name}"><span>${b.emo}</span>${b.name}</button>`).join(''))
  .join('');
bizList.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-biz]');
  if (btn) showBiz(btn.dataset.biz);
});
showBiz('Restaurantes');

// ---------- Precios mensual / anual ----------
let period = 'monthly';
document.querySelectorAll('.billing-toggle button').forEach((btn) =>
  btn.addEventListener('click', () => {
    period = btn.dataset.period;
    document.querySelectorAll('.billing-toggle button').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.amount').forEach((el) => {
      el.textContent = '$' + Number(el.dataset[period]).toLocaleString('es-MX');
    });
    updateCalc();
  })
);

// ---------- Calculadora ----------
const PRO = { monthly: 399, yearly: 333 };
const KDS_PRICE = 149;
const branchesEl = $('#calc-branches');
const kdsEl = $('#calc-kds');
function updateCalc() {
  const branches = Number(branchesEl.value);
  const kds = Number(kdsEl.value);
  $('#calc-branches-out').textContent = branches;
  $('#calc-kds-out').textContent = kds;
  const total = branches * PRO[period] + kds * KDS_PRICE;
  $('#calc-total').textContent = '$' + total.toLocaleString('es-MX');
  $('#calc-note').textContent = period === 'monthly' ? 'al mes, pago mensual' : 'al mes, pagando anual';
}
branchesEl.addEventListener('input', updateCalc);
kdsEl.addEventListener('input', updateCalc);
updateCalc();

// ---------- Carrusel de testimonios ----------
const slides = $('#slides');
const dotsEl = $('#slider-dots');
const count = slides.children.length;
let current = 0;
let timer;
dotsEl.innerHTML = Array.from({ length: count }, (_, i) => `<button type="button" aria-label="Testimonio ${i + 1}" data-i="${i}"></button>`).join('');
function goTo(i) {
  current = (i + count) % count;
  slides.style.transform = `translateX(-${current * 100}%)`;
  dotsEl.querySelectorAll('button').forEach((d, j) => d.classList.toggle('active', j === current));
}
function autoplay() {
  clearInterval(timer);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => goTo(current + 1), 6000);
}
dotsEl.addEventListener('click', (e) => {
  if (e.target.dataset.i) {
    goTo(Number(e.target.dataset.i));
    autoplay();
  }
});
goTo(0);
autoplay();

// ---------- Formulario de registro ----------
$('#signup').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const email = form.email;
  const msg = $('#form-msg');
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  email.classList.toggle('invalid', !valid);
  if (!valid) {
    msg.className = 'form-msg error';
    msg.textContent = 'Escribe un correo válido para crear tu cuenta.';
    email.focus();
    return;
  }
  // Aquí conectarías tu backend o servicio de registro.
  msg.className = 'form-msg success';
  msg.textContent = `¡Listo! Te enviamos las instrucciones a ${email.value.trim()}.`;
  form.reset();
});

// ---------- Aparición al hacer scroll ----------
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('visible');
      io.unobserve(en.target);
    }
  }),
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
