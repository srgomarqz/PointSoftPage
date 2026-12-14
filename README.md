# PointSoft · Sitio web informativo

Landing page de PointSoft, software de punto de venta e inventario. HTML, CSS y JavaScript sin frameworks, empaquetado con Vite.

## Secciones

Encabezado con menú móvil · Hero con maqueta del sistema · Beneficios · Funciones (punto de venta, pagos, inventario, reportes y más) · Tipos de negocio (pestañas) · Precios con cambio mensual/anual · Testimonios · Soporte · Preguntas frecuentes · Llamado a la acción con formulario · Pie de página.

> Los precios y testimonios son **de ejemplo**: reemplázalos con datos reales antes de publicar.
> El formulario de registro solo valida el correo en el navegador; conéctalo a tu backend o servicio de correo.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

Al subir a GitHub, el flujo `.github/workflows/deploy.yml` publica el sitio en GitHub Pages en cada push a `main`
(actívalo en Settings → Pages → Source: GitHub Actions).
