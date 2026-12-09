# Interfaz de la tienda en línea de Casa de Jesús, A.C.

Demostración académica en Next.js 16 y React 19. Los productos, precios, inventario y fotografías son de ejemplo. El carrito se guarda en el navegador; el cierre de pedido y los donativos son simulados: no se procesan pagos, no se guardan pedidos y no se reservan entregas. Esta versión no se conecta a la base de datos de la actividad anterior.

El catálogo de demostración reúne seis fichas en dos categorías, Pays y Galletas. Las fotografías con licencia son imágenes de referencia, no fotografías de productos reales de la asociación. Sus autores, fuentes, licencias y transformaciones se muestran en cada ficha y en `public/imagenes/referencia/CREDITOS.txt`. La validación del catálogo sigue pendiente.

La demostración de GitHub Pages fue desactivada. El destino previsto es un servidor Windows, cuya configuración, dominio y certificado todavía están pendientes de verificar. No hay un enlace público vigente confirmado.

## Cómo ejecutarla

Requisitos: Node.js 22 o posterior.

```bash
npm install
npm test          # pruebas de carrito, interacciones y configuración de URL públicas
npm run dev       # servidor de desarrollo en http://localhost:3000
npm run build     # compilación de producción
```

Las pruebas corren en un DOM simulado (jsdom). No sustituyen una revisión en el navegador con teclado y consola.

## Rutas

| Ruta | Qué hace |
|---|---|
| `/` | Inicio y productos destacados |
| `/catalogo` | Búsqueda y filtro por categoría |
| `/productos/[slug]` | Detalle del producto y botón para agregar al carrito |
| `/carrito` | Cambio de cantidad, eliminación, subtotal y donativo opcional |
| `/checkout` | Resumen, punto y horario de entrega de ejemplo, sin envío de datos |
| `/donar` | Donativo independiente simulado |

## Estructura

- `app/`: páginas, metadatos SEO, `robots.js` y `sitemap.js`.
- `components/`: piezas reutilizables (tarjeta, carrito, cierre, donativo).
- `lib/`: datos de ejemplo y lógica del carrito y del donativo.
- `tests/`: pruebas automatizadas.
- `scripts/`: exportación estática y verificación de metadatos.

## SEO

Cada página tiene su propio título, descripción, H1 y texto alternativo en las imágenes. Mientras los datos sean de ejemplo, todo el sitio lleva `noindex`, el sitemap queda vacío y no se emiten URL canónicas ni datos estructurados de producto. Para publicar la tienda real hay que fijar un dominio HTTPS en `SITE_URL` y `CATALOGO_VALIDADO=true`; con eso el sitemap incluye inicio, catálogo y productos, y se emiten las canónicas. El carrito, el cierre y el donativo se quedan sin indexar. `noindex` evita que los buscadores muestren el sitio, pero no impide abrirlo con el enlace.

## Preparación del despliegue

El servidor Windows todavía no se ha configurado ni validado para esta versión. Antes de publicarla se deben verificar dominio, certificado HTTPS, variables de entorno, aislamiento de otros proyectos, pruebas y revisión independiente de seguridad sobre el artefacto exacto. No iniciar ni reiniciar servicios sin autorización de Diego. El flujo de pago real requerirá trabajo adicional del lado del servidor y todavía no está implementado.

Para reproducir la exportación estática que se usó en la antigua demostración de GitHub Pages:

```powershell
$env:CASA_JESUS_STATIC='1'
$env:NEXT_PUBLIC_BASE_PATH='/casa-jesus-tienda-piloto'
npm run build
```

La subruta anterior es histórica; no debe asignarse al servidor nuevo sin conocer su dirección. `npm run build:demo` genera una copia estática aparte en `../qa/`. Para verificarla se pasa al script la ruta de esa exportación y, si corresponde, la subruta del destino: `npm run verificar:exportacion -- RUTA_DE_EXPORTACION SUBRUTA`. Antes de compilar para otro destino, comprobar la configuración de `NEXT_PUBLIC_BASE_PATH` y las demás variables con ese destino concreto.

Para una instalación bajo subruta, `SITE_URL` contiene únicamente el origen HTTPS. `NEXT_PUBLIC_BASE_PATH` contiene la subruta que usan las direcciones canónicas, las migas y el sitemap. Si el dominio se comparte con otros sitios, el administrador debe anunciar el sitemap desde el `robots.txt` de la raíz del dominio.

El código usa `SITIO_DEMO_URL`, cuando existe, para las direcciones absolutas de las migas de pan y de la imagen compartida. No debe apuntar a la dirección antigua. Para una compilación local sin URL de demo, quitar esa variable de la sesión de PowerShell (`Remove-Item Env:SITIO_DEMO_URL -ErrorAction SilentlyContinue`); definirla solo cuando se confirme una dirección HTTPS del nuevo destino. Sin una URL configurada se omite la imagen Open Graph para evitar enlaces a `localhost`; inspeccionar el HTML final antes de publicar.
