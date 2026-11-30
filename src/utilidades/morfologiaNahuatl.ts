import type {
  EntradaDiccionario,
  PalabraConstruida,
  PiezaConstructor,
  ResultadoAnalisisMorfologico,
  SegmentoMorfologico,
  SeleccionConstructor,
} from '../tipos/diccionario';
import { normalizarOrtografiaNahuatl } from './normalizadorNahuatl';

export interface RaizVerbalConstructor extends PiezaConstructor {
  transitivo: boolean;
  traduccionInfinitivo: string;
  palabraBase?: string;
}

export interface SustantivoConstructor extends PiezaConstructor {
  absolutivo: string;
  raizNominal: string;
  traduccion: string;
  palabraBase?: string;
}

// --- Inventario curado de afijos flexivos para el Constructor Morfológico ---

export const PREFIJOS_SUJETO: PiezaConstructor[] = [
  { id: 'ni', forma: 'ni-', glosa: '1ª sg. (yo)', descripcion: 'Sujeto singular: yo' },
  { id: 'ti', forma: 'ti-', glosa: '2ª sg. (tú)', descripcion: 'Sujeto singular: tú' },
  { id: 'cero', forma: 'Ø-', glosa: '3ª sg. (él/ella)', descripcion: 'Sujeto sin prefijo explícito' },
  { id: 'ti-pl', forma: 'ti-', glosa: '1ª pl. (nosotros)', descripcion: 'Sujeto plural (requiere -h final)' },
  { id: 'an', forma: 'an-', glosa: '2ª pl. (ustedes)', descripcion: 'Sujeto plural (requiere -h final)' },
];

export const PREFIJOS_OBJETO_VERBAL: PiezaConstructor[] = [
  { id: 'ninguno', forma: '', glosa: 'sin objeto', descripcion: 'Uso intransitivo o sin marca' },
  { id: 'ki', forma: 'k(i)-', glosa: '3ª sg. obj. (lo/la)', descripcion: 'Objeto específico singular' },
  { id: 'kin', forma: 'kin-', glosa: '3ª pl. obj. (los/las)', descripcion: 'Objeto específico plural' },
  { id: 'mitz', forma: 'mitz-', glosa: '2ª sg. obj. (te)', descripcion: 'Objeto directo: a ti' },
  { id: 'nech', forma: 'nēch-', glosa: '1ª sg. obj. (me)', descripcion: 'Objeto directo: a mí' },
  { id: 'tla', forma: 'tla-', glosa: 'obj. inanimado (algo)', descripcion: 'Objeto indefinido no humano' },
  { id: 'mo', forma: 'mo-', glosa: 'reflexivo (se)', descripcion: 'Acción que recae en el sujeto' },
];

export const TIEMPOS_VERBALES: PiezaConstructor[] = [
  { id: 'presente', forma: '', glosa: 'presente', descripcion: 'Acción habitual o actual' },
  { id: 'progresivo', forma: '-tok', glosa: 'progresivo (estar -ando)', descripcion: 'Acción en curso' },
  { id: 'futuro', forma: '-z', glosa: 'futuro', descripcion: 'Acción venidera' },
  { id: 'imperfecto', forma: '-ya', glosa: 'copretérito (-aba/-ía)', descripcion: 'Acción continua en el pasado' },
];

export const PREFIJOS_POSESIVOS: PiezaConstructor[] = [
  { id: 'no', forma: 'no-', glosa: 'mi (1ª sg.)', descripcion: 'Poseedor singular: mi' },
  { id: 'mo', forma: 'mo-', glosa: 'tu (2ª sg.)', descripcion: 'Poseedor singular: tu' },
  { id: 'i', forma: 'ī-', glosa: 'su (3ª sg.)', descripcion: 'Poseedor singular: de él/ella' },
  { id: 'to', forma: 'to-', glosa: 'nuestro (1ª pl.)', descripcion: 'Poseedor plural: nuestro/a' },
  { id: 'anmo', forma: 'anmo-', glosa: 'su de ustedes (2ª pl.)', descripcion: 'Poseedor plural: de ustedes' },
];

export const RAICES_VERBALES_BASE: RaizVerbalConstructor[] = [
  {
    id: 'tlazohtla',
    forma: 'tlazohtla',
    glosa: 'amar / querer',
    descripcion: 'Raíz verbal transitiva',
    transitivo: true,
    traduccionInfinitivo: 'amar',
  },
  {
    id: 'itta',
    forma: 'itta',
    glosa: 'ver / mirar',
    descripcion: 'Raíz verbal transitiva',
    transitivo: true,
    traduccionInfinitivo: 'ver',
  },
  {
    id: 'neki',
    forma: 'neki',
    glosa: 'querer / desear',
    descripcion: 'Raíz verbal transitiva',
    transitivo: true,
    traduccionInfinitivo: 'querer',
  },
  {
    id: 'chiwa',
    forma: 'chīwa',
    glosa: 'hacer / elaborar',
    descripcion: 'Raíz verbal transitiva',
    transitivo: true,
    traduccionInfinitivo: 'hacer',
  },
  {
    id: 'kochi',
    forma: 'kochi',
    glosa: 'dormir',
    descripcion: 'Raíz verbal intransitiva',
    transitivo: false,
    traduccionInfinitivo: 'dormir',
  },
  {
    id: 'kwa',
    forma: 'kwa',
    glosa: 'comer',
    descripcion: 'Raíz verbal transitiva',
    transitivo: true,
    traduccionInfinitivo: 'comer',
  },
  {
    id: 'tekiti',
    forma: 'tekiti',
    glosa: 'trabajar',
    descripcion: 'Raíz verbal intransitiva',
    transitivo: false,
    traduccionInfinitivo: 'trabajar',
  },
];

