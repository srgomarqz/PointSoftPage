// Menú móvil
const burger = document.getElementById('burger')
const nav = document.querySelector('.nav')
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open')
  burger.setAttribute('aria-expanded', String(open))
})
document.querySelectorAll('.nav-links a').forEach((a) =>
  a.addEventListener('click', () => {
    nav.classList.remove('open')
    burger.setAttribute('aria-expanded', 'false')
  })
)

// Sombra del encabezado al hacer scroll
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8)
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

// Pestañas de tipos de negocio
document.querySelectorAll('.tab').forEach((tab) =>
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === tab))
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab.dataset.tab}`))
  })
)

// Precios mensual / anual
document.querySelectorAll('[data-billing]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const mode = btn.dataset.billing
    document.querySelectorAll('[data-billing]').forEach((b) => b.classList.toggle('active', b === btn))
    document.querySelectorAll('.amount').forEach((el) => {
      el.textContent = `$${Number(el.dataset[mode]).toLocaleString('es-MX')}`
    })
  })
)

// Formulario de registro (demo, sin backend)
const form = document.getElementById('cta-form')
const msg = document.getElementById('form-msg')
form.addEventListener('submit', (e) => {
  e.preventDefault()
  const email = form.email.value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = 'Escribe un correo válido.'
    msg.className = 'form-msg error'
    return
  }
  msg.textContent = '¡Listo! Te enviaremos las instrucciones para activar tu cuenta.'
  msg.className = 'form-msg ok'
  form.reset()
})

// Animación al aparecer
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in')
        io.unobserve(en.target)
      }
    }),
  { threshold: 0.12 }
)
document.querySelectorAll('.reveal').forEach((el) => io.observe(el))

document.getElementById('year').textContent = new Date().getFullYear()
