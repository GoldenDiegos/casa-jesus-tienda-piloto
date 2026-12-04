import Link from 'next/link';
import { urlPublica, urlSitio, imagenesCompartir } from '../lib/sitio';
import './estilos.css';
const tituloInicio = 'Pays y galletas de Casa de Jesús | Tienda de demostración';
const descripcionInicio =
  'Explora el catálogo de pays y galletas de Casa de Jesús, A.C. y conoce cómo funciona el recorrido de compra en esta demostración académica.';
export const metadata = {
  ...(urlSitio() ? { metadataBase: new URL(new URL(urlSitio()).origin) } : {}),
  title: {
    default: tituloInicio,
    template: '%s | Casa de Jesús',
  },
  description: descripcionInicio,
  robots: { index: !!urlPublica(), follow: true },
  openGraph: {
    images: imagenesCompartir,
    title: tituloInicio,
    description: descripcionInicio,
    type: 'website',
    locale: 'es_MX',
  },
};
export default function Layout({ children }) {
  return (
    <html lang="es">
      <body>
        <a className="saltar" href="#contenido">
          Ir al contenido
        </a>
        <p className="aviso" role="note">
          Demostración académica: productos, precios, inventario, pagos, entregas y donativos son de
          ejemplo. No se cobra ni se guarda ningún pedido.
        </p>
        <header className="cabecera">
          <Link href="/" className="marca">
            <span className="marca-icono">♥</span>
            <span>
              Casa de Jesús<small>Tienda de demostración</small>
            </span>
          </Link>
          <nav aria-label="Navegación principal">
            <Link href="/">Inicio</Link>
            <Link href="/catalogo">Catálogo</Link>
            <Link href="/donar">Donar</Link>
            <Link href="/carrito">Carrito</Link>
          </nav>
        </header>
        <main id="contenido">{children}</main>
        <footer>
          <div>
            <strong>Casa de Jesús</strong>
            <p>Una propuesta de tienda para compartir y apoyar.</p>
          </div>
          <div>
            <strong>Explora</strong>
            <p>
              <Link href="/catalogo">Ver catálogo</Link> · <Link href="/donar">Donar</Link> ·{' '}
              <Link href="/carrito">Mi carrito</Link>
            </p>
          </div>
          <p>Demostración académica. No se procesan pagos ni pedidos reales.</p>
        </footer>
      </body>
    </html>
  );
}