export const SUSTANTIVOS_BASE: SustantivoConstructor[] = [
  {
    id: 'kalli',
    forma: 'kalli',
    raizNominal: 'kal',
    absolutivo: '-li',
    glosa: 'casa',
    traduccion: 'casa',
    descripcion: 'Pierde -li al recibir poseedor',
  },
  {
    id: 'xochitl',
    forma: 'xōchitl',
    raizNominal: 'xōchi',
    absolutivo: '-tl',
    glosa: 'flor',
    traduccion: 'flor',
    descripcion: 'Pierde -tl al recibir poseedor',
  },
  {
    id: 'amoxtli',
    forma: 'āmoxtli',
    raizNominal: 'āmox',
    absolutivo: '-tli',
    glosa: 'libro / códice',
    traduccion: 'libro',
    descripcion: 'Pierde -tli al recibir poseedor',
  },
  {
    id: 'atl',
    forma: 'ātl',
    raizNominal: 'ā',
    absolutivo: '-tl',
    glosa: 'agua',
    traduccion: 'agua',
    descripcion: 'Raíz vocálica ā-',
  },
  {
    id: 'yollotl',
    forma: 'yōllōtl',
    raizNominal: 'yōllo',
    absolutivo: '-tl',
    glosa: 'corazón',
    traduccion: 'corazón',
    descripcion: 'Pierde -tl al poseerse',
  },
  {
    id: 'tlahtolli',
    forma: 'tlahtōlli',
    raizNominal: 'tlahtōl',
    absolutivo: '-li',
    glosa: 'palabra / lengua',
    traduccion: 'palabra',
    descripcion: 'Pierde -li al poseerse',
  },
];

const VERBOS_TRANSITIVOS_CONOCIDOS = new Set(
  [
    'chiwa',
    'itta',
    'kwa',
    'kwika',
    'machtia',
    'mati',
    'namaka',
    'neki',
    'oni',
    'palewiya',
    'pixka',
    'powa',
    'teki',
    'tlahtoa',
    'tlazohtla',
    'toka',
    'koa',
    'tlatla',
    'tlapiya',
  ].map((v) => normalizarOrtografiaNahuatl(v, true)),
);

const VERBOS_INTRANSITIVOS_CONOCIDOS = new Set(
  [
    'ahsi',
    'awi',
    'choka',
    'ihtotia',
    'kalaki',
    'kiza',
    'kochi',
    'mawi',
    'miki',
    'nemi',
    'patlani',
    'tekiti',
    'tlehko',
    'tsikwini',
    'yoli',
  ].map((v) => normalizarOrtografiaNahuatl(v, true)),
);

/**
 * Extrae verbos reales del catálogo conectado para poblar el Constructor Morfológico.
 */
export function extraerVerbosParaConstructor(
  entradas: EntradaDiccionario[],
): RaizVerbalConstructor[] {
  const resultado: RaizVerbalConstructor[] = [];
  const vistas = new Set<string>();

  for (const entrada of entradas) {
    if (entrada.categoria !== 'Verbo' || entrada.raizPendiente) continue;
    const formaLimpia = entrada.palabraNahuatl.trim().toLowerCase();
    // Excluir formas ya conjugadas o con prefijo reflexivo fijo en la entrada
    if (
      formaLimpia.includes(' ') ||
      formaLimpia.startsWith('timo') ||
      formaLimpia.startsWith('mo') ||
      formaLimpia.startsWith('tla') && formaLimpia !== 'tlazohtla' && formaLimpia !== 'tlatla' && formaLimpia !== 'tlahtoa'
    ) {
      continue;
    }

    const clave = normalizarOrtografiaNahuatl(formaLimpia, true);
    if (!clave || vistas.has(clave)) continue;

    // Solo incluir verbos que el analizador/constructor conjuga con fidelidad
    const esTransitivo = VERBOS_TRANSITIVOS_CONOCIDOS.has(clave);
    const esIntransitivo = VERBOS_INTRANSITIVOS_CONOCIDOS.has(clave);
    if (!esTransitivo && !esIntransitivo) continue;

    vistas.add(clave);
    const infinitivoPrincipal = entrada.traduccionEspanol.split('/')[0].trim().toLowerCase();
    resultado.push({
      id: entrada.id,
      forma: formaLimpia,
      glosa: entrada.traduccionEspanol.toLowerCase(),
      descripcion: `${esTransitivo ? 'Verbo transitivo' : 'Verbo intransitivo'} · ${entrada.varianteDialectal}`,
      transitivo: esTransitivo,
      traduccionInfinitivo: infinitivoPrincipal,
      entradaId: entrada.id,
      palabraBase: entrada.palabraNahuatl,
    });
  }

  return resultado.length > 0 ? resultado : RAICES_VERBALES_BASE;
}

/**
 * Extrae sustantivos reales con absolutivo del catálogo conectado para el modo nominal.
 */
