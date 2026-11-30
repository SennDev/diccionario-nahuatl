import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizarOrtografiaNahuatl,
  normalizarEspanol,
  buscarEntradasLexicas,
} from './normalizadorNahuatl';
import type { EntradaDiccionario } from '../tipos/diccionario';

const MUESTRA_ENTRADAS: EntradaDiccionario[] = [
  {
    id: '1-kwalli',
    palabraNahuatl: 'Kwalli',
    variantesOrtograficas: ['Cualli', 'Kuali'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoria: 'Adjetivo',
    campoSemantico: 'Vida cotidiana y hogar',
    etiquetasOriginales: ['adjetivo', 'saludo'],
    traduccionEspanol: 'Bueno, bien, correcto',
    raiz: 'kwal',
    raizPendiente: false,
    desglose: [
      { forma: 'kwal-', funcion: 'raiz', glosa: 'bueno' },
      { forma: '-li', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'inferido',
    transcripcionAfi: '',
    ejemplos: [
      { nahuatl: 'Kwalli, tlasohkamati.', espanol: 'Bien, gracias.', origen: 'traduccion_complementaria' },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'inferido',
  },
  {
    id: '2-weyi',
    palabraNahuatl: 'Weyi',
    variantesOrtograficas: ['Huēyi', 'Hueyi'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoria: 'Adjetivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['adjetivo'],
    traduccionEspanol: 'Grande, extenso',
    raiz: 'weyi',
    raizPendiente: false,
    desglose: [{ forma: 'weyi', funcion: 'raiz', glosa: 'grande' }],
    origenDesglose: 'inferido',
    transcripcionAfi: '',
    ejemplos: [
      { nahuatl: 'Nochich weyi.', espanol: 'Mi perro es grande.', origen: 'traduccion_complementaria' },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'inferido',
  },
  {
    id: '3-tlahtolli',
    palabraNahuatl: 'Tlahtōlli',
    variantesOrtograficas: ["Tla'tolli", 'Tlatolli'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoria: 'Sustantivo',
    campoSemantico: 'Parentesco y comunidad',
    etiquetasOriginales: ['sustantivo'],
    traduccionEspanol: 'Palabra, lengua, idioma',
    raiz: 'tlahtōl',
    raizPendiente: false,
    desglose: [
      { forma: 'tla-', funcion: 'prefijo', glosa: 'objeto indefinido' },
      { forma: 'htōl', funcion: 'raiz', glosa: 'hablar' },
      { forma: '-li', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      { nahuatl: 'Nikmati nāwatl tlahtōlli.', espanol: 'Sé la lengua náhuatl.', origen: 'traduccion_complementaria' },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: '4-atl',
    palabraNahuatl: 'Ātl',
    variantesOrtograficas: ['Atl'],
    varianteDialectal: 'Náhuatl Clásico',
    categoria: 'Sustantivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['sustantivo'],
    traduccionEspanol: 'Agua',
    raiz: 'ā',
    raizPendiente: false,
    desglose: [
      { forma: 'ā-', funcion: 'raiz', glosa: 'agua' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      { nahuatl: 'Nikonīz ātl.', espanol: 'Beberé agua.', origen: 'curado_editorial' },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'verificado',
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

test('búsqueda bidireccional y filtros por variante, estado de curaduría y raíz', () => {
  const porCualli = buscarEntradasLexicas(MUESTRA_ENTRADAS, 'cualli');
  assert.equal(porCualli.length, 1);
  assert.equal(porCualli[0].entrada.palabraNahuatl, 'Kwalli');

  const porHueyi = buscarEntradasLexicas(MUESTRA_ENTRADAS, 'hueyi');
  assert.equal(porHueyi.length, 1);
  assert.equal(porHueyi[0].entrada.palabraNahuatl, 'Weyi');

  const porSaltillo = buscarEntradasLexicas(MUESTRA_ENTRADAS, "tla'tolli");
  assert.equal(porSaltillo.length, 1);
  assert.equal(porSaltillo[0].entrada.palabraNahuatl, 'Tlahtōlli');

  const porEspanol = buscarEntradasLexicas(MUESTRA_ENTRADAS, 'idioma');
  assert.equal(porEspanol.length, 1);
  assert.equal(porEspanol[0].entrada.palabraNahuatl, 'Tlahtōlli');

  const porFiltroVariante = buscarEntradasLexicas(MUESTRA_ENTRADAS, '', {
    variante: 'Náhuatl Clásico',
  });
  assert.equal(porFiltroVariante.length, 1);
  assert.equal(porFiltroVariante[0].entrada.palabraNahuatl, 'Ātl');

  const porFiltroEstado = buscarEntradasLexicas(MUESTRA_ENTRADAS, '', {
    estadoCuraduria: 'verificado',
  });
  assert.equal(porFiltroEstado.length, 1);
  assert.equal(porFiltroEstado[0].entrada.id, '4-atl');

  const porRaiz = buscarEntradasLexicas(MUESTRA_ENTRADAS, '', { raiz: 'kwal' });
  assert.equal(porRaiz.length, 1);
  assert.equal(porRaiz[0].entrada.palabraNahuatl, 'Kwalli');
});
