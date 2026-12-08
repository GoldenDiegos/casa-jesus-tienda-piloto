import { productos } from '../lib/productos';
import { canonical, urlPublica } from '../lib/sitio';
export const dynamic = 'force-static';

export default function sitemap() {
  if (!urlPublica()) return [];
  return [
    '/',
    '/catalogo',
    ...productos.filter((p) => p.disponible !== false).map((p) => `/productos/${p.slug}`),
  ].map((ruta) => ({
    url: canonical(ruta),
  }));
}