export function extraerSustantivosParaConstructor(
  entradas: EntradaDiccionario[],
): SustantivoConstructor[] {
  const resultado: SustantivoConstructor[] = [];
  const vistas = new Set<string>();
  const sufijosAbs = ['-tli', '-tl', '-li', '-it'] as const;

  for (const entrada of entradas) {
    if (entrada.categoria !== 'Sustantivo' || entrada.raizPendiente) continue;
    const forma = entrada.palabraNahuatl.trim().toLowerCase();
    if (forma.includes(' ')) continue;

    let absolutivoHallado = '';
    for (const suf of sufijosAbs) {
      const sinGuion = suf.slice(1);
      if (forma.endsWith(sinGuion) && forma.length - sinGuion.length >= 1) {
        absolutivoHallado = suf;
        break;
      }
    }
    if (!absolutivoHallado) continue;

    const raizNominal = entrada.raiz.trim().toLowerCase();
    if (!raizNominal || raizNominal.includes('-')) continue;

    const clave = `${normalizarOrtografiaNahuatl(forma, true)}::${entrada.varianteDialectal}`;
    if (vistas.has(clave)) continue;
    vistas.add(clave);

    const traduccionPrincipal = entrada.traduccionEspanol.split('/')[0].trim().toLowerCase();
    resultado.push({
      id: entrada.id,
      forma,
      raizNominal,
      absolutivo: absolutivoHallado,
      glosa: entrada.traduccionEspanol.toLowerCase(),
      traduccion: traduccionPrincipal,
      descripcion: `Pierde ${absolutivoHallado} al poseerse · ${entrada.varianteDialectal}`,
      entradaId: entrada.id,
      palabraBase: entrada.palabraNahuatl,
    });
  }

  return resultado.length > 0 ? resultado : SUSTANTIVOS_BASE;
}

const CONJUGACIONES_ESPANOL: Record<string, Record<string, string>> = {
  tlazohtla: {
    ni: 'amo', ti: 'amas', cero: 'ama', 'ti-pl': 'amamos', an: 'aman',
    fut_ni: 'amaré', fut_ti: 'amarás', fut_cero: 'amará', 'fut_ti-pl': 'amaremos', fut_an: 'amarán',
    imp_ni: 'amaba', imp_ti: 'amabas', imp_cero: 'amaba', 'imp_ti-pl': 'amábamos', imp_an: 'amaban',
    gerundio: 'amando',
  },
  itta: {
    ni: 'veo', ti: 'ves', cero: 've', 'ti-pl': 'vemos', an: 'ven',
    fut_ni: 'veré', fut_ti: 'verás', fut_cero: 'verá', 'fut_ti-pl': 'veremos', fut_an: 'verán',
    imp_ni: 'veía', imp_ti: 'veías', imp_cero: 'veía', 'imp_ti-pl': 'veíamos', imp_an: 'veían',
    gerundio: 'viendo',
  },
  neki: {
    ni: 'quiero', ti: 'quieres', cero: 'quiere', 'ti-pl': 'queremos', an: 'quieren',
    fut_ni: 'querré', fut_ti: 'querrás', fut_cero: 'querrá', 'fut_ti-pl': 'querremos', fut_an: 'querrán',
    imp_ni: 'quería', imp_ti: 'querías', imp_cero: 'quería', 'imp_ti-pl': 'queríamos', imp_an: 'querían',
    gerundio: 'queriendo',
  },
  chiwa: {
    ni: 'hago', ti: 'haces', cero: 'hace', 'ti-pl': 'hacemos', an: 'hacen',
    fut_ni: 'haré', fut_ti: 'harás', fut_cero: 'hará', 'fut_ti-pl': 'haremos', fut_an: 'harán',
    imp_ni: 'hacía', imp_ti: 'hacías', imp_cero: 'hacía', 'imp_ti-pl': 'hacíamos', imp_an: 'hacían',
    gerundio: 'haciendo',
  },
  kochi: {
    ni: 'duermo', ti: 'duermes', cero: 'duerme', 'ti-pl': 'dormimos', an: 'duermen',
    fut_ni: 'dormiré', fut_ti: 'dormirás', fut_cero: 'dormirá', 'fut_ti-pl': 'dormiremos', fut_an: 'dormirán',
    imp_ni: 'dormía', imp_ti: 'dormías', imp_cero: 'dormía', 'imp_ti-pl': 'dormíamos', imp_an: 'dormían',
    gerundio: 'durmiendo',
  },
  kwa: {
    ni: 'como', ti: 'comes', cero: 'come', 'ti-pl': 'comemos', an: 'comen',
    fut_ni: 'comeré', fut_ti: 'comerás', fut_cero: 'comerá', 'fut_ti-pl': 'comeremos', fut_an: 'comerán',
    imp_ni: 'comía', imp_ti: 'comías', imp_cero: 'comía', 'imp_ti-pl': 'comíamos', imp_an: 'comían',
    gerundio: 'comiendo',
  },
  tekiti: {
    ni: 'trabajo', ti: 'trabajas', cero: 'trabaja', 'ti-pl': 'trabajamos', an: 'trabajan',
    fut_ni: 'trabajaré', fut_ti: 'trabajarás', fut_cero: 'trabajará', 'fut_ti-pl': 'trabajaremos', fut_an: 'trabajarán',
    imp_ni: 'trabajaba', imp_ti: 'trabajabas', imp_cero: 'trabajaba', 'imp_ti-pl': 'trabajábamos', imp_an: 'trabajaban',
    gerundio: 'trabajando',
  },
  tlahtoa: {
    ni: 'hablo', ti: 'hablas', cero: 'habla', 'ti-pl': 'hablamos', an: 'hablan',
    fut_ni: 'hablaré', fut_ti: 'hablarás', fut_cero: 'hablará', 'fut_ti-pl': 'hablaremos', fut_an: 'hablarán',
    imp_ni: 'hablaba', imp_ti: 'hablabas', imp_cero: 'hablaba', 'imp_ti-pl': 'hablábamos', imp_an: 'hablaban',
    gerundio: 'hablando',
  },
  oni: {
    ni: 'bebo', ti: 'bebes', cero: 'bebe', 'ti-pl': 'bebemos', an: 'beben',
    fut_ni: 'beberé', fut_ti: 'beberás', fut_cero: 'beberá', 'fut_ti-pl': 'beberemos', fut_an: 'beberán',
    imp_ni: 'bebía', imp_ti: 'bebías', imp_cero: 'bebía', 'imp_ti-pl': 'bebíamos', imp_an: 'bebían',
    gerundio: 'bebiendo',
  },
  miki: {
    ni: 'muero', ti: 'mueres', cero: 'muere', 'ti-pl': 'morimos', an: 'mueren',
    fut_ni: 'moriré', fut_ti: 'morirás', fut_cero: 'morirá', 'fut_ti-pl': 'moriremos', fut_an: 'morirán',
    imp_ni: 'moría', imp_ti: 'morías', imp_cero: 'moría', 'imp_ti-pl': 'moríamos', imp_an: 'morían',
    gerundio: 'muriendo',
  },
};

