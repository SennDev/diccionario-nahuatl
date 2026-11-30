import palabrasCrudas from '../data/words.json';
import type {
  CampoSemantico,
  CategoriaGramatical,
  EjemploUso,
  EntradaLexica,
  EntradaLexicaCruda,
  SegmentoMorfologico,
} from '../tipos/lexico';
import { TRADUCCIONES_EJEMPLOS } from './traduccionesEjemplos';

function mapearCategoriaGramatical(etiquetas: string[], termino: string): CategoriaGramatical {
  if (etiquetas.includes('morfema') || termino.startsWith('-') || termino.endsWith('-')) {
    return 'Morfema';
  }
  if (etiquetas.includes('frase') || etiquetas.includes('saludo') || etiquetas.includes('despedida') || etiquetas.includes('presentacion') || etiquetas.includes('respuesta')) {
    return 'Expresión';
  }
  if (etiquetas.includes('pronombre')) return 'Pronombre';
  if (etiquetas.includes('particula') || etiquetas.includes('conjuncion') || etiquetas.includes('preposicion') || etiquetas.includes('articulo') || etiquetas.includes('pregunta') || etiquetas.includes('negacion')) {
    return 'Partícula';
  }
  if (etiquetas.includes('verbo')) return 'Verbo';
  if (etiquetas.includes('adjetivo') || etiquetas.includes('color') || etiquetas.includes('numero')) {
    return 'Adjetivo';
  }
  if (etiquetas.includes('adverbio')) return 'Adverbio';
  return 'Sustantivo';
}

function mapearCampoSemantico(etiquetas: string[], categoria: CategoriaGramatical): CampoSemantico {
  if (categoria === 'Morfema' || categoria === 'Partícula' || categoria === 'Pronombre') {
    return 'Gramática y morfemas';
  }
  if (etiquetas.some((e) => ['cuerpo'].includes(e))) {
    return 'Cuerpo humano';
  }
  if (etiquetas.some((e) => ['comida', 'bebida', 'fruta', 'vegetal', 'condimento', 'agricultura'].includes(e))) {
    return 'Gastronomía y milpa';
  }
  if (etiquetas.some((e) => ['naturaleza', 'clima', 'agua', 'animal', 'ave', 'insecto', 'reptil'].includes(e))) {
    return 'Naturaleza y cosmos';
  }
  if (etiquetas.some((e) => ['familia', 'persona', 'profesion', 'saludo', 'despedida', 'presentacion', 'respuesta', 'sentimiento', 'abstracto'].includes(e))) {
    return 'Parentesco y comunidad';
  }
  if (categoria === 'Verbo' && !etiquetas.some((e) => ['casa', 'cocina', 'ropa', 'objeto'].includes(e))) {
    return 'Acciones y movimiento';
  }
  return 'Vida cotidiana y hogar';
}

function generarVariantesOrtograficas(termino: string): string[] {
  const variantes = new Set<string>();
  const sinMacrones = termino
    .replace(/ā/g, 'a').replace(/Ā/g, 'A')
    .replace(/ē/g, 'e').replace(/Ē/g, 'E')
    .replace(/ī/g, 'i').replace(/Ī/g, 'I')
    .replace(/ō/g, 'o').replace(/Ō/g, 'O');
  if (sinMacrones !== termino) variantes.add(sinMacrones);

  // Equivalencia práctica <-> clásica (k/c/qu, w/hu, ts/tz, s/z)
  const clasica = sinMacrones
    .replace(/kw/gi, 'cu')
    .replace(/k(?=[ei])/gi, 'qu')
    .replace(/k/gi, 'c')
    .replace(/w(?=[aeiou])/gi, 'hu')
    .replace(/ts/gi, 'tz');
  if (clasica.toLowerCase() !== sinMacrones.toLowerCase()) {
    variantes.add(clasica);
  }

  // Equivalencia saltillo h <-> apóstrofo
  if (/([aeiou])h([bcdfghjklmnpqrstvwxyz])/i.test(sinMacrones)) {
    variantes.add(sinMacrones.replace(/([aeiou])h([bcdfghjklmnpqrstvwxyz])/gi, "$1'$2"));
  }

  return [...variantes];
}

