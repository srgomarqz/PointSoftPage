# PointSoft · Sitio web

Landing page de PointSoft, punto de venta, inventario y facturación en la nube. La estructura y las funciones se inspiran en sitios de punto de venta como Pulpos y Loyverse; el diseño, los textos y la marca son originales. Hecha con HTML, CSS y JavaScript sin frameworks y empaquetada con Vite.

## Secciones

- Barra de anuncio y encabezado con menú móvil
- Hero con **demo interactiva de caja**: busca y filtra productos, arma la venta, cobra y ve el ticket con los puntos de lealtad
- Franja de cifras clave
- Ecosistema de apps: Caja, Panel de control, Pantalla de cocina y Pantalla para clientes
- Funciones en pestañas: Ventas, Inventario, Facturación CFDI 4.0, Clientes y lealtad, Empleados, Reportes
- Tipos de negocio (Gastronomía, Comercios, Servicios) con detalle por giro
- Precios con cambio mensual/anual, complementos y calculadora de costo
- Hardware compatible · Testimonios en carrusel · Soporte · Preguntas frecuentes
- Registro con validación y pie de página

> Los precios, la calificación y los testimonios son **de ejemplo**: reemplázalos con datos reales antes de publicar.
> El formulario solo valida el correo en el navegador; conéctalo a tu backend o servicio de correo (`src/main.js`, sección "Formulario de registro").

## Archivos

- `index.html`: contenido de todas las secciones
- `src/style.css`: estilos y diseño responsivo
- `src/main.js`: demo de caja, pestañas, giros, precios, calculadora, carrusel y formulario (los datos están en `PRODUCTS`, `FEATURES` y `BUSINESS`)

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

Al subir a GitHub, el flujo `.github/workflows/deploy.yml` publica el sitio en GitHub Pages en cada push a `main`
(actívalo en Settings → Pages → Source: GitHub Actions).