function conjugarRegularEspanol(
  infinitivo: string,
  sujetoId: string,
  tiempoId: string,
): string {
  const limpio = infinitivo.trim().toLowerCase();
  const base = limpio.slice(0, -2);
  const term = limpio.slice(-2);

  if (tiempoId === 'progresivo') {
    const aux: Record<string, string> = {
      ni: 'estoy', ti: 'estás', cero: 'está', 'ti-pl': 'estamos', an: 'están',
    };
    const ger = term === 'ar' ? `${base}ando` : term === 'er' || term === 'ir' ? `${base}iendo` : limpio;
    return `${aux[sujetoId] ?? 'está'} ${ger}`;
  }

  if (tiempoId === 'futuro') {
    const suf: Record<string, string> = {
      ni: 'é', ti: 'ás', cero: 'á', 'ti-pl': 'emos', an: 'án',
    };
    return `${limpio}${suf[sujetoId] ?? ''}`;
  }

  if (tiempoId === 'imperfecto') {
    if (term === 'ar') {
      const suf: Record<string, string> = {
        ni: 'aba', ti: 'abas', cero: 'aba', 'ti-pl': 'ábamos', an: 'aban',
      };
      return `${base}${suf[sujetoId] ?? 'aba'}`;
    }
    if (term === 'er' || term === 'ir') {
      const suf: Record<string, string> = {
        ni: 'ía', ti: 'ías', cero: 'ía', 'ti-pl': 'íamos', an: 'ían',
      };
      return `${base}${suf[sujetoId] ?? 'ía'}`;
    }
  }

  if (term === 'ar') {
    const suf: Record<string, string> = {
      ni: 'o', ti: 'as', cero: 'a', 'ti-pl': 'amos', an: 'an',
    };
    return `${base}${suf[sujetoId] ?? ''}`;
  }
  if (term === 'er') {
    const suf: Record<string, string> = {
      ni: 'o', ti: 'es', cero: 'e', 'ti-pl': 'emos', an: 'en',
    };
    return `${base}${suf[sujetoId] ?? ''}`;
  }
  if (term === 'ir') {
    const suf: Record<string, string> = {
      ni: 'o', ti: 'es', cero: 'e', 'ti-pl': 'imos', an: 'en',
    };
    return `${base}${suf[sujetoId] ?? ''}`;
  }

  return limpio;
}

/**
 * Construye una palabra en náhuatl a partir de morfemas seleccionados,
 * conectado a verbos y sustantivos reales del catálogo cuando se proveen.
 */
