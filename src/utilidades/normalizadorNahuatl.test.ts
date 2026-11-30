import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizarOrtografiaNahuatl,
  normalizarEspanol,
  buscarEntradasLexicas,
} from './normalizadorNahuatl';
import type { EntradaLexica } from '../tipos/lexico';

const MUESTRA_ENTRADAS: EntradaLexica[] = [
  {
    id: '1-kwalli',
    termino: 'Kwalli',
    variantesOrtograficas: ['Cualli', 'Kuali'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoriaGramatical: 'Adjetivo',
    campoSemantico: 'Vida cotidiana y hogar',
    etiquetasOriginales: ['adjetivo', 'saludo'],
    definicion: 'Bueno, bien, correcto',
    raiz: 'kwal',
    desgloseMorfologico: [{ forma: 'kwal-', funcion: 'raiz', glosa: 'bueno' }, { forma: '-li', funcion: 'absolutivo', glosa: 'sufijo absolutivo' }],
    ejemplos: [{ nahuatl: 'Kwalli, tlasohkamati.', espanol: 'Bien, gracias.' }],
  },
  {
    id: '2-weyi',
    termino: 'Weyi',
    variantesOrtograficas: ['Huēyi', 'Hueyi'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoriaGramatical: 'Adjetivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['adjetivo'],
    definicion: 'Grande, extenso',
    raiz: 'weyi',
    desgloseMorfologico: [{ forma: 'weyi', funcion: 'raiz', glosa: 'grande' }],
    ejemplos: [{ nahuatl: 'Nochich weyi.', espanol: 'Mi perro es grande.' }],
  },
  {
    id: '3-tlahtolli',
    termino: 'Tlahtōlli',
    variantesOrtograficas: ["Tla'tolli", 'Tlatolli'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Parentesco y comunidad',
    etiquetasOriginales: ['sustantivo'],
    definicion: 'Palabra, lengua, idioma',
    raiz: 'tlahtōl',
    desgloseMorfologico: [
      { forma: 'tla-', funcion: 'prefijo', glosa: 'objeto indefinido' },
      { forma: 'htōl', funcion: 'raiz', glosa: 'hablar' },
      { forma: '-li', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [{ nahuatl: 'Nikmati nāwatl tlahtōlli.', espanol: 'Sé la lengua náhuatl.' }],
  },
  {
    id: '4-atl',
    termino: 'Ātl',
    variantesOrtograficas: ['Atl'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['sustantivo'],
    definicion: 'Agua',
    raiz: 'ā',
    desgloseMorfologico: [
      { forma: 'ā-', funcion: 'raiz', glosa: 'agua' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [{ nahuatl: 'Nikonīz ātl.', espanol: 'Beberé agua.' }],
  },
];

test('normaliza equivalencias hu/uh/w, cu/qu/kw/k, saltillo y acentos', () => {
  assert.equal(
    normalizarOrtografiaNahuatl('Cualli'),
    normalizarOrtografiaNahuatl('Kwalli'),
  );
  assert.equal(
    normalizarOrtografiaNahuatl('Huēyi'),
    normalizarOrtografiaNahuatl('Weyi'),
  );
  assert.equal(
    normalizarOrtografiaNahuatl('Quiahuitl'),
    normalizarOrtografiaNahuatl('Kiyawitl'),
  );
  assert.equal(
    normalizarOrtografiaNahuatl("Tla'tolli"),
    normalizarOrtografiaNahuatl('Tlahtōlli'),
  );
  assert.equal(
    normalizarOrtografiaNahuatl('Tlajtolli'),
    normalizarOrtografiaNahuatl('Tlahtōlli'),
  );
  assert.equal(
    normalizarOrtografiaNahuatl('Nāhuatl'),
    normalizarOrtografiaNahuatl('Nawatl'),
  );
});

test('normaliza español eliminando tildes y mayúsculas', () => {
  assert.equal(normalizarEspanol('Árbol y Corazón'), 'arbol y corazon');
});

test('búsqueda bidireccional encuentra resultados en náhuatl con ortografía alternativa y en español', () => {
  const porCualli = buscarEntradasLexicas(MUESTRA_ENTRADAS, 'cualli');
  assert.equal(porCualli.length, 1);
  assert.equal(porCualli[0].entrada.termino, 'Kwalli');

  const porHueyi = buscarEntradasLexicas(MUESTRA_ENTRADAS, 'hueyi');
  assert.equal(porHueyi.length, 1);
  assert.equal(porHueyi[0].entrada.termino, 'Weyi');

  const porSaltillo = buscarEntradasLexicas(MUESTRA_ENTRADAS, "tla'tolli");
  assert.equal(porSaltillo.length, 1);
  assert.equal(porSaltillo[0].entrada.termino, 'Tlahtōlli');

  const porEspanol = buscarEntradasLexicas(MUESTRA_ENTRADAS, 'idioma');
  assert.equal(porEspanol.length, 1);
  assert.equal(porEspanol[0].entrada.termino, 'Tlahtōlli');

  const porFiltroVariante = buscarEntradasLexicas(MUESTRA_ENTRADAS, '', {
    variante: 'Náhuatl Clásico',
  });
  assert.equal(porFiltroVariante.length, 1);
  assert.equal(porFiltroVariante[0].entrada.termino, 'Ātl');
});
