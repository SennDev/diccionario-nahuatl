export interface PerfilVarianteDialectal {
  id: string;
  nombre: string;
  autodenominacion: string;
  regiones: string;
  rasgosFonologicos: string[];
  ejemplosComparados: {
    concepto: string;
    forma: string;
    pronunciacion: string;
  }[];
  notaEditorial: string;
}

export interface FilaEquivalenciaOrtografica {
  sonidoAfi: string;
  clasica: string;
  huasteca: string;
  pueblaInali: string;
  ejemplo: string;
  explicacion: string;
}

export interface ReglaPronunciacion {
  titulo: string;
  simbolo: string;
  explicacion: string;
  ejemploNahuatl: string;
  ejemploEspanol: string;
}

export const PERFILES_VARIANTES: PerfilVarianteDialectal[] = [
  {
    id: 'huasteca',
    nombre: 'Náhuatl de la Huasteca',
    autodenominacion: 'Māsēwallatōlli / Nāwatl',
    regiones: 'Hidalgo, Veracruz, San Luis Potosí y norte de Puebla',
    rasgosFonologicos: [
      'Conserva el fonema lateral africado /tl/ en posición inicial y final (ātl, tlakatl).',
      'Emplea grafía práctica con «k», «w» y «s» en publicaciones contemporáneas.',
      'El saltillo se escribe frecuentemente con «h» preconsonántica (kaltah, ihtōtia).',
      'Mantiene una de las comunidades de hablantes más dinámicas de México.',
    ],
    ejemplosComparados: [
      { concepto: 'Agua', forma: 'Ātl', pronunciacion: '[aːtɬ]' },
      { concepto: 'Bueno', forma: 'Kwalli', pronunciacion: '[ˈkwalːi]' },
      { concepto: 'Palabra / lengua', forma: 'Tlahtōlli', pronunciacion: '[tɬaʔˈtoːlːi]' },
      { concepto: 'Maíz seco', forma: 'Sentli', pronunciacion: '[ˈsentɬi]' },
    ],
    notaEditorial: 'Es la variante base de la mayoría de las 243 entradas heredadas del diccionario original.',
  },
  {
    id: 'clasico',
    nombre: 'Náhuatl Clásico',
    autodenominacion: 'Nāhuatlahtōlli',
    regiones: 'Valle de México y registro histórico colonial (siglos XVI–XVII)',
    regiones_corto: 'Valle de México',
    rasgosFonologicos: [
      'Ortografía de tradición hispano-colonial: «c/qu» para /k/, «cu» para /kw/, «hu/uh» para /w/.',
      'Distinción marcada de longitud vocálica representada con macrones (ā, ē, ī, ō).',
      'Uso del saltillo /ʔ/ registrado con «h» o circunflejo en ediciones filológicas.',
      'Amplio repertorio de difrasismos poéticos (in xōchitl, in cuīcatl).',
    ],
    ejemplosComparados: [
      { concepto: 'Agua', forma: 'Ātl', pronunciacion: '[aːtɬ]' },
      { concepto: 'Bueno', forma: 'Cualli', pronunciacion: '[ˈkwalːi]' },
      { concepto: 'Palabra / lengua', forma: 'Tlahtōlli', pronunciacion: '[tɬaʔˈtoːlːi]' },
      { concepto: 'Maíz seco', forma: 'Cintli', pronunciacion: '[ˈsintɬi]' },
    ],
    notaEditorial: 'Referente documental para códices, cantares y gramáticas históricas.',
  } as PerfilVarianteDialectal,
  {
    id: 'puebla',
    nombre: 'Sierra Norte de Puebla',
    autodenominacion: 'Masewaltajtoli / Nāwat',
    regiones: 'Cuetzalan, Zacapoaxtla, Tetela y sierra nororiental de Puebla',
    rasgosFonologicos: [
      'Correspondencia /tl/ → /t/ (náhuat en lugar de náhuatl; āt en lugar de ātl).',
      'Simplificación frecuente de geminadas «ll» → «l» (kuali, tajtoli).',
      'El saltillo o aspiración preconsonántica suele transcribirse con «j» (tajtoli, nojkiya).',
      'El prefijo indefinido «tla-» aparece regularmente como «ta-».',
    ],
    ejemplosComparados: [
      { concepto: 'Agua', forma: 'Āt', pronunciacion: '[aːt]' },
      { concepto: 'Bueno', forma: 'Kuali', pronunciacion: '[ˈkwali]' },
      { concepto: 'Palabra / lengua', forma: 'Tajtoli', pronunciacion: '[taʰˈtoli]' },
      { concepto: 'Milpa', forma: 'Mīlah', pronunciacion: '[ˈmiːlaʔ]' },
    ],
    notaEditorial: 'Representa la rama oriental-náhuat de alta vitalidad comunitaria y radial.',
  },
];

