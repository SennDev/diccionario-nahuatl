import test from 'node:test';
import assert from 'node:assert/strict';
import entradasJson from '../data/entradas.json';
import { LECCIONES_PRACTICA } from '../datos/leccionesPractica';
import {
  PROGRESO_INICIAL_PRACTICA,
  calcularResumenProgreso,
  marcarTarjetaEstado,
  registrarResultadoLeccion,
  validarRespuestaArmado,
} from './practicaNahuatl';
import type { EntradaDiccionario } from '../tipos/diccionario';

const CATALOGO = entradasJson as EntradaDiccionario[];

test('todas las lecciones de práctica apuntan a entradas reales existentes en entradas.json', () => {
  const ids = new Set(CATALOGO.map((e) => e.id));
  for (const leccion of LECCIONES_PRACTICA) {
    assert.ok(leccion.ejercicios.length >= 3);
    for (const ej of leccion.ejercicios) {
      assert.ok(
        ids.has(ej.entradaId),
        `Falta la entrada ${ej.entradaId} en entradas.json para el ejercicio ${ej.id}`,
      );
    }
  }
});

test('el progreso de tarjetas, lecciones y armado de palabras se calcula correctamente', () => {
  let progreso = marcarTarjetaEstado(PROGRESO_INICIAL_PRACTICA, '154-pialli', true);
  assert.deepEqual(progreso.tarjetasDominadas, ['154-pialli']);
  assert.deepEqual(progreso.tarjetasPorRepasar, []);

  progreso = marcarTarjetaEstado(progreso, '154-pialli', false);
  assert.deepEqual(progreso.tarjetasDominadas, []);
  assert.deepEqual(progreso.tarjetasPorRepasar, ['154-pialli']);

  progreso = registrarResultadoLeccion(progreso, LECCIONES_PRACTICA[0], 3, 4);
  assert.ok(progreso.leccionesCompletadas.includes(LECCIONES_PRACTICA[0].id));
  assert.equal(progreso.aciertosPorLeccion[LECCIONES_PRACTICA[0].id], 75);

  const resumen = calcularResumenProgreso(progreso, LECCIONES_PRACTICA);
  assert.equal(resumen.completadas, 1);
  assert.equal(resumen.totalLecciones, LECCIONES_PRACTICA.length);
  assert.equal(resumen.porcentajeGeneral, 25);

  assert.equal(validarRespuestaArmado('ni-', 'kochi', '-tok', 'nikochitok'), true);
  assert.equal(validarRespuestaArmado('mo-', 'yōllo', '', 'moyollo'), true);
  assert.equal(validarRespuestaArmado('ni-', 'kochi', '-z', 'nikochitok'), false);
});
