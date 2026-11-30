import fs from 'node:fs';
import path from 'node:path';

const API_URL =
  'https://script.google.com/macros/s/AKfycbxtfOLKof5zrV1teEfAHCcZqrxcbb-meFvkDne-_LiNudIyniQ3Zs-NjW5pLoobV3eH5w/exec';

const rutaDatos = path.resolve(process.cwd(), 'src/data');
const rutaWordsJson = path.resolve(rutaDatos, 'words.json');
const rutaEntradasJson = path.resolve(rutaDatos, 'entradas.json');
const rutaTraduccionesTs = path.resolve(process.cwd(), 'src/datos/traduccionesEjemplos.ts');

const MODO_SOLO_AUDITORIA = process.argv.includes('--auditar');
const MODO_MIGRACION_LOCAL = process.argv.includes('--local');

function cargarTraduccionesComplementarias() {
  if (!fs.existsSync(rutaTraduccionesTs)) return {};
  const contenido = fs.readFileSync(rutaTraduccionesTs, 'utf8');
  const mapa = {};
  const regex = /^\s*'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'\s*,?\s*$/gm;
  let coincidencia;
  while ((coincidencia = regex.exec(contenido)) !== null) {
    const clave = coincidencia[1].replace(/\\'/g, "'");
    const valor = coincidencia[2].replace(/\\'/g, "'");
    mapa[clave] = valor;
  }
  return mapa;
}

function crearSlug(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function mapearCategoria(etiquetas, termino, categoriaExplicita) {
  const categoriasValidas = new Set([
    'Sustantivo',
    'Verbo',
    'Adjetivo',
    'Adverbio',
    'Pronombre',
    'Partícula',
    'Morfema',
    'Expresión',
  ]);
  if (categoriaExplicita && categoriasValidas.has(categoriaExplicita.trim())) {
    return categoriaExplicita.trim();
  }
  if (etiquetas.includes('morfema') || termino.startsWith('-') || termino.endsWith('-')) {
    return 'Morfema';
  }
  if (
    etiquetas.includes('frase') ||
    etiquetas.includes('saludo') ||
    etiquetas.includes('despedida') ||
    etiquetas.includes('presentacion') ||
    etiquetas.includes('respuesta')
  ) {
    return 'Expresión';
  }
  if (etiquetas.includes('pronombre')) return 'Pronombre';
  if (
    etiquetas.includes('particula') ||
    etiquetas.includes('conjuncion') ||
    etiquetas.includes('preposicion') ||
    etiquetas.includes('articulo') ||
    etiquetas.includes('pregunta') ||
    etiquetas.includes('negacion')
  ) {
    return 'Partícula';
  }
  if (etiquetas.includes('verbo')) return 'Verbo';
  if (etiquetas.includes('adjetivo') || etiquetas.includes('color') || etiquetas.includes('numero')) {
    return 'Adjetivo';
  }
  if (etiquetas.includes('adverbio')) return 'Adverbio';
  return 'Sustantivo';
}

function mapearCampoSemantico(etiquetas, categoria, campoExplicito) {
  const camposValidos = new Set([
    'Naturaleza y cosmos',
    'Cuerpo humano',
    'Gastronomía y milpa',
    'Parentesco y comunidad',
    'Vida cotidiana y hogar',
    'Acciones y movimiento',
    'Gramática y morfemas',
  ]);
  if (campoExplicito && camposValidos.has(campoExplicito.trim())) {
    return campoExplicito.trim();
  }
  if (categoria === 'Morfema' || categoria === 'Partícula' || categoria === 'Pronombre') {
    return 'Gramática y morfemas';
  }
  if (etiquetas.some((e) => ['cuerpo'].includes(e))) return 'Cuerpo humano';
  if (
    etiquetas.some((e) =>
      ['comida', 'bebida', 'fruta', 'vegetal', 'condimento', 'agricultura'].includes(e),
    )
  ) {
    return 'Gastronomía y milpa';
  }
  if (
    etiquetas.some((e) =>
      ['naturaleza', 'clima', 'agua', 'animal', 'ave', 'insecto', 'reptil'].includes(e),
    )
  ) {
    return 'Naturaleza y cosmos';
  }
  if (
    etiquetas.some((e) =>
      [
        'familia',
        'persona',
        'profesion',
        'saludo',
        'despedida',
        'presentacion',
        'respuesta',
        'sentimiento',
        'abstracto',
      ].includes(e),
    )
  ) {
    return 'Parentesco y comunidad';
  }
  if (
    categoria === 'Verbo' &&
    !etiquetas.some((e) => ['casa', 'cocina', 'ropa', 'objeto'].includes(e))
  ) {
    return 'Acciones y movimiento';
  }
  return 'Vida cotidiana y hogar';
}

function generarVariantesOrtograficas(termino) {
  const variantes = new Set();
  const sinMacrones = termino
    .replace(/ā/g, 'a')
    .replace(/Ā/g, 'A')
    .replace(/ē/g, 'e')
    .replace(/Ē/g, 'E')
    .replace(/ī/g, 'i')
    .replace(/Ī/g, 'I')
    .replace(/ō/g, 'o')
    .replace(/Ō/g, 'O');
  if (sinMacrones !== termino) variantes.add(sinMacrones);

  const clasica = sinMacrones
    .replace(/kw/gi, 'cu')
    .replace(/k(?=[ei])/gi, 'qu')
    .replace(/k/gi, 'c')
    .replace(/w(?=[aeiou])/gi, 'hu')
    .replace(/ts/gi, 'tz');
  if (clasica.toLowerCase() !== sinMacrones.toLowerCase()) {
    variantes.add(clasica);
  }

  if (/([aeiou])h([bcdfghjklmnpqrstvwxyz])/i.test(sinMacrones)) {
    variantes.add(sinMacrones.replace(/([aeiou])h([bcdfghjklmnpqrstvwxyz])/gi, "$1'$2"));
  }

  return [...variantes];
}

function parsearDesgloseExplicito(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) return raw;
  const texto = String(raw).trim();
  if (!texto) return null;

  if (texto.startsWith('[')) {
    try {
      const parsed = JSON.parse(texto);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Continuar con formato de texto plano
    }
  }

  // Formato tabular simple: "forma|funcion|glosa; forma2|funcion2|glosa2"
  const partes = texto
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((segmento) => {
      const [forma = '', funcion = 'raiz', glosa = ''] = segmento.split('|').map((s) => s.trim());
      const funcNormalizada = ['prefijo', 'raiz', 'sufijo', 'absolutivo'].includes(funcion)
        ? funcion
        : 'raiz';
      return { forma, funcion: funcNormalizada, glosa };
    })
    .filter((s) => s.forma);

  return partes.length > 0 ? partes : null;
}

function construirDesgloseInferido(termino, raiz, traduccion, categoria) {
  if (categoria === 'Morfema') {
    if (termino.startsWith('-')) {
      return [{ forma: termino, funcion: 'sufijo', glosa: traduccion }];
    }
    if (termino.endsWith('-')) {
      return [{ forma: termino, funcion: 'prefijo', glosa: traduccion }];
    }
    return [{ forma: termino, funcion: 'raiz', glosa: traduccion }];
  }

  const segmentos = [];
  const baseSinMacrones = termino
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let cuerpo = termino;
  if (/^no/i.test(baseSinMacrones) && raiz && !raiz.toLowerCase().startsWith('no') && baseSinMacrones.length > 4) {
    segmentos.push({ forma: 'no-', funcion: 'prefijo', glosa: 'mi (posesivo 1ª sg.)' });
    cuerpo = termino.slice(2);
  } else if (/^tla/i.test(baseSinMacrones) && raiz && !raiz.toLowerCase().startsWith('tla') && baseSinMacrones.length > 5) {
    segmentos.push({ forma: 'tla-', funcion: 'prefijo', glosa: 'algo (obj. inanimado)' });
    cuerpo = termino.slice(3);
  }

  const sufijosAbsolutivos = ['tli', 'tl', 'li'];
  let absolutivoHallado = '';
  for (const suf of sufijosAbsolutivos) {
    if (
      categoria === 'Sustantivo' &&
      cuerpo.toLowerCase().endsWith(suf) &&
      cuerpo.length - suf.length >= 1 &&
      raiz.toLowerCase() !== cuerpo.toLowerCase()
    ) {
      absolutivoHallado = `-${cuerpo.slice(cuerpo.length - suf.length)}`;
      cuerpo = cuerpo.slice(0, cuerpo.length - suf.length);
      break;
    }
  }

  const nucleo = raiz || cuerpo;
  segmentos.push({
    forma: nucleo,
    funcion: 'raiz',
    glosa: `núcleo léxico (${traduccion.split('/')[0].trim().toLowerCase()})`,
  });

  if (absolutivoHallado) {
    segmentos.push({
      forma: absolutivoHallado,
      funcion: 'absolutivo',
      glosa: 'sufijo absolutivo nominal',
    });
  } else if (categoria === 'Adjetivo' && /-?tik$/i.test(termino)) {
    segmentos.pop();
    segmentos.push({ forma: raiz || termino.slice(0, -3), funcion: 'raiz', glosa: 'base cualitativa' });
    segmentos.push({ forma: '-tik', funcion: 'sufijo', glosa: 'adjetivador' });
  } else if (categoria === 'Sustantivo' && /-?liztli$/i.test(baseSinMacrones)) {
    segmentos.pop();
    segmentos.push({ forma: raiz || termino.slice(0, -6), funcion: 'raiz', glosa: 'base verbal' });
    segmentos.push({ forma: '-liztli', funcion: 'sufijo', glosa: 'nominalizador abstracto' });
  }

  return segmentos;
}

function parsearEjemplo(ejemploCrudo, traduccionExplicita, traduccionesMap) {
  const limpio = String(ejemploCrudo || '').trim();
  if (!limpio) return [];

  if (traduccionExplicita && String(traduccionExplicita).trim()) {
    return [
      {
        nahuatl: limpio,
        espanol: String(traduccionExplicita).trim(),
        origen: 'curado_editorial',
      },
    ];
  }

  const coincidenciaParen = limpio.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (coincidenciaParen) {
    return [
      {
        nahuatl: coincidenciaParen[1].trim(),
        espanol: coincidenciaParen[2].trim(),
        origen: 'original_con_traduccion',
      },
    ];
  }

  if (traduccionesMap[limpio]) {
    return [
      {
        nahuatl: limpio,
        espanol: traduccionesMap[limpio],
        origen: 'traduccion_complementaria',
      },
    ];
  }

  return [
    {
      nahuatl: limpio,
      espanol: 'Traducción pendiente de validación',
      origen: 'pendiente_validacion',
    },
  ];
}

function normalizarFilaCruda(fila, indice, traduccionesMap) {
  const palabraNahuatl = String(fila.palabraNahuatl ?? fila.palabranahuatl ?? '').trim();
  if (!palabraNahuatl) return null;

  const traduccionEspanol = String(fila.traduccionEspanol ?? fila.traduccionespanol ?? '').trim();
  const categoriaCruda = String(fila.categoria ?? '').trim();
  const etiquetas = categoriaCruda
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const categoria = mapearCategoria(etiquetas, palabraNahuatl, fila.categoria);
  const campoSemantico = mapearCampoSemantico(etiquetas, categoria, fila.campoSemantico);
  const varianteDialectal = String(fila.varianteDialectal || 'Náhuatl de la Huasteca').trim();

  const raizExplicita = String(fila.raiz ?? '').trim();
  const raizPendiente = raizExplicita.length === 0;

  const desgloseExplicito = parsearDesgloseExplicito(fila.desglose);
  const origenDesglose = desgloseExplicito ? 'curado' : 'inferido';
  const desglose =
    desgloseExplicito ??
    construirDesgloseInferido(palabraNahuatl, raizExplicita, traduccionEspanol, categoria);

  const ejemplos = parsearEjemplo(
    fila.ejemploNahuatl ?? fila.ejemplonahuatl ?? '',
    fila.traduccionEjemplo,
    traduccionesMap,
  );

  const notaCultural = String(fila.notaCultural ?? '').trim();
  const origenNotaCultural = notaCultural ? 'curado_editorial' : 'pendiente_validacion';

  const cognados = Array.isArray(fila.cognados)
    ? fila.cognados.map((c) => String(c).trim()).filter(Boolean)
    : String(fila.cognados ?? '')
        .split(/[,;|]/)
        .map((c) => c.trim())
        .filter(Boolean);

  const audioUrl = String(fila.audioUrl ?? fila.audiourl ?? '').trim();
  const audioEjemploUrl = String(fila.audioEjemploUrl ?? fila.audioejemplourl ?? '').trim();
  const transcripcionAfi = String(fila.transcripcionAfi ?? '').trim();

  const estadosValidos = new Set(['verificado', 'curado', 'inferido', 'pendiente_validacion']);
  let estadoCuraduria = String(fila.estadoCuraduria ?? '').trim();
  if (!estadosValidos.has(estadoCuraduria)) {
    if (raizPendiente || ejemplos.some((e) => e.origen === 'pendiente_validacion')) {
      estadoCuraduria = 'pendiente_validacion';
    } else if (origenDesglose === 'curado') {
      estadoCuraduria = 'curado';
    } else {
      estadoCuraduria = 'inferido';
    }
  }

  const slug = crearSlug(palabraNahuatl) || 'entrada';
  const id = String(fila.id ?? '').trim() || `${indice + 1}-${slug}`;

  return {
    id,
    palabraNahuatl,
    variantesOrtograficas: generarVariantesOrtograficas(palabraNahuatl),
    traduccionEspanol,
    varianteDialectal,
    campoSemantico,
    categoria,
    etiquetasOriginales: etiquetas,
    raiz: raizExplicita,
    raizPendiente,
    desglose,
    origenDesglose,
    transcripcionAfi,
    ejemplos,
    notaCultural,
    origenNotaCultural,
    cognados,
    audioUrl,
    audioEjemploUrl,
    estadoCuraduria,
  };
}

const ENTRADAS_COMPARATIVAS_CURADAS = [
  {
    id: 'var-clasico-cualli',
    palabraNahuatl: 'Cualli',
    variantesOrtograficas: ['Kwalli', 'Kuali'],
    traduccionEspanol: 'Bueno, noble, conveniente, bien hecho',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Vida cotidiana y hogar',
    categoria: 'Adjetivo',
    etiquetasOriginales: ['adjetivo', 'clásico'],
    raiz: 'cual',
    raizPendiente: false,
    desglose: [
      { forma: 'cual-', funcion: 'raiz', glosa: 'bueno / recto' },
      { forma: '-li', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '[ˈkwalːi]',
    ejemplos: [
      {
        nahuatl: 'Cualli tōnalli.',
        espanol: 'Buen día / buen destino.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'En ortografía clásica se escribe con «cu»; en la Huasteca y Sierra Norte suele escribirse «kwalli» o «kuali».',
    origenNotaCultural: 'curado_editorial',
    cognados: ['var-puebla-kuali'],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-clasico-hueyi',
    palabraNahuatl: 'Huēyi',
    variantesOrtograficas: ['Weyi', 'Hueyi'],
    traduccionEspanol: 'Grande, extenso, venerable',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Naturaleza y cosmos',
    categoria: 'Adjetivo',
    etiquetasOriginales: ['adjetivo', 'clásico'],
    raiz: 'huēyi',
    raizPendiente: false,
    desglose: [{ forma: 'huēyi', funcion: 'raiz', glosa: 'grande / alto' }],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'Huēyi āltepētl Mēxihco.',
        espanol: 'La gran ciudad de México.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'El dígrafo «hu» ante vocal equivale fonéticamente a /w/, representado como «w» en las ortografías modernas.',
    origenNotaCultural: 'curado_editorial',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-clasico-cuauhtli',
    palabraNahuatl: 'Cuāuhtli',
    variantesOrtograficas: ['Kwauhtli', 'Kwahtli'],
    traduccionEspanol: 'Águila',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Naturaleza y cosmos',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'ave', 'clásico'],
    raiz: 'cuāuh',
    raizPendiente: false,
    desglose: [
      { forma: 'cuāuh-', funcion: 'raiz', glosa: 'águila' },
      { forma: '-tli', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'In cuāuhtli patlāni ilhuicac.',
        espanol: 'El águila vuela en el cielo.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'Símbolo solar y guerrero en la cosmovisión mexica; aparece en nombres como Cuauhtémoc («águila que desciende»).',
    origenNotaCultural: 'curado_editorial',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-clasico-cintli',
    palabraNahuatl: 'Cintli',
    variantesOrtograficas: ['Sentli', 'Sintli'],
    traduccionEspanol: 'Mazorca de maíz seco',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Gastronomía y milpa',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'agricultura', 'comida'],
    raiz: 'cin',
    raizPendiente: false,
    desglose: [
      { forma: 'cin-', funcion: 'raiz', glosa: 'maíz seco' },
      { forma: '-tli', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '[ˈsintɬi]',
    ejemplos: [
      {
        nahuatl: 'In cintli totlaōl.',
        espanol: 'La mazorca es nuestro sustento de maíz.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'Corresponde al término «Sentli» en el Náhuatl de la Huasteca; da origen a la palabra «cinteotl» (deidad del maíz).',
    origenNotaCultural: 'curado_editorial',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-clasico-quiahuitl',
    palabraNahuatl: 'Quiahuitl',
    variantesOrtograficas: ['Kiyawitl', 'Kiawitl'],
    traduccionEspanol: 'Lluvia',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Naturaleza y cosmos',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'clima', 'agua'],
    raiz: 'quiahui',
    raizPendiente: false,
    desglose: [
      { forma: 'quiahui-', funcion: 'raiz', glosa: 'llover' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'Huetzi in quiahuitl.',
        espanol: 'Cae la lluvia.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-clasico-cuicatl',
    palabraNahuatl: 'Cuīcatl',
    variantesOrtograficas: ['Kwikatl', 'Kwikalt'],
    traduccionEspanol: 'Canto, poema, composición lírica',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Parentesco y comunidad',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'arte', 'poesia'],
    raiz: 'cuīca',
    raizPendiente: false,
    desglose: [
      { forma: 'cuīca-', funcion: 'raiz', glosa: 'cantar' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'In xōchitl, in cuīcatl.',
        espanol: 'La flor y el canto (difrasismo para la poesía y la verdad).',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'Junto con «xōchitl» forma el célebre difrasismo filosófico «in xōchitl, in cuīcatl».',
    origenNotaCultural: 'curado_editorial',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-clasico-chantli',
    palabraNahuatl: 'Chāntli',
    variantesOrtograficas: ['Chantli', 'Kalli'],
    traduccionEspanol: 'Hogar, morada familiar',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Vida cotidiana y hogar',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'casa'],
    raiz: 'chān',
    raizPendiente: false,
    desglose: [
      { forma: 'chān-', funcion: 'raiz', glosa: 'hogar / morar' },
      { forma: '-tli', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'Nochān nihuītz.',
        espanol: 'Vengo de mi hogar.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-clasico-altepetl',
    palabraNahuatl: 'Āltepētl',
    variantesOrtograficas: ['Altepetl', 'Āltekpētl'],
    traduccionEspanol: 'Ciudad, pueblo, comunidad política (literalmente «agua-cerro»)',
    varianteDialectal: 'Náhuatl Clásico',
    campoSemantico: 'Parentesco y comunidad',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'lugar', 'comunidad'],
    raiz: 'āl-tepē',
    raizPendiente: false,
    desglose: [
      { forma: 'ā-', funcion: 'raiz', glosa: 'agua' },
      { forma: 'tepē-', funcion: 'raiz', glosa: 'cerro / montaña' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'In āltepētl quinēxtiā in nemiliztli.',
        espanol: 'La comunidad da sustento a la vida.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'Concepto mesoamericano fundamental: la unión sagrada del agua (ātl) y el cerro (tepētl) hace posible la vida colectiva.',
    origenNotaCultural: 'curado_editorial',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-puebla-kuali',
    palabraNahuatl: 'Kuali',
    variantesOrtograficas: ['Cualli', 'Kwalli'],
    traduccionEspanol: 'Bueno, sano, agradable',
    varianteDialectal: 'Sierra Norte de Puebla',
    campoSemantico: 'Vida cotidiana y hogar',
    categoria: 'Adjetivo',
    etiquetasOriginales: ['adjetivo', 'saludo'],
    raiz: 'kual',
    raizPendiente: false,
    desglose: [
      { forma: 'kual-', funcion: 'raiz', glosa: 'bueno' },
      { forma: '-i', funcion: 'absolutivo', glosa: 'absolutivo asimilado' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '[ˈkwali]',
    ejemplos: [
      {
        nahuatl: 'Kuali tonali.',
        espanol: 'Buenos días.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'En el náhuat de la Sierra Norte de Puebla la lateral doble «ll» suele simplificarse a «l» y «tl» pasa a «t».',
    origenNotaCultural: 'curado_editorial',
    cognados: ['var-clasico-cualli'],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-puebla-nawat',
    palabraNahuatl: 'Nāwat',
    variantesOrtograficas: ['Nāhuatl', 'Nāwatl'],
    traduccionEspanol: 'Lengua náhuat (variante con sonido /t/ en lugar de /tl/)',
    varianteDialectal: 'Sierra Norte de Puebla',
    campoSemantico: 'Parentesco y comunidad',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'lengua'],
    raiz: 'nāwa',
    raizPendiente: false,
    desglose: [
      { forma: 'nāwa-', funcion: 'raiz', glosa: 'claro / audible' },
      { forma: '-t', funcion: 'absolutivo', glosa: 'absolutivo variante -t' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'Niktahtowa nāwat.',
        espanol: 'Hablo náhuat.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'Característica emblemática de la Sierra Norte de Puebla y las variantes orientales: el fonema /tl/ histórico corresponde a /t/.',
    origenNotaCultural: 'curado_editorial',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-puebla-at',
    palabraNahuatl: 'Āt',
    variantesOrtograficas: ['Ātl', 'Atl'],
    traduccionEspanol: 'Agua',
    varianteDialectal: 'Sierra Norte de Puebla',
    campoSemantico: 'Naturaleza y cosmos',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'agua'],
    raiz: 'ā',
    raizPendiente: false,
    desglose: [
      { forma: 'ā-', funcion: 'raiz', glosa: 'agua' },
      { forma: '-t', funcion: 'absolutivo', glosa: 'absolutivo variante -t' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '[aːt]',
    ejemplos: [
      {
        nahuatl: 'Nikoni āt.',
        espanol: 'Tomo agua.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-puebla-tajtoli',
    palabraNahuatl: 'Tajtoli',
    variantesOrtograficas: ['Tlahtōlli', "Tla'tolli"],
    traduccionEspanol: 'Palabra, relato, idioma',
    varianteDialectal: 'Sierra Norte de Puebla',
    campoSemantico: 'Parentesco y comunidad',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'lengua'],
    raiz: 'tajtol',
    raizPendiente: false,
    desglose: [
      { forma: 'ta-', funcion: 'prefijo', glosa: 'objeto indefinido (variante t-)' },
      { forma: 'jtol', funcion: 'raiz', glosa: 'hablar' },
      { forma: '-i', funcion: 'absolutivo', glosa: 'absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '[taʰˈtoli]',
    ejemplos: [
      {
        nahuatl: 'Totajtoli yoltok.',
        espanol: 'Nuestra palabra está viva.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural:
      'La «j» representa el saltillo o aspiración glotal ante consonante; el prefijo «tla-» adopta la forma «ta-».',
    origenNotaCultural: 'curado_editorial',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-puebla-kalit',
    palabraNahuatl: 'Kalit',
    variantesOrtograficas: ['Kalli', 'Calli'],
    traduccionEspanol: 'Casa, vivienda',
    varianteDialectal: 'Sierra Norte de Puebla',
    campoSemantico: 'Vida cotidiana y hogar',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'casa'],
    raiz: 'kal',
    raizPendiente: false,
    desglose: [
      { forma: 'kal-', funcion: 'raiz', glosa: 'casa' },
      { forma: '-it', funcion: 'absolutivo', glosa: 'absolutivo' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '',
    ejemplos: [
      {
        nahuatl: 'Niyowi nokalijtik.',
        espanol: 'Voy adentro de mi casa.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
  {
    id: 'var-puebla-milah',
    palabraNahuatl: 'Mīlah',
    variantesOrtograficas: ['Milli', 'Milpan'],
    traduccionEspanol: 'Milpa, parcela sembrada de maíz, frijol y calabaza',
    varianteDialectal: 'Sierra Norte de Puebla',
    campoSemantico: 'Gastronomía y milpa',
    categoria: 'Sustantivo',
    etiquetasOriginales: ['sustantivo', 'agricultura'],
    raiz: 'mīl',
    raizPendiente: false,
    desglose: [
      { forma: 'mīl-', funcion: 'raiz', glosa: 'campo cultivado' },
      { forma: '-ah', funcion: 'sufijo', glosa: 'colectivo / lugar' },
    ],
    origenDesglose: 'curado',
    transcripcionAfi: '[ˈmiːlaʔ]',
    ejemplos: [
      {
        nahuatl: 'Titekitih ipan mīlah.',
        espanol: 'Trabajamos en la milpa.',
        origen: 'curado_editorial',
      },
    ],
    notaCultural: '',
    origenNotaCultural: 'pendiente_validacion',
    cognados: [],
    audioUrl: '',
    audioEjemploUrl: '',
    estadoCuraduria: 'curado',
  },
];

function vincularCognadosReales(entradas) {
  const buscarId = (palabra, variante) =>
    entradas.find((e) => e.palabraNahuatl === palabra && e.varianteDialectal === variante)?.id;

  const gruposCognados = [
    [
      buscarId('Kwalli', 'Náhuatl de la Huasteca'),
      buscarId('Cualli', 'Náhuatl Clásico'),
      buscarId('Kuali', 'Sierra Norte de Puebla'),
    ],
    [
      buscarId('Weyi', 'Náhuatl de la Huasteca'),
      buscarId('Huēyi', 'Náhuatl Clásico'),
    ],
    [
      buscarId('Sentli', 'Náhuatl de la Huasteca'),
      buscarId('Cintli', 'Náhuatl Clásico'),
    ],
    [
      buscarId('Ātl', 'Náhuatl de la Huasteca'),
      buscarId('Āt', 'Sierra Norte de Puebla'),
    ],
    [
      buscarId('Tlahtōlli', 'Náhuatl de la Huasteca'),
      buscarId('Tajtoli', 'Sierra Norte de Puebla'),
    ],
    [
      buscarId('Kalli', 'Náhuatl de la Huasteca'),
      buscarId('Kalit', 'Sierra Norte de Puebla'),
    ],
    [
      buscarId('Milpan', 'Náhuatl de la Huasteca'),
      buscarId('Mīlah', 'Sierra Norte de Puebla'),
    ],
    [
      buscarId('Āltekpētl', 'Náhuatl de la Huasteca'),
      buscarId('Āltepētl', 'Náhuatl Clásico'),
    ],
  ];

  const mapa = new Map(entradas.map((e) => [e.id, e]));
  for (const grupo of gruposCognados) {
    const idsValidos = grupo.filter(Boolean);
    for (const id of idsValidos) {
      const entrada = mapa.get(id);
      if (!entrada) continue;
      const existentes = new Set(entrada.cognados);
      for (const otroId of idsValidos) {
        if (otroId !== id) existentes.add(otroId);
      }
      entrada.cognados = [...existentes];
    }
  }
}

function auditarEntradas(entradas) {
  const ids = new Set(entradas.map((e) => e.id));
  const sinRaiz = entradas.filter((e) => e.raizPendiente || !e.raiz.trim());
  const curados = entradas.filter((e) => e.origenDesglose === 'curado').length;
  const inferidos = entradas.filter((e) => e.origenDesglose === 'inferido').length;
  const ejemplosComplementarios = entradas.filter((e) =>
    e.ejemplos.some((ej) => ej.origen === 'traduccion_complementaria'),
  ).length;
  const ejemplosPendientes = entradas.filter((e) =>
    e.ejemplos.some((ej) => ej.origen === 'pendiente_validacion'),
  ).length;
  const cognadosRotos = [];
  for (const e of entradas) {
    for (const cid of e.cognados) {
      if (!ids.has(cid)) {
        cognadosRotos.push(`${e.id} -> ${cid}`);
      }
    }
  }

  console.log('\n--- AUDITORÍA DEL CATÁLOGO LÉXICO ---');
  console.log(`Total de entradas: ${entradas.length}`);
  console.log(`Desgloses curados: ${curados} | Desgloses inferidos: ${inferidos}`);
  console.log(`Entradas sin raíz explícita (pendientes): ${sinRaiz.length}`);
  if (sinRaiz.length > 0) {
    console.log(`  -> ${sinRaiz.map((e) => e.palabraNahuatl).join(', ')}`);
  }
  console.log(
    `Ejemplos con traducción complementaria: ${ejemplosComplementarios} | Pendientes de validación: ${ejemplosPendientes}`,
  );
  console.log(`Referencias rotas entre cognados: ${cognadosRotos.length}`);
  if (cognadosRotos.length > 0) {
    console.warn(`  -> ${cognadosRotos.join(', ')}`);
  }
}

async function ejecutar() {
  if (!fs.existsSync(rutaDatos)) {
    fs.mkdirSync(rutaDatos, { recursive: true });
  }

  if (MODO_SOLO_AUDITORIA) {
    if (!fs.existsSync(rutaEntradasJson)) {
      console.error('No existe src/data/entradas.json para auditar.');
      process.exit(1);
    }
    const actuales = JSON.parse(fs.readFileSync(rutaEntradasJson, 'utf8'));
    auditarEntradas(actuales);
    return;
  }

  const traduccionesMap = cargarTraduccionesComplementarias();
  const existentes = fs.existsSync(rutaEntradasJson)
    ? JSON.parse(fs.readFileSync(rutaEntradasJson, 'utf8'))
    : [];
  const protegidasVerificadas = new Map(
    existentes
      .filter((e) => e.estadoCuraduria === 'verificado')
      .map((e) => [e.id, e]),
  );

  let filasOrigen;
  if (MODO_MIGRACION_LOCAL) {
    console.log('Migrando catálogo local desde src/data/words.json...');
    filasOrigen = JSON.parse(fs.readFileSync(rutaWordsJson, 'utf8'));
  } else {
    console.log('Iniciando sincronización ampliada con Google Sheets API...');
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Error en la descarga: ${response.status} ${response.statusText}`);
    }
    const recibidas = await response.json();
    console.log(`Se recibieron ${recibidas.length} filas remotas.`);
    filasOrigen = recibidas;
    // Conservar copia compatible de words.json si el formato remoto sigue usando el origen base
    fs.writeFileSync(rutaWordsJson, JSON.stringify(recibidas, null, 2));
  }

  const ordenadas = [...filasOrigen]
    .filter((f) => String(f.palabraNahuatl ?? f.palabranahuatl ?? '').trim() !== '')
    .sort((a, b) =>
      String(a.palabraNahuatl ?? a.palabranahuatl ?? '').localeCompare(
        String(b.palabraNahuatl ?? b.palabranahuatl ?? ''),
        'es',
      ),
    );

  const entradasNormalizadas = ordenadas
    .map((fila, indice) => normalizarFilaCruda(fila, indice, traduccionesMap))
    .filter(Boolean);

  const idsPresentes = new Set(entradasNormalizadas.map((e) => e.id));
  for (const comparativa of ENTRADAS_COMPARATIVAS_CURADAS) {
    if (!idsPresentes.has(comparativa.id)) {
      entradasNormalizadas.push(structuredClone(comparativa));
      idsPresentes.add(comparativa.id);
    }
  }

  // Proteger entradas marcadas como 'verificado' para no sobrescribir curaduría manual
  let conteoProtegidas = 0;
  const resultadoFinal = entradasNormalizadas
    .map((entrada) => {
      if (protegidasVerificadas.has(entrada.id)) {
        conteoProtegidas += 1;
        return protegidasVerificadas.get(entrada.id);
      }
      return entrada;
    })
    .sort((a, b) => a.palabraNahuatl.localeCompare(b.palabraNahuatl, 'es'));

  vincularCognadosReales(resultadoFinal);

  fs.writeFileSync(rutaEntradasJson, JSON.stringify(resultadoFinal, null, 2));
  console.log(
    `Catálogo guardado en src/data/entradas.json (${resultadoFinal.length} entradas; ${conteoProtegidas} protegidas con estado "verificado").`,
  );
  auditarEntradas(resultadoFinal);
}

ejecutar().catch((error) => {
  console.error('Error durante la sincronización o auditoría:', error);
  process.exit(1);
});