export const TABLA_EQUIVALENCIAS: FilaEquivalenciaOrtografica[] = [
  {
    sonidoAfi: '/k/',
    clasica: 'c (a, o, u) / qu (e, i)',
    huasteca: 'k',
    pueblaInali: 'k',
    ejemplo: 'calli · kalli · kalit (casa)',
    explicacion: 'En ortografía moderna siempre se usa «k» sin importar la vocal siguiente.',
  },
  {
    sonidoAfi: '/kw/',
    clasica: 'cu + vocal / uc',
    huasteca: 'kw',
    pueblaInali: 'ku / kw',
    ejemplo: 'cualli · kwalli · kuali (bueno)',
    explicacion: 'Es una sola consonante labializada, no dos sílabas separadas.',
  },
  {
    sonidoAfi: '/w/',
    clasica: 'hu + vocal / uh final',
    huasteca: 'w',
    pueblaInali: 'w',
    ejemplo: 'huēyi · weyi (grande)',
    explicacion: 'Suena como una «u» breve o «w» inglesa antes de vocal; al final de sílaba pierde fuerza.',
  },
  {
    sonidoAfi: '/ʔ/ ~ /h/',
    clasica: "h (o sin grafía)",
    huasteca: "h / '",
    pueblaInali: "j / h / '",
    ejemplo: "tlahtōlli · tla'tolli · tajtoli (palabra)",
    explicacion: 'Saltillo: breve cierre o aspiración glotal que distingue significados.',
  },
  {
    sonidoAfi: '/ʃ/',
    clasica: 'x',
    huasteca: 'x',
    pueblaInali: 'x',
    ejemplo: 'xōchitl (flor)',
    explicacion: 'Siempre se pronuncia suave como «sh» (en inglés «she»), nunca como «j» ni «ks».',
  },
  {
    sonidoAfi: '/tɬ/',
    clasica: 'tl',
    huasteca: 'tl',
    pueblaInali: 't (en Sierra Norte)',
    ejemplo: 'ātl · āt (agua)',
    explicacion: 'Oclusión dental seguida de salida lateral del aire; un solo fonema.',
  },
];

export const REGLAS_PRONUNCIACION: ReglaPronunciacion[] = [
  {
    titulo: 'Acentuación grave regular',
    simbolo: 'Penúltima sílaba',
    explicacion: 'Casi todas las palabras en náhuatl cargan el acento prosódico en la penúltima sílaba, sin requerir tilde.',
    ejemploNahuatl: 'na-HUAT-la-tol-li → nāhua-TLAH-tōl-li',
    ejemploEspanol: 'Acento en «tōl»: nāhuatlah-TŌL-li.',
  },
  {
    titulo: 'Vocales largas con macrón',
    simbolo: 'ā · ē · ī · ō',
    explicacion: 'La raya horizontal sobre la vocal indica que se sostiene casi el doble de tiempo y puede cambiar el sentido de la palabra.',
    ejemploNahuatl: 'metztli (pierna) frente a mētstli (luna)',
    ejemploEspanol: 'La duración vocálica distingue pares mínimos.',
  },
  {
    titulo: 'El saltillo o cierre glotal',
    simbolo: "' · h · j",
    explicacion: 'Pequeña pausa o soplo suave en la garganta antes de una consonante o al final de palabra.',
    ejemploNahuatl: 'tla-h-tōl-li / kal-tah',
    ejemploEspanol: 'Marca plural en verbos (-h) y separa sílabas con nitidez.',
  },
  {
    titulo: 'Consonantes «tl», «tz» y «x»',
    simbolo: 'tl · tz · x',
    explicacion: '«tl» se articula como una unidad; «tz» equivale a una «ts» seca; «x» suena como «sh» palatal suave.',
    ejemploNahuatl: 'xōchitl · tzintamalli',
    ejemploEspanol: '«shó-chitl» (flor) y «tsin-ta-ma-lli» (tamal).',
  },
];