export function construirPalabraNahuatl(
  seleccion: SeleccionConstructor,
  opcionesCatalogo?: {
    verbos?: RaizVerbalConstructor[];
    sustantivos?: SustantivoConstructor[];
  },
): PalabraConstruida {
  const listaVerbos = opcionesCatalogo?.verbos?.length
    ? opcionesCatalogo.verbos
    : RAICES_VERBALES_BASE;
  const listaSustantivos = opcionesCatalogo?.sustantivos?.length
    ? opcionesCatalogo.sustantivos
    : SUSTANTIVOS_BASE;

  if (seleccion.modo === 'nominal') {
    const poseedor =
      PREFIJOS_POSESIVOS.find((p) => p.id === seleccion.poseedorId) ??
      PREFIJOS_POSESIVOS[0];
    const sustantivo =
      listaSustantivos.find((s) => s.id === seleccion.sustantivoId) ??
      listaSustantivos[0];

    const formaPoseedor = poseedor.forma.replace(/-/g, '');
    const segmentos: SegmentoMorfologico[] = [
      { forma: `${formaPoseedor}-`, funcion: 'prefijo', glosa: poseedor.glosa },
      { forma: sustantivo.raizNominal, funcion: 'raiz', glosa: sustantivo.traduccion },
    ];

    let palabraResultante = `${formaPoseedor}${sustantivo.raizNominal}`;
    if (seleccion.plural) {
      const sufijoPlural = /[aeiouāēīō]$/i.test(sustantivo.raizNominal) ? 'wan' : 'h';
      const formaPlural = sufijoPlural === 'wan' ? '-wān' : '-meh';
      palabraResultante =
        sufijoPlural === 'wan'
          ? `${formaPoseedor}${sustantivo.raizNominal}wān`
          : `${formaPoseedor}${sustantivo.raizNominal}meh`;
      segmentos.push({
        forma: formaPlural,
        funcion: 'sufijo',
        glosa: 'plural poseído',
      });
    }

    const posesivoEspanol =
      poseedor.id === 'no'
        ? seleccion.plural ? 'mis' : 'mi'
        : poseedor.id === 'mo'
          ? seleccion.plural ? 'tus' : 'tu'
          : poseedor.id === 'i'
            ? seleccion.plural ? 'sus' : 'su'
            : poseedor.id === 'to'
              ? seleccion.plural ? 'nuestros/as' : 'nuestro/a'
              : seleccion.plural ? 'sus (de ustedes)' : 'su (de ustedes)';

    const nombreEspanol = seleccion.plural
      ? sustantivo.traduccion === 'agua'
        ? 'aguas'
        : sustantivo.traduccion.endsWith('z')
          ? `${sustantivo.traduccion.slice(0, -1)}ces`
          : /[aeiouáéíóú]$/.test(sustantivo.traduccion)
            ? `${sustantivo.traduccion}s`
            : `${sustantivo.traduccion}es`
      : sustantivo.traduccion;

    return {
      palabraResultante,
      segmentos,
      traduccionConstruida: `${posesivoEspanol} ${nombreEspanol}`,
      notaMorfofonologica: `Al anteponer el prefijo posesivo «${poseedor.forma}», el sustantivo «${sustantivo.forma}» pierde su sufijo absolutivo «${sustantivo.absolutivo}».`,
      entradaId: sustantivo.entradaId,
      palabraBase: sustantivo.palabraBase,
    };
  }

  // Modo verbal
  const sujeto =
    PREFIJOS_SUJETO.find((s) => s.id === seleccion.sujetoId) ?? PREFIJOS_SUJETO[0];
  const objeto =
    PREFIJOS_OBJETO_VERBAL.find((o) => o.id === seleccion.objetoId) ??
    PREFIJOS_OBJETO_VERBAL[0];
  const raiz =
    listaVerbos.find((r) => r.id === seleccion.raizId) ?? listaVerbos[0];
  const tiempo =
    TIEMPOS_VERBALES.find((t) => t.id === seleccion.tiempoId) ??
    TIEMPOS_VERBALES[0];

  const segmentos: SegmentoMorfologico[] = [];
  const esPlural = sujeto.id === 'ti-pl' || sujeto.id === 'an';
  const formaSujeto = sujeto.id === 'cero' ? '' : sujeto.forma.replace(/-/g, '');

  if (formaSujeto) {
    segmentos.push({ forma: `${formaSujeto}-`, funcion: 'prefijo', glosa: sujeto.glosa });
  } else {
    segmentos.push({ forma: 'Ø-', funcion: 'prefijo', glosa: sujeto.glosa });
  }

  let formaObjeto = '';
  if (objeto.id !== 'ninguno' && raiz.transitivo) {
    if (objeto.id === 'ki') {
      formaObjeto = formaSujeto && !/^[aeiouāēīō]/i.test(raiz.forma) ? 'k' : 'ki';
      segmentos.push({ forma: `${formaObjeto}-`, funcion: 'prefijo', glosa: objeto.glosa });
    } else {
      formaObjeto = objeto.forma.replace(/-/g, '');
      segmentos.push({ forma: `${formaObjeto}-`, funcion: 'prefijo', glosa: objeto.glosa });
    }
  }

  segmentos.push({ forma: raiz.forma, funcion: 'raiz', glosa: raiz.glosa });

  let formaTiempo = tiempo.forma.replace(/-/g, '');
  if (tiempo.id === 'progresivo' && normalizarOrtografiaNahuatl(raiz.forma, true) === 'kwa') {
    formaTiempo = 'htok';
  }
  if (formaTiempo) {
    segmentos.push({ forma: `-${formaTiempo}`, funcion: 'sufijo', glosa: tiempo.glosa });
  }

  let formaPlural = '';
  if (esPlural) {
    formaPlural = tiempo.id === 'futuro' ? 'keh' : 'h';
    segmentos.push({
      forma: `-${formaPlural}`,
      funcion: 'sufijo',
      glosa: 'plural de sujeto',
    });
  }

  const palabraResultante = `${formaSujeto}${formaObjeto}${raiz.forma}${formaTiempo}${formaPlural}`;

  const claveVerbo = normalizarOrtografiaNahuatl(raiz.forma, true);
  const tabla = CONJUGACIONES_ESPANOL[claveVerbo];
  const pronSujs: Record<string, string> = {
    ni: 'Yo',
    ti: 'Tú',
    cero: 'Él / ella',
    'ti-pl': 'Nosotros',
    an: 'Ustedes',
  };
  const pronObjs: Record<string, string> = {
    ninguno: '',
    ki: 'lo / la',
    kin: 'los / las',
    mitz: 'te',
    nech: 'me',
    tla: 'algo',
    mo: 'se',
  };

  let verboEsp: string;
  if (tabla) {
    verboEsp = tabla[sujeto.id] ?? raiz.traduccionInfinitivo;
    if (tiempo.id === 'futuro') {
      verboEsp = tabla[`fut_${sujeto.id}`] ?? verboEsp;
    } else if (tiempo.id === 'imperfecto') {
      verboEsp = tabla[`imp_${sujeto.id}`] ?? verboEsp;
    } else if (tiempo.id === 'progresivo') {
      const aux: Record<string, string> = {
        ni: 'estoy', ti: 'estás', cero: 'está', 'ti-pl': 'estamos', an: 'están',
      };
      verboEsp = `${aux[sujeto.id] ?? 'está'} ${tabla.gerundio ?? raiz.traduccionInfinitivo}`;
    }
  } else {
    verboEsp = conjugarRegularEspanol(raiz.traduccionInfinitivo, sujeto.id, tiempo.id);
  }

  const objTexto =
    raiz.transitivo && objeto.id !== 'ninguno' ? pronObjs[objeto.id] : '';
  const traduccionConstruida = objTexto
    ? `${pronSujs[sujeto.id]} ${objTexto} ${verboEsp}`
    : `${pronSujs[sujeto.id]} ${verboEsp}`;

  const notaMorfofonologica =
    !raiz.transitivo && objeto.id !== 'ninguno'
      ? `Nota: «${raiz.forma}» es un verbo intransitivo, por lo que no toma el prefijo de objeto «${objeto.forma}».`
      : `Estructura aglutinante: [Sujeto] + ${objTexto ? '[Objeto] + ' : ''}[Raíz]${formaTiempo ? ' + [Aspecto/Tiempo]' : ''}${formaPlural ? ' + [Plural]' : ''}.`;

  return {
    palabraResultante,
    segmentos,
    traduccionConstruida,
    notaMorfofonologica,
    entradaId: raiz.entradaId,
    palabraBase: raiz.palabraBase,
  };
}