function construirDesglose(
  entrada: EntradaLexicaCruda,
  categoria: CategoriaGramatical,
): SegmentoMorfologico[] {
  const termino = entrada.palabranahuatl.trim();
  const raiz = entrada.raiz.trim();

  if (categoria === 'Morfema') {
    if (termino.startsWith('-')) {
      return [
        { forma: termino, funcion: 'sufijo', glosa: entrada.traduccionespanol },
      ];
    }
    if (termino.endsWith('-')) {
      return [
        { forma: termino, funcion: 'prefijo', glosa: entrada.traduccionespanol },
      ];
    }
    return [
      { forma: termino, funcion: 'raiz', glosa: entrada.traduccionespanol },
    ];
  }

  const segmentos: SegmentoMorfologico[] = [];
  const baseSinMacrones = termino.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Prefijos frecuentes detectables en entradas compuestas (no-, mo-, tla-, te-, amo)
  let cuerpo = termino;
  if (/^no/i.test(baseSinMacrones) && raiz && !raiz.toLowerCase().startsWith('no') && baseSinMacrones.length > 4) {
    segmentos.push({ forma: 'no-', funcion: 'prefijo', glosa: 'mi (posesivo 1ª sg.)' });
    cuerpo = termino.slice(2);
  } else if (/^tla/i.test(baseSinMacrones) && raiz && !raiz.toLowerCase().startsWith('tla') && baseSinMacrones.length > 5) {
    segmentos.push({ forma: 'tla-', funcion: 'prefijo', glosa: 'algo (obj. inanimado)' });
    cuerpo = termino.slice(3);
  }

  // Detectar sufijo absolutivo al final (-tli, -tl, -li)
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

  segmentos.push({
    forma: raiz || cuerpo,
    funcion: 'raiz',
    glosa: `núcleo léxico (${entrada.traduccionespanol.split('/')[0].trim().toLowerCase()})`,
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

function parsearEjemplo(crudo: string, definicion: string): EjemploUso[] {
  const limpio = crudo.trim();
  if (!limpio) return [];

  const coincidenciaParen = limpio.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (coincidenciaParen) {
    return [
      {
        nahuatl: coincidenciaParen[1].trim(),
        espanol: coincidenciaParen[2].trim(),
      },
    ];
  }

  const traduccionMapeada = TRADUCCIONES_EJEMPLOS[limpio];
  if (traduccionMapeada) {
    return [{ nahuatl: limpio, espanol: traduccionMapeada }];
  }

  return [{ nahuatl: limpio, espanol: `Uso contextual de «${definicion}».` }];
}

const ENTRADAS_ADICIONALES_VARIANTES: EntradaLexica[] = [
  {
    id: 'var-clasico-cualli',
    termino: 'Cualli',
    variantesOrtograficas: ['Kwalli', 'Kuali'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Adjetivo',
    campoSemantico: 'Vida cotidiana y hogar',
    etiquetasOriginales: ['adjetivo', 'clásico'],
    definicion: 'Bueno, noble, conveniente, bien hecho',
    raiz: 'cual',
    desgloseMorfologico: [
      { forma: 'cual-', funcion: 'raiz', glosa: 'bueno / recto' },
      { forma: '-li', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'Cualli tōnalli.', espanol: 'Buen día / buen destino.' },
    ],
    notaCultural: 'En ortografía clásica se escribe con «cu»; en la Huasteca y Sierra Norte suele escribirse «kwalli» o «kuali».',
  },
  {
    id: 'var-clasico-hueyi',
    termino: 'Huēyi',
    variantesOrtograficas: ['Weyi', 'Hueyi'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Adjetivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['adjetivo', 'clásico'],
    definicion: 'Grande, extenso, venerable',
    raiz: 'huēyi',
    desgloseMorfologico: [
      { forma: 'huēyi', funcion: 'raiz', glosa: 'grande / alto' },
    ],
    ejemplos: [
      { nahuatl: 'Huēyi āltepētl Mēxihco.', espanol: 'La gran ciudad de México.' },
    ],
    notaCultural: 'El dígrafo «hu» ante vocal equivale fonéticamente a /w/, representado como «w» en las ortografías modernas.',
  },
  {
    id: 'var-clasico-cuauhtli',
    termino: 'Cuāuhtli',
    variantesOrtograficas: ['Kwauhtli', 'Kwahtli'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['sustantivo', 'ave', 'clásico'],
    definicion: 'Águila',
    raiz: 'cuāuh',
    desgloseMorfologico: [
      { forma: 'cuāuh-', funcion: 'raiz', glosa: 'águila' },
      { forma: '-tli', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'In cuāuhtli patlāni ilhuicac.', espanol: 'El águila vuela en el cielo.' },
    ],
    notaCultural: 'Símbolo solar y guerrero en la cosmovisión mexica; aparece en nombres como Cuauhtémoc («águila que desciende»).',
  },
  {
    id: 'var-clasico-cintli',
    termino: 'Cintli',
    variantesOrtograficas: ['Sentli', 'Sintli'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Gastronomía y milpa',
    etiquetasOriginales: ['sustantivo', 'agricultura', 'comida'],
    definicion: 'Mazorca de maíz seco',
    raiz: 'cin',
    desgloseMorfologico: [
      { forma: 'cin-', funcion: 'raiz', glosa: 'maíz seco' },
      { forma: '-tli', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'In cintli totlaōl.', espanol: 'La mazorca es nuestro sustento de maíz.' },
    ],
    notaCultural: 'Corresponde al término «Sentli» en el Náhuatl de la Huasteca; da origen a la palabra «cinteotl» (deidad del maíz).',
  },
  {
    id: 'var-clasico-quiahuitl',
    termino: 'Quiahuitl',
    variantesOrtograficas: ['Kiyawitl', 'Kiawitl'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['sustantivo', 'clima', 'agua'],
    definicion: 'Lluvia',
    raiz: 'quiahui',
    desgloseMorfologico: [
      { forma: 'quiahui-', funcion: 'raiz', glosa: 'llover' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'Huetzi in quiahuitl.', espanol: 'Cae la lluvia.' },
    ],
  },
  {
    id: 'var-clasico-cuicatl',
    termino: 'Cuīcatl',
    variantesOrtograficas: ['Kwikalt', 'Kwikatl'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Parentesco y comunidad',
    etiquetasOriginales: ['sustantivo', 'arte', 'poesia'],
    definicion: 'Canto, poema, composición lírica',
    raiz: 'cuīca',
    desgloseMorfologico: [
      { forma: 'cuīca-', funcion: 'raiz', glosa: 'cantar' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'In xōchitl, in cuīcatl.', espanol: 'La flor y el canto (difrasismo para la poesía y la verdad).' },
    ],
    notaCultural: 'Junto con «xōchitl» forma el célebre difrasismo filosófico «in xōchitl, in cuīcatl».',
  },
  {
    id: 'var-clasico-chantli',
    termino: 'Chāntli',
    variantesOrtograficas: ['Chantli', 'Kalli'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Vida cotidiana y hogar',
    etiquetasOriginales: ['sustantivo', 'casa'],
    definicion: 'Hogar, morada familiar',
    raiz: 'chān',
    desgloseMorfologico: [
      { forma: 'chān-', funcion: 'raiz', glosa: 'hogar / morar' },
      { forma: '-tli', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'Nochān nihuītz.', espanol: 'Vengo de mi hogar.' },
    ],
  },
  {
    id: 'var-puebla-kuali',
    termino: 'Kuali',
    variantesOrtograficas: ['Cualli', 'Kwalli'],
    varianteDialectal: 'Sierra Norte de Puebla',
    categoriaGramatical: 'Adjetivo',
    campoSemantico: 'Vida cotidiana y hogar',
    etiquetasOriginales: ['adjetivo', 'saludo'],
    definicion: 'Bueno, sano, agradable',
    raiz: 'kual',
    desgloseMorfologico: [
      { forma: 'kual-', funcion: 'raiz', glosa: 'bueno' },
      { forma: '-i', funcion: 'absolutivo', glosa: 'absolutivo asimilado' },
    ],
    ejemplos: [
      { nahuatl: 'Kuali tonali.', espanol: 'Buenos días.' },
    ],
    notaCultural: 'En el náhuat de la Sierra Norte de Puebla la lateral doble «ll» suele simplificarse a «l» y «tl» pasa a «t».',
  },
  {
    id: 'var-puebla-nawat',
    termino: 'Nāwat',
    variantesOrtograficas: ['Nāhuatl', 'Nāwatl'],
    varianteDialectal: 'Sierra Norte de Puebla',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Parentesco y comunidad',
    etiquetasOriginales: ['sustantivo', 'lengua'],
    definicion: 'Lengua náhuat (variante con sonido /t/ en lugar de /tl/)',
    raiz: 'nāwa',
    desgloseMorfologico: [
      { forma: 'nāwa-', funcion: 'raiz', glosa: 'claro / audible' },
      { forma: '-t', funcion: 'absolutivo', glosa: 'absolutivo variante -t' },
    ],
    ejemplos: [
      { nahuatl: 'Niktahtowa nāwat.', espanol: 'Hablo náhuat.' },
    ],
    notaCultural: 'Característica emblemática de la Sierra Norte de Puebla y las variantes orientales: el fonema /tl/ histórico corresponde a /t/.',
  },
  {
    id: 'var-puebla-at',
    termino: 'Āt',
    variantesOrtograficas: ['Ātl', 'Atl'],
    varianteDialectal: 'Sierra Norte de Puebla',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Naturaleza y cosmos',
    etiquetasOriginales: ['sustantivo', 'agua'],
    definicion: 'Agua',
    raiz: 'ā',
    desgloseMorfologico: [
      { forma: 'ā-', funcion: 'raiz', glosa: 'agua' },
      { forma: '-t', funcion: 'absolutivo', glosa: 'absolutivo variante -t' },
    ],
    ejemplos: [
      { nahuatl: 'Nikoni āt.', espanol: 'Tomo agua.' },
    ],
  },
  {
    id: 'var-puebla-tajtoli',
    termino: 'Tajtoli',
    variantesOrtograficas: ['Tlahtōlli', "Tla'tolli"],
    varianteDialectal: 'Sierra Norte de Puebla',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Parentesco y comunidad',
    etiquetasOriginales: ['sustantivo', 'lengua'],
    definicion: 'Palabra, relato, idioma',
    raiz: 'tajtol',
    desgloseMorfologico: [
      { forma: 'ta-', funcion: 'prefijo', glosa: 'objeto indefinido (variante t-)' },
      { forma: 'jtol', funcion: 'raiz', glosa: 'hablar' },
      { forma: '-i', funcion: 'absolutivo', glosa: 'absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'Totajtoli yoltok.', espanol: 'Nuestra palabra está viva.' },
    ],
    notaCultural: 'La «j» representa el saltillo o aspiración glotal ante consonante; el prefijo «tla-» adopta la forma «ta-».',
  },
  {
    id: 'var-puebla-kalit',
    termino: 'Kalit',
    variantesOrtograficas: ['Kalli', 'Calli'],
    varianteDialectal: 'Sierra Norte de Puebla',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Vida cotidiana y hogar',
    etiquetasOriginales: ['sustantivo', 'casa'],
    definicion: 'Casa, vivienda',
    raiz: 'kal',
    desgloseMorfologico: [
      { forma: 'kal-', funcion: 'raiz', glosa: 'casa' },
      { forma: '-it', funcion: 'absolutivo', glosa: 'absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'Niyowi nokalijtik.', espanol: 'Voy adentro de mi casa.' },
    ],
  },
  {
    id: 'var-puebla-milah',
    termino: 'Mīlah',
    variantesOrtograficas: ['Milli', 'Milpan'],
    varianteDialectal: 'Sierra Norte de Puebla',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Gastronomía y milpa',
    etiquetasOriginales: ['sustantivo', 'agricultura'],
    definicion: 'Milpa, parcela sembrada de maíz, frijol y calabaza',
    raiz: 'mīl',
    desgloseMorfologico: [
      { forma: 'mīl-', funcion: 'raiz', glosa: 'campo cultivado' },
      { forma: '-ah', funcion: 'sufijo', glosa: 'colectivo / lugar' },
    ],
    ejemplos: [
      { nahuatl: 'Titekitih ipan mīlah.', espanol: 'Trabajamos en la milpa.' },
    ],
  },
  {
    id: 'var-clasico-altepetl',
    termino: 'Āltepētl',
    variantesOrtograficas: ['Altepetl', 'Āltekpētl'],
    varianteDialectal: 'Náhuatl Clásico',
    categoriaGramatical: 'Sustantivo',
    campoSemantico: 'Parentesco y comunidad',
    etiquetasOriginales: ['sustantivo', 'lugar', 'comunidad'],
    definicion: 'Ciudad, pueblo, comunidad política (literalmente «agua-cerro»)',
    raiz: 'āl-tepē',
    desgloseMorfologico: [
      { forma: 'ā-', funcion: 'raiz', glosa: 'agua' },
      { forma: 'tepē-', funcion: 'raiz', glosa: 'cerro / montaña' },
      { forma: '-tl', funcion: 'absolutivo', glosa: 'sufijo absolutivo' },
    ],
    ejemplos: [
      { nahuatl: 'In āltepētl quinēxtiā in nemiliztli.', espanol: 'La comunidad da sustento a la vida.' },
    ],
    notaCultural: 'Concepto mesoamericano fundamental: la unión sagrada del agua (ātl) y el cerro (tepētl) hace posible la vida colectiva.',
  },
];

const entradasBaseEnriquecidas: EntradaLexica[] = (palabrasCrudas as EntradaLexicaCruda[]).map(
  (cruda, indice) => {
    const etiquetas = (cruda.categoria || '')
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const categoriaGramatical = mapearCategoriaGramatical(etiquetas, cruda.palabranahuatl);
    const campoSemantico = mapearCampoSemantico(etiquetas, categoriaGramatical);
    const slug = cruda.palabranahuatl
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return {
      id: `${indice + 1}-${slug || 'entrada'}`,
      termino: cruda.palabranahuatl,
      variantesOrtograficas: generarVariantesOrtograficas(cruda.palabranahuatl),
      varianteDialectal: 'Náhuatl de la Huasteca',
      categoriaGramatical,
      campoSemantico,
      etiquetasOriginales: etiquetas,
      definicion: cruda.traduccionespanol,
      raiz: cruda.raiz || cruda.palabranahuatl.replace(/^-|-$/g, '').toLowerCase(),
      desgloseMorfologico: construirDesglose(cruda, categoriaGramatical),
      ejemplos: parsearEjemplo(cruda.ejemplonahuatl, cruda.traduccionespanol),
      urlAudio: cruda.audiourl || undefined,
      urlAudioEjemplo: cruda.audioejemplourl || undefined,
    };
  },
);

export const LEXICO_COMPLETO: EntradaLexica[] = [
  ...entradasBaseEnriquecidas,
  ...ENTRADAS_ADICIONALES_VARIANTES,
].sort((a, b) => a.termino.localeCompare(b.termino, 'es'));

export const VARIANTES_DISPONIBLES = [
  'Náhuatl de la Huasteca',
  'Náhuatl Clásico',
  'Sierra Norte de Puebla',
] as const;

export const CATEGORIAS_DISPONIBLES: CategoriaGramatical[] = [
  'Sustantivo',
  'Verbo',
  'Adjetivo',
  'Adverbio',
  'Pronombre',
  'Partícula',
  'Morfema',
  'Expresión',
];

export const CAMPOS_SEMANTICOS_DISPONIBLES: CampoSemantico[] = [
  'Naturaleza y cosmos',
  'Cuerpo humano',
  'Gastronomía y milpa',
  'Parentesco y comunidad',
  'Vida cotidiana y hogar',
  'Acciones y movimiento',
  'Gramática y morfemas',
];
