// La URL y la indexación requieren una decisión de publicación explícita:
// catálogo validado (servidor) o INDEXAR_DEMO=true, que el equipo activa para publicar
// la demostración con inicio, catálogo y fichas indexables. Carrito, cierre y donativo
// conservan noindex en sus propias páginas.
export function urlPublica() {
  const indexarDemo = process.env.INDEXAR_DEMO === 'true';
  if (process.env.CASA_JESUS_STATIC === '1' && !indexarDemo) return null;
  if ((process.env.CATALOGO_VALIDADO !== 'true' && !indexarDemo) || !process.env.SITE_URL) return null;
  try {
    const url = new URL(process.env.SITE_URL);
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    )
      return null;
    return `${url.origin}${process.env.NEXT_PUBLIC_BASE_PATH || ''}`;
  } catch {
    return null;
  }
}
export function canonical(ruta) {
  const base = urlPublica();
  return base ? urlRuta(base, ruta) : undefined;
}

export function urlRuta(base, ruta) {
  if (process.env.CASA_JESUS_STATIC === '1') return `${base}${ruta}${ruta === '/' ? '' : '/'}`;
  return ruta === '/' && new URL(base).pathname !== '/' ? base : `${base}${ruta}`;
}

// Admite una autoridad HTTPS y las mismas subrutas que NEXT_PUBLIC_BASE_PATH.
const direccionDemo = /^https:\/\/(?:[A-Za-z0-9.-]+|\[[0-9A-Fa-f:.]+\])(?::[0-9]+)?(?:\/[A-Za-z0-9_-]+)*\/?$/;

// Dirección donde vive esta versión (dominio validado o la demostración publicada).
// Solo se usa para enlaces absolutos de migas de pan e imagen para compartir, no para indexar.
export function urlSitio() {
  const base = urlPublica();
  if (base) return base;
  const demo = process.env.SITIO_DEMO_URL;
  if (!demo || !direccionDemo.test(demo)) return null;
  try {
    const url = new URL(demo);
    return `${url.origin}${url.pathname.replace(/\/$/, '')}`;
  } catch {
    return null;
  }
}

// Sin una URL configurada Next.js resolvería la imagen contra localhost.
export const imagenesCompartir = urlSitio()
  ? [
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/imagenes/compartir-casa-de-jesus.png`,
        width: 1200,
        height: 630,
        alt: 'Tienda de demostración de Casa de Jesús: pays y galletas para compartir, con la ilustración de un pay de queso',
      },
    ]
  : undefined;
