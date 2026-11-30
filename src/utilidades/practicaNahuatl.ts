import type {
  LeccionPractica,
  ProgresoPracticaLocal,
} from '../tipos/diccionario';

export const PROGRESO_INICIAL_PRACTICA: ProgresoPracticaLocal = {
  leccionesCompletadas: [],
  tarjetasDominadas: [],
  tarjetasPorRepasar: [],
  aciertosPorLeccion: {},
};

/**
 * Registra el estado de dominio de una tarjeta de vocabulario (repaso activo).
 */
export function marcarTarjetaEstado(
  progreso: ProgresoPracticaLocal,
  entradaId: string,
  dominada: boolean,
): ProgresoPracticaLocal {
  const dominadas = new Set(progreso.tarjetasDominadas);
  const porRepasar = new Set(progreso.tarjetasPorRepasar);

  if (dominada) {
    dominadas.add(entradaId);
    porRepasar.delete(entradaId);
  } else {
    porRepasar.add(entradaId);
    dominadas.delete(entradaId);
  }

  return {
    ...progreso,
    tarjetasDominadas: [...dominadas],
    tarjetasPorRepasar: [...porRepasar],
  };
}

/**
 * Registra el cierre de una lección guardando el mejor puntaje de aciertos
 * y marcándola como completada si supera el umbral mínimo (60 %).
 */
export function registrarResultadoLeccion(
  progreso: ProgresoPracticaLocal,
  leccion: LeccionPractica,
  aciertos: number,
  totalEvaluables: number,
): ProgresoPracticaLocal {
  const porcentaje =
    totalEvaluables > 0 ? Math.round((aciertos / totalEvaluables) * 100) : 100;

  const completadas = new Set(progreso.leccionesCompletadas);
  if (porcentaje >= 60) {
    completadas.add(leccion.id);
  }

  const previo = progreso.aciertosPorLeccion[leccion.id] ?? 0;

  return {
    ...progreso,
    leccionesCompletadas: [...completadas],
    aciertosPorLeccion: {
      ...progreso.aciertosPorLeccion,
      [leccion.id]: Math.max(previo, porcentaje),
    },
  };
}

/**
 * Normaliza una respuesta escrita o ensamblada para compararla de forma justa.
 */
export function validarRespuestaArmado(
  prefijo: string,
  raiz: string,
  sufijo: string,
  esperada: string,
): boolean {
  const limpiar = (v: string) =>
    v
      .trim()
      .toLowerCase()
      .replace(/ø-/g, '')
      .replace(/-/g, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const formada = `${limpiar(prefijo)}${limpiar(raiz)}${limpiar(sufijo)}`;
  return formada === limpiar(esperada);
}

/**
 * Calcula un resumen de avance general a partir de las lecciones disponibles.
 */
export function calcularResumenProgreso(
  progreso: ProgresoPracticaLocal,
  lecciones: LeccionPractica[],
): {
  completadas: number;
  totalLecciones: number;
  porcentajeGeneral: number;
  tarjetasDominadas: number;
  tarjetasPorRepasar: number;
} {
  const totalLecciones = lecciones.length;
  const completadas = lecciones.filter((l) =>
    progreso.leccionesCompletadas.includes(l.id),
  ).length;
  const porcentajeGeneral =
    totalLecciones > 0 ? Math.round((completadas / totalLecciones) * 100) : 0;

  return {
    completadas,
    totalLecciones,
    porcentajeGeneral,
    tarjetasDominadas: progreso.tarjetasDominadas.length,
    tarjetasPorRepasar: progreso.tarjetasPorRepasar.length,
  };
}
