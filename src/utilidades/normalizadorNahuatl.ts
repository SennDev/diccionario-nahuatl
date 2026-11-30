import type {
  EntradaDiccionario,
  FiltrosDiccionario,
  ResultadoBusqueda,
} from '../tipos/diccionario';

const MARCADOR_CH = '\u0001';

/**
 * Normaliza texto en español para búsqueda sin sensibilidad a tildes ni mayúsculas.
 */
export function normalizarEspanol(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Normaliza la ortografía del náhuatl unificando variaciones regionales e históricas:
 * - Elimina macrones y acentos (ā, ē, ī, ō, á, é, í, ó, ú)
 * - Unifica hu/uh/gu/w -> w
 * - Unifica cu/qu/c/k según contexto vocálico
 * - Unifica tz -> ts, z/c(e,i) -> s, sh -> x
 * - Unifica saltillo (' / ’ / j / h) y opcionalmente lo relaja en clave flexible
 */
export function normalizarOrtografiaNahuatl(
  texto: string,
  relajarSaltillo = true,
): string {
  let resultado = texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’ʻʼ`´']/g, 'h')
    .replace(/[-.,;:¡!¿?"()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Proteger el dígrafo 'ch' antes de transformar 'c' y 'h'
  resultado = resultado.replace(/ch/g, MARCADOR_CH);

  // Dígrafos palatales y africados
  resultado = resultado.replace(/sh/g, 'x');
  resultado = resultado.replace(/tz/g, 'ts');

  // Equivalencias labiovelares y semivocales: hu / uh / gu -> w
  resultado = resultado.replace(/hu(?=[aeiou])/g, 'w');
  resultado = resultado.replace(/gu(?=[aeiou])/g, 'w');
  resultado = resultado.replace(/uh(?![aeiou])/g, 'w');

  // Labiovelar cu + vocal -> kw + vocal
  resultado = resultado.replace(/cu(?=[aeiou])/g, 'kw');

  // Velares: qu antes de e/i -> k; c antes de e/i -> s; c restante -> k
  resultado = resultado.replace(/qu(?=[ei])/g, 'k');
  resultado = resultado.replace(/qu(?=[aou])/g, 'kw');
  resultado = resultado.replace(/c(?=[ei])/g, 's');
  resultado = resultado.replace(/c/g, 'k');

  // Sibilante z -> s
  resultado = resultado.replace(/z/g, 's');

  // En variantes modernas (Huasteca/Puebla), j suele representar saltillo/aspiración (/h/)
  resultado = resultado.replace(/j/g, 'h');

  // Deslizadas epentéticas entre vocales: iy + V -> iV, uw + V -> uV
  resultado = resultado.replace(/([ie])y([aeou])/g, '$1$2');
  resultado = resultado.replace(/([uo])w([aeio])/g, '$1$2');

  // Doble ele geminada -> l simple en búsqueda tolerante (cualli <-> kuali)
  resultado = resultado.replace(/ll/g, 'l');

  if (relajarSaltillo) {
    resultado = resultado.replace(/h/g, '');
  }

  // Restaurar 'ch'
  resultado = resultado.replace(new RegExp(MARCADOR_CH, 'g'), 'ch');

  return resultado;
}

/**
 * Indica si la consulta contiene grafías con equivalencias ortográficas activas
 * para mostrar una nota informativa discreta al usuario.
 */
export function describirEquivalenciaOrtografica(consulta: string): string | null {
  const limpia = consulta.trim();
  if (limpia.length < 2) return null;

  const rasgos: string[] = [];
  if (/hu|uh|w/i.test(limpia)) rasgos.push('hu / uh / w');
  if (/cu|qu|kw|c(?=[aou])/i.test(limpia)) rasgos.push('cu / qu / kw / k');
  if (/['’hj]/i.test(limpia)) rasgos.push("saltillo (' / h / j)");
  if (/[āēīōáéíóú]/i.test(limpia)) rasgos.push('macrones y acentos');
  if (/tz|ts|z|c(?=[ei])/i.test(limpia)) rasgos.push('tz / ts y c / s / z');

  if (rasgos.length === 0) return null;
  return `Normalización ortográfica activa: ${rasgos.join(' · ')}`;
}

/**
 * Evalúa y ordena las entradas léxicas mediante búsqueda bidireccional (náhuatl <-> español),
 * raíces y ejemplos, combinada con filtros de variante, categoría, campo semántico,
 * estado de curaduría y familia por raíz.
 */
export function buscarEntradasLexicas(
  entradas: EntradaDiccionario[],
  consulta: string,
  filtros: FiltrosDiccionario = {},
): ResultadoBusqueda[] {
  const consultaNahuatlEstricta = normalizarOrtografiaNahuatl(consulta, false);
  const consultaNahuatlFlexible = normalizarOrtografiaNahuatl(consulta, true);
  const consultaEspanol = normalizarEspanol(consulta);
  const hayConsulta = consultaEspanol.length > 0;
  const raizFiltroNormalizada = filtros.raiz
    ? normalizarOrtografiaNahuatl(filtros.raiz, true)
    : '';

  const resultados: ResultadoBusqueda[] = [];

  for (const entrada of entradas) {
    if (filtros.variante && entrada.varianteDialectal !== filtros.variante) {
      continue;
    }
    if (filtros.categoria && entrada.categoria !== filtros.categoria) {
      continue;
    }
    if (filtros.campoSemantico && entrada.campoSemantico !== filtros.campoSemantico) {
      continue;
    }
    if (filtros.estadoCuraduria && entrada.estadoCuraduria !== filtros.estadoCuraduria) {
      continue;
    }
    if (filtros.soloSinRaiz && !entrada.raizPendiente) {
      continue;
    }
    if (raizFiltroNormalizada) {
      const raizEntrada = normalizarOrtografiaNahuatl(entrada.raiz, true);
      const desgloseRaices = entrada.desglose
        .filter((s) => s.funcion === 'raiz')
        .map((s) => normalizarOrtografiaNahuatl(s.forma, true));
      const coincideRaiz =
        (raizEntrada && raizEntrada === raizFiltroNormalizada) ||
        desgloseRaices.includes(raizFiltroNormalizada);
      if (!coincideRaiz) {
        continue;
      }
    }

    if (!hayConsulta) {
      resultados.push({
        entrada,
        puntaje: 1,
        tipoCoincidencia: 'exacta',
      });
      continue;
    }

    const terminoEstricta = normalizarOrtografiaNahuatl(entrada.palabraNahuatl, false);
    const terminoFlexible = normalizarOrtografiaNahuatl(entrada.palabraNahuatl, true);
    const raizFlexible = normalizarOrtografiaNahuatl(entrada.raiz, true);
    const variantesFlexibles = entrada.variantesOrtograficas.map((v) =>
      normalizarOrtografiaNahuatl(v, true),
    );
    const definicionNormalizada = normalizarEspanol(entrada.traduccionEspanol);
    const ejemplosNahuatl = entrada.ejemplos.map((ej) =>
      normalizarOrtografiaNahuatl(ej.nahuatl, true),
    );
    const ejemplosEspanol = entrada.ejemplos.map((ej) =>
      normalizarEspanol(ej.espanol),
    );

    let puntaje = 0;
    let tipoCoincidencia: ResultadoBusqueda['tipoCoincidencia'] = 'ejemplo';

    if (terminoEstricta === consultaNahuatlEstricta) {
      puntaje = 120;
      tipoCoincidencia = 'exacta';
    } else if (
      terminoFlexible === consultaNahuatlFlexible ||
      variantesFlexibles.includes(consultaNahuatlFlexible)
    ) {
      puntaje = 105;
      tipoCoincidencia = 'ortografica';
    } else if (definicionNormalizada === consultaEspanol) {
      puntaje = 100;
      tipoCoincidencia = 'espanol';
    } else if (raizFlexible && raizFlexible === consultaNahuatlFlexible) {
      puntaje = 92;
      tipoCoincidencia = 'raiz';
    } else if (terminoFlexible.startsWith(consultaNahuatlFlexible)) {
      puntaje = 85;
      tipoCoincidencia = 'ortografica';
    } else if (definicionNormalizada.startsWith(consultaEspanol)) {
      puntaje = 80;
      tipoCoincidencia = 'espanol';
    } else if (
      terminoFlexible.includes(consultaNahuatlFlexible) ||
      variantesFlexibles.some((v) => v.includes(consultaNahuatlFlexible))
    ) {
      puntaje = 68;
      tipoCoincidencia = 'ortografica';
    } else if (raizFlexible.length >= 2 && raizFlexible.includes(consultaNahuatlFlexible)) {
      puntaje = 64;
      tipoCoincidencia = 'raiz';
    } else if (definicionNormalizada.includes(consultaEspanol)) {
      puntaje = 60;
      tipoCoincidencia = 'espanol';
    } else if (
      ejemplosNahuatl.some((ej) => ej.includes(consultaNahuatlFlexible)) ||
      ejemplosEspanol.some((ej) => ej.includes(consultaEspanol))
    ) {
      puntaje = 35;
      tipoCoincidencia = 'ejemplo';
    }

    if (puntaje > 0) {
      resultados.push({
        entrada,
        puntaje,
        tipoCoincidencia,
      });
    }
  }

  if (!hayConsulta) {
    return resultados;
  }

  return resultados.sort((a, b) => {
    if (b.puntaje !== a.puntaje) return b.puntaje - a.puntaje;
    return a.entrada.palabraNahuatl.localeCompare(b.entrada.palabraNahuatl, 'es');
  });
}
