import Catalogo from '../../components/Catalogo';
import { productos } from '../../lib/productos';
import { canonical, imagenesCompartir } from '../../lib/sitio';
const titulo = 'Catálogo de pays y galletas';
const descripcion =
  'Consulta las fichas de pays de queso y limón y de galletas de mantequilla y avena. Los precios y la disponibilidad son de ejemplo.';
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
  return (
    <section className="seccion">
      <p className="sobrelinea">NUESTROS PRODUCTOS</p>
      <h1>{titulo}</h1>
      <p className="intro">
        Explora el catálogo de demostración. Los precios y la disponibilidad son de ejemplo.
      </p>
      <Catalogo productos={productos} />
    </section>
  );
}
