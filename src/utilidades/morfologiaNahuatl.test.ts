import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analizarPalabraNahuatl,
  construirPalabraNahuatl,
  extraerSustantivosParaConstructor,
  extraerVerbosParaConstructor,
} from './morfologiaNahuatl';
import entradasReales from '../data/entradas.json';
import type { EntradaDiccionario } from '../tipos/diccionario';

const ACERVO_REAL = entradasReales as EntradaDiccionario[];

test('analizador descompone palabras aglutinantes y vincula con entrada real', () => {
  const res1 = analizarPalabraNahuatl('nimitztlazohtla', ACERVO_REAL);
  assert.equal(res1.raizIdentificada, true);
  assert.deepEqual(
    res1.segmentos.map((s) => s.funcion),
    ['prefijo', 'prefijo', 'raiz'],
  );
  assert.equal(res1.segmentos[0].forma, 'ni-');
  assert.equal(res1.segmentos[1].forma, 'mitz-');
  assert.equal(res1.entradaRaiz?.palabraNahuatl, 'Tlazohtla');

  const res2 = analizarPalabraNahuatl('nikochitok', ACERVO_REAL);
  assert.equal(res2.raizIdentificada, true);
  assert.equal(res2.entradaRaiz?.palabraNahuatl, 'Kochi');
  assert.equal(res2.segmentos[0].forma, 'ni-');
  assert.equal(res2.segmentos[2].forma, '-tok');

  const res3 = analizarPalabraNahuatl('nokalli', ACERVO_REAL);
  assert.equal(res3.raizIdentificada, true);
  assert.equal(res3.segmentos[0].forma, 'no-');
});

test('constructor conectado al léxico real extrae verbos y sustantivos y ensambla formas', () => {
  const verbos = extraerVerbosParaConstructor(ACERVO_REAL);
  const sustantivos = extraerSustantivosParaConstructor(ACERVO_REAL);

  assert.ok(verbos.length > 10, 'Debe extraer múltiples verbos reales del catálogo');
  assert.ok(sustantivos.length > 15, 'Debe extraer múltiples sustantivos reales del catálogo');

  const tlazohtla = verbos.find((v) => v.palabraBase === 'Tlazohtla');
  assert.ok(tlazohtla, 'Debe incluir Tlazohtla desde el catálogo real');

  const kalli = sustantivos.find((s) => s.palabraBase === 'Kalli');
  assert.ok(kalli, 'Debe incluir Kalli desde el catálogo real');

  const verbal = construirPalabraNahuatl(
    {
      modo: 'verbal',
      sujetoId: 'ni',
      objetoId: 'mitz',
      raizId: tlazohtla.id,
      tiempoId: 'presente',
    },
    { verbos, sustantivos },
  );
  assert.equal(verbal.palabraResultante, 'nimitztlazohtla');
  assert.equal(verbal.traduccionConstruida, 'Yo te amo');
  assert.equal(verbal.entradaId, tlazohtla.entradaId);

  const nominal = construirPalabraNahuatl(
    {
      modo: 'nominal',
      poseedorId: 'no',
      sustantivoId: kalli.id,
      plural: false,
    },
    { verbos, sustantivos },
  );
  assert.equal(nominal.palabraResultante, 'nokal');
  assert.equal(nominal.traduccionConstruida, 'mi casa');
  assert.equal(nominal.entradaId, kalli.entradaId);
});
