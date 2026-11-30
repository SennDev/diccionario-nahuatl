import type {
  EntradaDiccionario,
  EstadoCuraduria,
  ReporteAuditoriaCatalogo,
} from '../tipos/diccionario';
import { normalizarOrtografiaNahuatl } from './normalizadorNahuatl';

const AFIJOS_HOMOFONOS = new Set(['in', 'mo', 'no', 'to', 'te', 'ni', 'ti', 'an']);

/**
 * Audita el catálogo léxico completo para detectar campos faltantes,
 * diferenciar desgloses curados frente a inferidos, contabilizar ejemplos
 * complementarios o pendientes y detectar referencias rotas entre cognados.
 */
export function auditarCatalogo(
  entradas: EntradaDiccionario[],
): ReporteAuditoriaCatalogo {
  const mapaPorId = new Map(entradas.map((e) => [e.id, e]));

  const porVariante: Record<string, number> = {};
  const porEstadoCuraduria: Record<EstadoCuraduria, number> = {
    verificado: 0,
    curado: 0,
    inferido: 0,
    pendiente_validacion: 0,
  };

  const entradasSinRaizExplicita: ReporteAuditoriaCatalogo['entradasSinRaizExplicita'] = [];
  const ejemplosPendientesOComplementarios: ReporteAuditoriaCatalogo['ejemplosPendientesOComplementarios'] = [];
  const referenciasCognadosRotas: ReporteAuditoriaCatalogo['referenciasCognadosRotas'] = [];

  let desglosesCurados = 0;
  let desglosesInferidos = 0;
  let notasPendientes = 0;
  let entradasConAudio = 0;

  for (const entrada of entradas) {
    porVariante[entrada.varianteDialectal] =
      (porVariante[entrada.varianteDialectal] ?? 0) + 1;
    porEstadoCuraduria[entrada.estadoCuraduria] =
      (porEstadoCuraduria[entrada.estadoCuraduria] ?? 0) + 1;

    if (entrada.raizPendiente || !entrada.raiz.trim()) {
      entradasSinRaizExplicita.push({
        id: entrada.id,
        palabraNahuatl: entrada.palabraNahuatl,
        varianteDialectal: entrada.varianteDialectal,
      });
    }

    if (entrada.origenDesglose === 'curado') {
      desglosesCurados += 1;
    } else {
      desglosesInferidos += 1;
    }

    const ejemploNoVerificado = entrada.ejemplos.find(
      (ej) =>
        ej.origen === 'pendiente_validacion' ||
        ej.origen === 'traduccion_complementaria',
    );
    if (ejemploNoVerificado) {
      ejemplosPendientesOComplementarios.push({
        id: entrada.id,
        palabraNahuatl: entrada.palabraNahuatl,
        origen: ejemploNoVerificado.origen,
      });
    }

    if (
      !entrada.notaCultural.trim() ||
      entrada.origenNotaCultural === 'pendiente_validacion'
    ) {
      notasPendientes += 1;
    }

    if (esUrlAudioValida(entrada.audioUrl) || esUrlAudioValida(entrada.audioEjemploUrl)) {
      entradasConAudio += 1;
    }

    for (const cognadoId of entrada.cognados) {
      if (!mapaPorId.has(cognadoId)) {
        referenciasCognadosRotas.push({
          entradaId: entrada.id,
          palabraNahuatl: entrada.palabraNahuatl,
          cognadoFaltanteId: cognadoId,
        });
      }
    }
  }

  return {
    totalEntradas: entradas.length,
    porVariante,
    porEstadoCuraduria,
    entradasSinRaizExplicita,
    desglosesCurados,
    desglosesInferidos,
    ejemplosPendientesOComplementarios,
    notasPendientes,
    entradasConAudio,
    referenciasCognadosRotas,
  };
}

/**
 * Devuelve las entradas que comparten una misma raíz léxica normalizada.
 */
export function obtenerFamiliaPorRaiz(
  entradas: EntradaDiccionario[],
  raiz: string,
  excluirId?: string,
  categoriaBase?: EntradaDiccionario['categoria'],
): EntradaDiccionario[] {
  const raizNorm = normalizarOrtografiaNahuatl(raiz, true);
  if (!raizNorm) return [];

  const esAfijoHomofono = AFIJOS_HOMOFONOS.has(raizNorm);

  return entradas.filter((entrada) => {
    if (excluirId && entrada.id === excluirId) return false;
    if (entrada.raizPendiente || !entrada.raiz.trim()) return false;

    if (esAfijoHomofono && categoriaBase) {
      const baseEsMorfema = categoriaBase === 'Morfema' || categoriaBase === 'Pronombre';
      const candEsMorfema =
        entrada.categoria === 'Morfema' || entrada.categoria === 'Pronombre';
      if (baseEsMorfema !== candEsMorfema) return false;
    }

    const raizEntrada = normalizarOrtografiaNahuatl(entrada.raiz, true);
    if (raizEntrada === raizNorm) return true;

    return entrada.desglose.some(
      (seg) =>
        seg.funcion === 'raiz' &&
        normalizarOrtografiaNahuatl(seg.forma, true) === raizNorm,
    );
  });
}

/**
 * Resuelve los cognados de otras variantes dialectales vinculados a una entrada.
 */
export function obtenerCognados(
  entrada: EntradaDiccionario,
  entradas: EntradaDiccionario[],
): EntradaDiccionario[] {
  if (entrada.cognados.length === 0) return [];
  const mapa = new Map(entradas.map((e) => [e.id, e]));
  return entrada.cognados
    .map((id) => mapa.get(id))
    .filter((item): item is EntradaDiccionario => Boolean(item));
}

/**
 * Calcula las raíces léxicas más productivas del acervo para la portada y exploración.
 */
export function obtenerRaicesFrecuentes(
  entradas: EntradaDiccionario[],
  limite = 8,
): { raiz: string; raizNormalizada: string; total: number; ejemplos: string[] }[] {
  const grupos = new Map<
    string,
    { raiz: string; palabras: Set<string>; total: number }
  >();

  for (const entrada of entradas) {
    if (entrada.raizPendiente || !entrada.raiz.trim()) continue;
    if (entrada.categoria === 'Morfema' || entrada.categoria === 'Partícula') continue;

    const norm = normalizarOrtografiaNahuatl(entrada.raiz, true);
    if (!norm || AFIJOS_HOMOFONOS.has(norm)) continue;

    const existente = grupos.get(norm);
    if (existente) {
      existente.total += 1;
      existente.palabras.add(entrada.palabraNahuatl);
    } else {
      grupos.set(norm, {
        raiz: entrada.raiz.replace(/^-|-$/g, ''),
        palabras: new Set([entrada.palabraNahuatl]),
        total: 1,
      });
    }
  }

  return [...grupos.entries()]
    .filter(([, g]) => g.total >= 2)
    .sort((a, b) => b[1].total - a[1].total || a[1].raiz.localeCompare(b[1].raiz, 'es'))
    .slice(0, limite)
    .map(([raizNormalizada, g]) => ({
      raiz: g.raiz,
      raizNormalizada,
      total: g.total,
      ejemplos: [...g.palabras].slice(0, 3),
    }));
}

/**
 * Comprueba si una URL de audio tiene formato válido para reproducirse en <audio>.
 */
export function esUrlAudioValida(url?: string): boolean {
  if (!url) return false;
  const limpia = url.trim();
  if (!limpia) return false;
  return /^(https?:\/\/|\/|\.{1,2}\/|data:audio\/)/i.test(limpia);
}
