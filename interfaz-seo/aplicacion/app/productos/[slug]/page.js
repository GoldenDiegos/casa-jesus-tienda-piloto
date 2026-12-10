import Link from 'next/link';
import { notFound } from 'next/navigation';
import { obtenerProducto, productos, moneda } from '../../../lib/productos';
import Agregar from '../../../components/Agregar';
import { canonical, urlRuta, urlSitio, imagenesCompartir } from '../../../lib/sitio';
export function generateStaticParams() {
  return productos.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }) {
  const p = obtenerProducto((await params).slug);
  if (!p) return { title: 'Producto no encontrado' };
  // Una ficha agotada lleva noindex y, por coherencia, tampoco declara canonical.
  const url = p.disponible === false ? null : canonical(`/productos/${p.slug}`);
  const descripcion = p.descripcionSeo ?? p.descripcion;
  return {
    title: p.nombre,
    description: descripcion,
    ...(url ? { alternates: { canonical: url } } : {}),
    // Las fichas agotadas no entran al sitemap; tampoco se piden al buscador.
    ...(p.disponible === false ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      images: imagenesCompartir,
      title: `${p.nombre} | Casa de Jesús`,
      description: descripcion,
      ...(url ? { url } : {}),
    },
  };
}
export default async function Producto({ params }) {
  const p = obtenerProducto((await params).slug);
  if (!p) notFound();
  const credito = p.creditoImagen;
  const base = urlSitio();
  // Las migas usan solo nombres y direcciones reales; no incluyen precio ni disponibilidad.
  const migas = base && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: urlRuta(base, '/') },
      { '@type': 'ListItem', position: 2, name: 'Catálogo', item: urlRuta(base, '/catalogo') },
      {
        '@type': 'ListItem',
        position: 3,
        name: p.nombre,
        item: urlRuta(base, `/productos/${p.slug}`),
      },
    ],
  };
  return (
    <section className="seccion">
      {migas && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(migas).replace(/</g, '\\u003c') }}
        />
      )}
      <nav aria-label="Ruta de navegación" className="migas">
        <ol>
          <li>
            <Link href="/">Inicio</Link>
          </li>
          <li>
            <Link href="/catalogo">Catálogo</Link>
          </li>
          <li aria-current="page">{p.nombre}</li>
        </ol>
      </nav>
      <div className="detalle">
        <figure className="foto-referencia">
          <div className="detalle-imagen" style={{ backgroundColor: p.color }}>
            <img
              src={p.imagen}
              alt={p.alt}
              width="600"
              height="400"
              style={{ objectPosition: p.posicionImagen }}
            />
          </div>
          <figcaption id="credito-fotografia" className="credito-imagen" tabIndex={-1}>
            Fotografía de referencia de{' '}
            {credito.enlaceAutor ? (
              <a href={credito.enlaceAutor}>{credito.autor}</a>
            ) : (
              credito.autor
            )}{' '}
            · <a href={credito.fuente}>{credito.titulo}</a> · Licencia del WebP{' '}
            <a href={credito.urlLicencia}>{credito.licencia}</a>. {credito.cambios}{' '}
            {credito.nota} El encuadre puede variar según la pantalla.
          </figcaption>
        </figure>
        <div>
          <p className="sobrelinea">{p.categoria} · DEMOSTRACIÓN</p>
          <h1>{p.nombre}</h1>
          <p className="intro">{p.descripcion}</p>
          <p className="precio">{moneda(p.precio)}</p>
          <p>{p.presentacion}</p>
          <p className="nota">
            La fotografía, el precio y la disponibilidad forman parte de esta demostración.
          </p>
          {p.disponible === false ? (
            <p className="agotado">Agotado en esta demostración</p>
          ) : (
            <Agregar slug={p.slug} />
          )}
        </div>
      </div>
    </section>
  );
}
