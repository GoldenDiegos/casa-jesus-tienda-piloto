import { readFile, access } from 'node:fs/promises';
import { join, resolve, relative, isAbsolute } from 'node:path';

const argumento = process.argv[2];
if (!argumento) {
  console.error('Uso: node scripts/verificar-exportacion.mjs <carpeta-exportada> [subruta]');
  process.exit(1);
}
const raiz = resolve(argumento);
const basePath = process.argv[3] || '';
if (basePath && !/^\/(?:[A-Za-z0-9_-]+)(?:\/[A-Za-z0-9_-]+)*$/.test(basePath))
  throw new Error('Subruta invalida');
const rutas = [
  '/',
  '/catalogo/',
  '/productos/pay-de-queso/',
  '/productos/pay-de-limon/',
  '/productos/galletas-de-mantequilla/',
  '/productos/galletas-de-avena/',
  '/productos/pay-de-manzana/',
  '/productos/galletas-con-chispas-de-chocolate/',
  '/carrito/',
  '/checkout/',
  '/donar/',
];
// Con INDEXAR_DEMO=true la demostración publica inicio, catálogo y fichas disponibles;
// carrito, cierre, donativo y fichas agotadas siguen con noindex.
const indexar = process.env.INDEXAR_DEMO === 'true';
const sinIndice = new Set([
  '/carrito/',
  '/checkout/',
  '/donar/',
  '/productos/galletas-de-avena/',
]);
const indexables = indexar ? rutas.filter((r) => !sinIndice.has(r)) : [];
let errores = 0;
for (const ruta of rutas) {
  try {
    const archivo = join(raiz, ruta, 'index.html');
    const html = await readFile(archivo, 'utf8');
    const esperado = indexables.includes(ruta) ? 'index' : 'noindex';
    if (!new RegExp(`<meta name="robots" content="${esperado},\\s*follow"`, 'i').test(html))
      throw new Error(`Se esperaba ${esperado}, follow`);
    const iconos = [...html.matchAll(/<link\s+rel="icon"\s+href="([^"?#]+)(?:[?#][^"]*)?"/gi)];
    if (!iconos.some(([, direccion]) => direccion === `${basePath}/icon.svg`))
      throw new Error('Falta el enlace al icono del sitio en la subruta esperada');
    const direcciones = [...html.matchAll(/(?:src|href)="(\/[^"?#]*)"/g)].map((m) => m[1]);
    for (const direccion of direcciones) {
      if (basePath && !direccion.startsWith(basePath + '/'))
        throw new Error('Ruta sin subruta: ' + direccion);
    }
    const recursos = direcciones.filter(
      (x) => x.includes('/_next/static/') || x.includes('/imagenes/') ||
        x === `${basePath}/icon.svg` || x === `${basePath}/favicon.ico`,
    );
    for (const direccion of direcciones.filter((x) => !recursos.includes(x))) {
      await access(join(raiz, direccion.slice(basePath.length), 'index.html'));
    }
    if (!recursos.some((x) => x.startsWith(`${basePath}/_next/static/`)))
      throw new Error('No se encontraron recursos de Next.js');
    for (const recurso of new Set(recursos)) {
      const destino = resolve(raiz, `.${recurso.slice(basePath.length)}`);
      const subruta = relative(raiz, destino);
      if (subruta.startsWith('..') || isAbsolute(subruta))
        throw new Error('Ruta de recurso fuera de la exportación');
      await access(destino);
    }
    console.log(`OK ${ruta}: HTML, robots correcto y ${new Set(recursos).size} recursos locales presentes`);
  } catch (error) {
    errores++;
    console.error(`ERROR ${ruta}: ${error.message}`);
  }
}
try {
  await access(join(raiz, '.nojekyll'));
  const sitemap = await readFile(join(raiz, 'sitemap.xml'), 'utf8');
  const ubicaciones = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => new URL(m[1]).pathname);
  const esperadas = indexables.map((r) => `${basePath}${r}`).sort();
  if (JSON.stringify(ubicaciones.sort()) !== JSON.stringify(esperadas))
    throw new Error(`El sitemap no coincide con las páginas indexables (${ubicaciones.length} de ${esperadas.length})`);
  console.log(`OK sitemap.xml: ${ubicaciones.length} URL, solo páginas indexables`);
} catch (error) {
  errores++;
  console.error(`ERROR sitemap.xml: ${error.message}`);
}
try {
  await access(join(raiz, 'icon.svg'));
  const favicon = await readFile(join(raiz, 'favicon.ico'));
  if (favicon.length < 22 || favicon.readUInt32LE(0) !== 0x00010000)
    throw new Error('Formato ICO inválido');
  console.log('OK icon.svg y favicon.ico: iconos presentes en la exportación');
} catch (error) {
  errores++;
  console.error(`ERROR iconos del sitio: ${error.message}`);
}
if (errores) {
  console.error(`Revisión incompleta: ${errores} error(es).`);
  process.exitCode = 1;
} else
  console.log(
    'Estructura de exportación revisada; aún requiere prueba visual y aprobación antes de publicar.',
  );
