import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analizarPalabraNahuatl,
  construirPalabraNahuatl,
} from './morfologiaNahuatl';
import type { EntradaLexica } from '../tipos/lexico';

const ACERVO_PRUEBA: EntradaLexica[] = [
  {
    id: 'tlazohtla',
    termino: 'Tlazohtla',
    variantesOrtograficas: ['Tlasohtla'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoriaGramatical: 'Verbo',
    campoSemantico: 'Parentesco y comunidad',
    etiquetasOriginales: ['verbo'],
    definicion: 'Amar, querer',
    raiz: 'tlazohtla',
    desgloseMorfologico: [{ forma: 'tlazohtla', funcion: 'raiz', glosa: 'amar' }],
    ejemplos: [{ nahuatl: 'Nimitztlazohtla.', espanol: 'Te amo.' }],
  },
  {
    id: 'kalli',
    termino: 'Kalli',
    variantesOrtograficas: ['Calli'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Vida cotidiana y hogar',
    etiquetasOriginales: ['sustantivo'],
    definicion: 'Casa',
    raiz: 'kal',
    desgloseMorfologico: [
      { forma: 'kal', funcion: 'raiz', glosa: 'casa' },
      { forma: '-li', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [{ nahuatl: 'Niyaz kalko.', espanol: 'Iré a casa.' }],
  },
  {
    id: 'kochi',
    termino: 'Kochi',
    variantesOrtograficas: ['Cochi'],
    varianteDialectal: 'Náhuatl de la Huasteca',
    categoriaGramatical: 'Verbo',
    campoSemantico: 'Acciones y movimiento',
    etiquetasOriginales: ['verbo'],
    definicion: 'Dormir',
    raiz: 'kochi',
    desgloseMorfologico: [{ forma: 'kochi', funcion: 'raiz', glosa: 'dormir' }],
    ejemplos: [{ nahuatl: 'Nokone kochi.', espanol: 'Mi hijo duerme.' }],
  },
];

test('analizador descompone palabras aglutinantes con prefijos, raíz y sufijos', () => {
  const res1 = analizarPalabraNahuatl('nimitztlazohtla', ACERVO_PRUEBA);
  assert.equal(res1.raizIdentificada, true);
  assert.deepEqual(
    res1.segmentos.map((s) => s.funcion),
    ['prefijo', 'prefijo', 'raiz'],
  );
  assert.equal(res1.segmentos[0].forma, 'ni-');
  assert.equal(res1.segmentos[1].forma, 'mitz-');
  assert.equal(res1.segmentos[2].forma, 'tlazohtla');

  const res2 = analizarPalabraNahuatl('nikochitok', ACERVO_PRUEBA);
  assert.equal(res2.raizIdentificada, true);
  assert.deepEqual(
    res2.segmentos.map((s) => s.forma),
    ['ni-', 'kochi', '-tok'],
  );

  const res3 = analizarPalabraNahuatl('nokalli', ACERVO_PRUEBA);
  assert.equal(res3.raizIdentificada, true);
  assert.equal(res3.segmentos[0].forma, 'no-');
});

test('constructor ensambla formas verbales y nominales posesivas correctamente', () => {
  const verbal = construirPalabraNahuatl({
    modo: 'verbal',
    sujetoId: 'ni',
    objetoId: 'mitz',
    raizId: 'tlazohtla',
    tiempoId: 'presente',
  });
  assert.equal(verbal.palabraResultante, 'nimitztlazohtla');
  assert.equal(verbal.traduccionConstruida, 'Yo te amo');

  const nominal = construirPalabraNahuatl({
    modo: 'nominal',
    poseedorId: 'no',
    sustantivoId: 'kalli',
    plural: false,
  });
  assert.equal(nominal.palabraResultante, 'nokal');
  assert.equal(nominal.traduccionConstruida, 'mi casa');
});