// --- Analizador Morfológico mejorado con normalización ortográfica ---

interface AfijoCatalogado {
  formaLimpia: string;
  formaMostrar: string;
  glosa: string;
  esSufijo: boolean;
}

const AFIJOS_BASE_EXTRA: AfijoCatalogado[] = [
  { formaLimpia: 'k', formaMostrar: 'k-', glosa: 'Objeto 3ª sg. (lo/la)', esSufijo: false },
  { formaLimpia: 'ki', formaMostrar: 'ki-', glosa: 'Objeto 3ª sg. (lo/la)', esSufijo: false },
  { formaLimpia: 'mitz', formaMostrar: 'mitz-', glosa: 'Objeto 2ª sg. (te)', esSufijo: false },
  { formaLimpia: 'mits', formaMostrar: 'mits-', glosa: 'Objeto 2ª sg. (te)', esSufijo: false },
  { formaLimpia: 'nech', formaMostrar: 'nēch-', glosa: 'Objeto 1ª sg. (me)', esSufijo: false },
  { formaLimpia: 'tech', formaMostrar: 'tēch-', glosa: 'Objeto 1ª pl. (nos)', esSufijo: false },
  { formaLimpia: 'amech', formaMostrar: 'amēch-', glosa: 'Objeto 2ª pl. (les)', esSufijo: false },
  { formaLimpia: 'kin', formaMostrar: 'kin-', glosa: 'Objeto 3ª pl. (los/las)', esSufijo: false },
  { formaLimpia: 'anmo', formaMostrar: 'anmo-', glosa: 'Posesivo 2ª pl. (su de ustedes)', esSufijo: false },
  { formaLimpia: 'ni', formaMostrar: 'ni-', glosa: 'Sujeto 1ª sg. (yo)', esSufijo: false },
  { formaLimpia: 'ti', formaMostrar: 'ti-', glosa: 'Sujeto 2ª sg. / 1ª pl.', esSufijo: false },
  { formaLimpia: 'an', formaMostrar: 'an-', glosa: 'Sujeto 2ª pl. (ustedes)', esSufijo: false },
  { formaLimpia: 'no', formaMostrar: 'no-', glosa: 'Posesivo 1ª sg. (mi)', esSufijo: false },
  { formaLimpia: 'mo', formaMostrar: 'mo-', glosa: 'Posesivo 2ª sg. (tu) / reflexivo', esSufijo: false },
  { formaLimpia: 'to', formaMostrar: 'to-', glosa: 'Posesivo 1ª pl. (nuestro)', esSufijo: false },
  { formaLimpia: 'in', formaMostrar: 'īn-', glosa: 'Posesivo 3ª pl. (su de ellos)', esSufijo: false },
  { formaLimpia: 'tla', formaMostrar: 'tla-', glosa: 'Objeto inanimado (algo)', esSufijo: false },
  { formaLimpia: 'te', formaMostrar: 'tē-', glosa: 'Objeto humano (alguien)', esSufijo: false },
  { formaLimpia: 'o', formaMostrar: 'ō-', glosa: 'Marca de pasado (antecedente)', esSufijo: false },
  // Sufijos
  { formaLimpia: 'tlan', formaMostrar: '-tlan', glosa: 'Junto a / lugar de', esSufijo: true },
  { formaLimpia: 'tok', formaMostrar: '-tok', glosa: 'Progresivo (estar -ando)', esSufijo: true },
  { formaLimpia: 'keh', formaMostrar: '-keh', glosa: 'Plural verbal (futuro/pasado)', esSufijo: true },
  { formaLimpia: 'meh', formaMostrar: '-meh', glosa: 'Plural nominal', esSufijo: true },
  { formaLimpia: 'tin', formaMostrar: '-tin', glosa: 'Plural animado', esSufijo: true },
  { formaLimpia: 'tik', formaMostrar: '-tik', glosa: 'Adjetivador (-oso, -ado)', esSufijo: true },
  { formaLimpia: 'yoh', formaMostrar: '-yoh', glosa: 'Abundancial (lleno de)', esSufijo: true },
  { formaLimpia: 'tli', formaMostrar: '-tli', glosa: 'Sufijo absolutivo', esSufijo: true },
  { formaLimpia: 'li', formaMostrar: '-li', glosa: 'Sufijo absolutivo', esSufijo: true },
  { formaLimpia: 'tl', formaMostrar: '-tl', glosa: 'Sufijo absolutivo', esSufijo: true },
  { formaLimpia: 'ya', formaMostrar: '-ya', glosa: 'Copretérito / continuo', esSufijo: true },
  { formaLimpia: 'ni', formaMostrar: '-ni', glosa: 'Presente habitual / agentivo', esSufijo: true },
  { formaLimpia: 'ki', formaMostrar: '-ki', glosa: 'Pasado / agentivo', esSufijo: true },
  { formaLimpia: 'ko', formaMostrar: '-ko', glosa: 'Locativo (en / dentro de)', esSufijo: true },
  { formaLimpia: 'h', formaMostrar: '-h', glosa: 'Plural verbal / poseedor', esSufijo: true },
  { formaLimpia: 'k', formaMostrar: '-k', glosa: 'Pasado perfecto', esSufijo: true },
  { formaLimpia: 'z', formaMostrar: '-z', glosa: 'Futuro', esSufijo: true },
  { formaLimpia: 's', formaMostrar: '-s', glosa: 'Futuro (ortografía práctica)', esSufijo: true },
];

