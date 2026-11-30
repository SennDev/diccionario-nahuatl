import test from 'node:test';
import assert from 'node:assert/strict';
import entradasJson from '../data/entradas.json';
import {
  auditarCatalogo,
  esUrlAudioValida,
  obtenerCognados,
  obtenerFamiliaPorRaiz,
  obtenerRaicesFrecuentes,
} from './auditoriaCatalogo';
import type { EntradaDiccionario } from '../tipos/diccionario';

const CATALOGO = entradasJson as EntradaDiccionario[];

test('el catálogo migrado conserva exactamente 243 entradas Huasteca y 14 comparativas sin cognados rotos', () => {
  const reporte = auditarCatalogo(CATALOGO);

  assert.equal(reporte.totalEntradas, 257);
  assert.equal(reporte.porVariante['Náhuatl de la Huasteca'], 243);
  assert.equal(reporte.porVariante['Náhuatl Clásico'], 8);
  assert.equal(reporte.porVariante['Sierra Norte de Puebla'], 6);
  assert.equal(reporte.entradasSinRaizExplicita.length, 27);
  assert.equal(reporte.desglosesCurados, 14);
  assert.equal(reporte.desglosesInferidos, 243);
  assert.equal(reporte.referenciasCognadosRotas.length, 0);
});

test('auditarCatalogo detecta referencias rotas entre cognados', () => {
  const copia = structuredClone(CATALOGO.slice(0, 2));
  copia[0].cognados = ['id-inexistente-999'];

  const reporte = auditarCatalogo(copia);
  assert.equal(reporte.referenciasCognadosRotas.length, 1);
  assert.equal(reporte.referenciasCognadosRotas[0].cognadoFaltanteId, 'id-inexistente-999');
});

test('familias léxicas y cognados resuelven enlaces cruzados reales', () => {
  const kalli = CATALOGO.find((e) => e.palabraNahuatl === 'Kalli');
  assert.ok(kalli);

  const familiaKal = obtenerFamiliaPorRaiz(CATALOGO, kalli.raiz, kalli.id, kalli.categoria);
  assert.ok(familiaKal.some((e) => e.palabraNahuatl === 'Kalit'));

  const cognadosKalli = obtenerCognados(kalli, CATALOGO);
  assert.ok(cognadosKalli.some((e) => e.palabraNahuatl === 'Kalit'));

  const raices = obtenerRaicesFrecuentes(CATALOGO, 6);
  assert.ok(raices.length >= 4);
  assert.ok(raices.some((r) => r.raizNormalizada === 'kwal'));
});

test('esUrlAudioValida rechaza cadenas vacías o inválidas y acepta URLs válidas', () => {
  assert.equal(esUrlAudioValida(''), false);
  assert.equal(esUrlAudioValida('pendiente'), false);
  assert.equal(esUrlAudioValida('https://ejemplo.org/audio/kalli.mp3'), true);
  assert.equal(esUrlAudioValida('/audios/kalli.ogg'), true);
});
