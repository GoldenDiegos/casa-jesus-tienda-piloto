import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const codigo = await readFile(new URL('../lib/sitio.js', import.meta.url), 'utf8');
const { urlPublica, canonical, urlRuta, urlSitio } = await import(
  `data:text/javascript;base64,${Buffer.from(codigo).toString('base64')}`
);
// Las pruebas fijan su propio entorno; se limpian las variables que trae el job de publicación.
for (const clave of [
  'CASA_JESUS_STATIC',
  'CATALOGO_VALIDADO',
  'INDEXAR_DEMO',
  'NEXT_PUBLIC_BASE_PATH',
  'SITE_URL',
  'SITIO_DEMO_URL',
]) {
  delete process.env[clave];
}
test('requiere catálogo validado y dominio HTTPS antes de construir URL públicas', () => {
  const originalUrl = process.env.SITE_URL,
    originalFlag = process.env.CATALOGO_VALIDADO,
    originalStatic = process.env.CASA_JESUS_STATIC;
  try {
    delete process.env.CASA_JESUS_STATIC;
    delete process.env.SITE_URL;
    delete process.env.CATALOGO_VALIDADO;
    assert.equal(urlPublica(), null);
    process.env.SITE_URL = 'https://ejemplo.invalid';
    assert.equal(urlPublica(), null);
    process.env.CATALOGO_VALIDADO = 'true';
    assert.equal(canonical('/catalogo'), 'https://ejemplo.invalid/catalogo');
    for (const valor of [
      'http://ejemplo.invalid',
      'https://user:pass@ejemplo.invalid',
      'https://ejemplo.invalid/carpeta',
      'dato-invalido',
    ]) {
      process.env.SITE_URL = valor;
      assert.equal(urlPublica(), null);
    }
  } finally {
    if (originalUrl === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = originalUrl;
    if (originalFlag === undefined) delete process.env.CATALOGO_VALIDADO;
    else process.env.CATALOGO_VALIDADO = originalFlag;
    if (originalStatic === undefined) delete process.env.CASA_JESUS_STATIC;
    else process.env.CASA_JESUS_STATIC = originalStatic;
  }
});

test('la exportacion estatica conserva noindex aun con catalogo validado', () => {
  const previo = { ...process.env };
  try {
    process.env.CASA_JESUS_STATIC = '1';
    process.env.CATALOGO_VALIDADO = 'true';
    process.env.SITE_URL = 'https://ejemplo.invalid';
    assert.equal(urlPublica(), null);
    assert.equal(canonical('/catalogo'), undefined);
  } finally {
    process.env = previo;
  }
});

test('la canonical y la URL pública incluyen la subruta publicada', () => {
  const previo = { ...process.env };
  try {
    delete process.env.CASA_JESUS_STATIC;
    process.env.CATALOGO_VALIDADO = 'true';
    process.env.SITE_URL = 'https://ejemplo.invalid';
    process.env.NEXT_PUBLIC_BASE_PATH = '/tienda';
    assert.equal(urlPublica(), 'https://ejemplo.invalid/tienda');
    assert.equal(urlSitio(), 'https://ejemplo.invalid/tienda');
    assert.equal(canonical('/'), 'https://ejemplo.invalid/tienda');
    assert.equal(canonical('/catalogo'), 'https://ejemplo.invalid/tienda/catalogo');
  } finally {
    process.env = previo;
  }
});

test('la URL de demostración admite HTTPS y una subruta de exportación válida', () => {
  const previo = { ...process.env };
  try {
    process.env.CASA_JESUS_STATIC = '1';
    process.env.CATALOGO_VALIDADO = 'true';
    process.env.SITE_URL = 'https://tienda.example.invalid';
    process.env.SITIO_DEMO_URL = 'https://demo.example.invalid:8443/tienda/demo-1/';
    assert.equal(urlSitio(), 'https://demo.example.invalid:8443/tienda/demo-1');
    assert.equal(urlRuta(urlSitio(), '/'), 'https://demo.example.invalid:8443/tienda/demo-1/');
    assert.equal(urlRuta(urlSitio(), '/catalogo'), 'https://demo.example.invalid:8443/tienda/demo-1/catalogo/');
    assert.equal(urlPublica(), null);
    assert.equal(canonical('/catalogo'), undefined);

    process.env.SITIO_DEMO_URL = 'https://demo.example.invalid/';
    assert.equal(urlSitio(), 'https://demo.example.invalid');

    delete process.env.CASA_JESUS_STATIC;
    assert.equal(urlSitio(), 'https://tienda.example.invalid');
  } finally {
    process.env = previo;
  }
});

test('la URL de demostración rechaza credenciales, sufijos y caracteres inseguros', () => {
  const previo = { ...process.env };
  try {
    process.env.CASA_JESUS_STATIC = '1';
    delete process.env.SITIO_DEMO_URL;
    assert.equal(urlSitio(), null);
    for (const valor of [
      'http://demo.example.invalid/tienda',
      'https:///demo.example.invalid/tienda',
      'https://user:pass@demo.example.invalid/tienda',
      'https://demo.example.invalid/tienda?',
      'https://demo.example.invalid/tienda#',
      'https://demo.example.invalid/tienda/../otra',
      'https://demo.example.invalid/tienda%2Fotra',
      'https://demo.example.invalid/tienda</script>',
      'https://demo.example.invalid/tienda\n',
      'https://demo.example.invalid:99999/tienda',
    ]) {
      process.env.SITIO_DEMO_URL = valor;
      assert.equal(urlSitio(), null, valor);
    }
  } finally {
    process.env = previo;
  }
});

test('INDEXAR_DEMO publica la exportación estática con URL HTTPS y subruta', () => {
  const previo = { ...process.env };
  try {
    process.env.CASA_JESUS_STATIC = '1';
    delete process.env.CATALOGO_VALIDADO;
    process.env.NEXT_PUBLIC_BASE_PATH = '/tienda';
    process.env.INDEXAR_DEMO = 'true';
    delete process.env.SITE_URL;
    assert.equal(urlPublica(), null);
    process.env.SITE_URL = 'http://ejemplo.invalid';
    assert.equal(urlPublica(), null);
    process.env.SITE_URL = 'https://ejemplo.invalid';
    assert.equal(urlPublica(), 'https://ejemplo.invalid/tienda');
    assert.equal(canonical('/'), 'https://ejemplo.invalid/tienda/');
    assert.equal(canonical('/catalogo'), 'https://ejemplo.invalid/tienda/catalogo/');
    process.env.INDEXAR_DEMO = 'false';
    assert.equal(urlPublica(), null);
  } finally {
    process.env = previo;
  }
});