/**
 * Descompone morfológicamente una palabra en náhuatl en prefijos, raíz y sufijos,
 * tolerando variaciones ortográficas y vinculando con la ficha real del acervo.
 */
export function analizarPalabraNahuatl(
  palabraCruda: string,
  entradas: EntradaDiccionario[],
): ResultadoAnalisisMorfologico {
  const palabraOriginal = palabraCruda.trim();
  if (!palabraOriginal) {
    return {
      palabraOriginal: '',
      palabraNormalizada: '',
      segmentos: [],
      traduccionAproximada: '',
      raizIdentificada: false,
      mensajeError: 'Por favor, escribe una palabra en náhuatl para analizar.',
    };
  }

  const palabraNormalizada = normalizarOrtografiaNahuatl(palabraOriginal, false);

  const mapaPrefijos = new Map<string, AfijoCatalogado>();
  const mapaSufijos = new Map<string, AfijoCatalogado>();

  for (const afijo of AFIJOS_BASE_EXTRA) {
    const clave = normalizarOrtografiaNahuatl(afijo.formaLimpia, false);
    const normalizado: AfijoCatalogado = { ...afijo, formaLimpia: clave };
    if (afijo.esSufijo) {
      if (!mapaSufijos.has(clave)) mapaSufijos.set(clave, normalizado);
    } else {
      if (!mapaPrefijos.has(clave)) mapaPrefijos.set(clave, normalizado);
    }
  }

  for (const entrada of entradas) {
    if (entrada.categoria !== 'Morfema') continue;
    if (entrada.palabraNahuatl.endsWith('-') && !entrada.palabraNahuatl.startsWith('-')) {
      const limpia = entrada.palabraNahuatl.replace(/-/g, '').replace(/\(|\)/g, '');
      const clave = normalizarOrtografiaNahuatl(limpia, false);
      if (clave && !clave.includes('ø') && !mapaPrefijos.has(clave)) {
        mapaPrefijos.set(clave, {
          formaLimpia: clave,
          formaMostrar: entrada.palabraNahuatl,
          glosa: entrada.traduccionEspanol,
          esSufijo: false,
        });
      }
    } else if (entrada.palabraNahuatl.startsWith('-')) {
      const limpia = entrada.palabraNahuatl.replace(/-/g, '');
      const clave = normalizarOrtografiaNahuatl(limpia, false);
      if (clave && !mapaSufijos.has(clave)) {
        mapaSufijos.set(clave, {
          formaLimpia: clave,
          formaMostrar: entrada.palabraNahuatl,
          glosa: entrada.traduccionEspanol,
          esSufijo: true,
        });
      }
    }
  }

  const prefijos = [...mapaPrefijos.values()].sort(
    (a, b) => b.formaLimpia.length - a.formaLimpia.length,
  );
  const sufijos = [...mapaSufijos.values()].sort(
    (a, b) => b.formaLimpia.length - a.formaLimpia.length,
  );

  const coincidenciaDirecta = entradas.find(
    (e) =>
      e.categoria !== 'Morfema' &&
      normalizarOrtografiaNahuatl(e.palabraNahuatl, true) ===
        normalizarOrtografiaNahuatl(palabraOriginal, true),
  );
  if (coincidenciaDirecta && coincidenciaDirecta.desglose.length > 1) {
    return {
      palabraOriginal,
      palabraNormalizada,
      segmentos: coincidenciaDirecta.desglose,
      traduccionAproximada: coincidenciaDirecta.traduccionEspanol,
      raizIdentificada: true,
      entradaRaiz: coincidenciaDirecta,
    };
  }

  const buscarRaiz = (candidato: string): EntradaDiccionario | undefined => {
    if (!candidato) return undefined;
    const candFlex = normalizarOrtografiaNahuatl(candidato, true);
    return entradas.find(
      (e) =>
        e.categoria !== 'Morfema' &&
        ((e.raiz && normalizarOrtografiaNahuatl(e.raiz, true) === candFlex) ||
          normalizarOrtografiaNahuatl(e.palabraNahuatl, true) === candFlex ||
          e.variantesOrtograficas.some(
            (v) => normalizarOrtografiaNahuatl(v, true) === candFlex,
          )),
    );
  };

  interface CandidatoAnalisis {
    prefijos: SegmentoMorfologico[];
    sufijos: SegmentoMorfologico[];
    restante: string;
    entradaRaiz?: EntradaDiccionario;
    puntaje: number;
  }

  const candidatos: CandidatoAnalisis[] = [];

  const explorar = (
    texto: string,
    prefAcc: SegmentoMorfologico[],
    sufAcc: SegmentoMorfologico[],
    profundidad: number,
  ) => {
    const entradaRaiz = buscarRaiz(texto);
    const puntajeBase = entradaRaiz ? 1000 + texto.length * 10 : texto.length;
    const puntaje = puntajeBase - (prefAcc.length + sufAcc.length) * 2;

    candidatos.push({
      prefijos: prefAcc,
      sufijos: sufAcc,
      restante: texto,
      entradaRaiz,
      puntaje,
    });

    if (profundidad >= 5 || texto.length <= 2) return;

    for (const prefijo of prefijos) {
      if (prefijo.formaLimpia === 'k' && prefAcc.length === 0) continue;
      if (
        texto.startsWith(prefijo.formaLimpia) &&
        texto.length - prefijo.formaLimpia.length >= 2
      ) {
        explorar(
          texto.slice(prefijo.formaLimpia.length),
          [
            ...prefAcc,
            {
              forma: prefijo.formaMostrar,
              funcion: 'prefijo',
              glosa: prefijo.glosa,
            },
          ],
          sufAcc,
          profundidad + 1,
        );
      }
    }

    for (const sufijo of sufijos) {
      if (
        texto.endsWith(sufijo.formaLimpia) &&
        texto.length - sufijo.formaLimpia.length >= 2
      ) {
        explorar(
          texto.slice(0, texto.length - sufijo.formaLimpia.length),
          prefAcc,
          [
            {
              forma: sufijo.formaMostrar,
              funcion: sufijo.glosa.toLowerCase().includes('absolutivo')
                ? 'absolutivo'
                : 'sufijo',
              glosa: sufijo.glosa,
            },
            ...sufAcc,
          ],
          profundidad + 1,
        );
      }
    }
  };

  explorar(palabraNormalizada, [], [], 0);

  candidatos.sort((a, b) => {
    if (Boolean(a.entradaRaiz) !== Boolean(b.entradaRaiz)) {
      return a.entradaRaiz ? -1 : 1;
    }
    if (a.entradaRaiz && b.entradaRaiz) {
      return b.puntaje - a.puntaje;
    }
    const afijosA = a.prefijos.length + a.sufijos.length;
    const afijosB = b.prefijos.length + b.sufijos.length;
    if (afijosB !== afijosA) return afijosB - afijosA;
    return b.puntaje - a.puntaje;
  });

  const mejor = candidatos[0];
  const entradaRaiz = mejor.entradaRaiz;
  const segmentoRaiz: SegmentoMorfologico = entradaRaiz
    ? {
        forma: entradaRaiz.raiz || mejor.restante,
        funcion: 'raiz',
        glosa: `${entradaRaiz.traduccionEspanol} (${entradaRaiz.palabraNahuatl})`,
      }
    : {
        forma: mejor.restante,
        funcion: 'raiz',
        glosa: 'Raíz no registrada aún en el acervo',
      };

  const segmentos = [...mejor.prefijos, segmentoRaiz, ...mejor.sufijos];
  const partesGlosa = segmentos.map((s) => s.glosa.split('(')[0].trim());
  const traduccionAproximada = entradaRaiz
    ? partesGlosa.join(' · ')
    : `Segmentación tentativa: ${partesGlosa.join(' + ')}`;

  return {
    palabraOriginal,
    palabraNormalizada,
    segmentos,
    traduccionAproximada,
    raizIdentificada: Boolean(entradaRaiz),
    entradaRaiz,
  };
}
