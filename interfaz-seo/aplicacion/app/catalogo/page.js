import Catalogo from '../../components/Catalogo';
import { productos } from '../../lib/productos';
import { canonical, imagenesCompartir, urlRuta, urlSitio } from '../../lib/sitio';
const titulo = 'Catálogo de pays y galletas';
const descripcion =
  'Explora seis fichas de pays y galletas, desde pay de manzana hasta galletas con chispas de chocolate. Precios y disponibilidad de ejemplo.';
export function generateMetadata() {
  const url = canonical('/catalogo');
  return {
    title: titulo,
    description: descripcion,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      images: imagenesCompartir,
      title: `${titulo} | Casa de Jesús`,
      description: descripcion,
      ...(url ? { url } : {}),
    },
  };
}
export default function Page() {
  const base = urlSitio();
  const migas = base && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: urlRuta(base, '/') },
      { '@type': 'ListItem', position: 2, name: 'Catálogo', item: urlRuta(base, '/catalogo') },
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
      <p className="sobrelinea">NUESTROS PRODUCTOS</p>
      <h1>{titulo}</h1>
      <p className="intro">
        Explora el catálogo de demostración. Los precios y la disponibilidad son de ejemplo.
      </p>
      <Catalogo productos={productos} />
    </section>
  );
}
