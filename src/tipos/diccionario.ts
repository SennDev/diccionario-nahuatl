// Tipos e interfaces del acervo léxico, curaduría, morfología y práctica (100 % en español)

export type VarianteDialectal =
  | 'Náhuatl de la Huasteca'
  | 'Náhuatl Clásico'
  | 'Sierra Norte de Puebla'
  | (string & {});

export type CategoriaGramatical =
  | 'Sustantivo'
  | 'Verbo'
  | 'Adjetivo'
  | 'Adverbio'
  | 'Pronombre'
  | 'Partícula'
  | 'Morfema'
  | 'Expresión';

export type CampoSemantico =
  | 'Naturaleza y cosmos'
  | 'Cuerpo humano'
  | 'Gastronomía y milpa'
  | 'Parentesco y comunidad'
  | 'Vida cotidiana y hogar'
  | 'Acciones y movimiento'
  | 'Gramática y morfemas';

export type EstadoCuraduria =
  | 'verificado'
  | 'curado'
  | 'inferido'
  | 'pendiente_validacion';

export type OrigenDesglose = 'curado' | 'inferido';

export type OrigenContenido =
  | 'original_verificado'
  | 'original_con_traduccion'
  | 'traduccion_complementaria'
  | 'curado_editorial'
  | 'pendiente_validacion';

export type FuncionMorfema = 'prefijo' | 'raiz' | 'sufijo' | 'absolutivo';

export interface SegmentoMorfologico {
  forma: string;
  funcion: FuncionMorfema;
  glosa: string;
}

export interface EjemploUso {
  nahuatl: string;
  espanol: string;
  origen: OrigenContenido;
}

export interface EntradaLexicaCruda {
  // Columnas heredadas (retrocompatibilidad con hoja original de 7 columnas)
  palabranahuatl?: string;
  traduccionespanol?: string;
  audiourl?: string;
  ejemplonahuatl?: string;
  audioejemplourl?: string;
  raiz?: string;
  categoria?: string;
  // Columnas ampliadas (esquema de 16 columnas)
  id?: string;
  palabraNahuatl?: string;
  traduccionEspanol?: string;
  varianteDialectal?: string;
  campoSemantico?: string;
  desglose?: string;
  transcripcionAfi?: string;
  ejemploNahuatl?: string;
  traduccionEjemplo?: string;
  notaCultural?: string;
  cognados?: string;
  audioUrl?: string;
  audioEjemploUrl?: string;
  estadoCuraduria?: string;
}

export interface EntradaDiccionario {
  id: string;
  palabraNahuatl: string;
  variantesOrtograficas: string[];
  traduccionEspanol: string;
  varianteDialectal: VarianteDialectal;
  campoSemantico: CampoSemantico;
  categoria: CategoriaGramatical;
  etiquetasOriginales: string[];
  raiz: string;
  raizPendiente: boolean;
  desglose: SegmentoMorfologico[];
  origenDesglose: OrigenDesglose;
  transcripcionAfi: string;
  ejemplos: EjemploUso[];
  notaCultural: string;
  origenNotaCultural: OrigenContenido;
  cognados: string[];
  audioUrl: string;
  audioEjemploUrl: string;
  estadoCuraduria: EstadoCuraduria;
}

export interface FiltrosDiccionario {
  variante?: string;
  categoria?: string;
  campoSemantico?: string;
  estadoCuraduria?: EstadoCuraduria | '';
  raiz?: string;
  soloSinRaiz?: boolean;
}

export interface ResultadoBusqueda {
  entrada: EntradaDiccionario;
  puntaje: number;
  tipoCoincidencia: 'exacta' | 'ortografica' | 'espanol' | 'raiz' | 'ejemplo';
}

export interface ReporteAuditoriaCatalogo {
  totalEntradas: number;
  porVariante: Record<string, number>;
  porEstadoCuraduria: Record<EstadoCuraduria, number>;
  entradasSinRaizExplicita: { id: string; palabraNahuatl: string; varianteDialectal: string }[];
  desglosesCurados: number;
  desglosesInferidos: number;
  ejemplosPendientesOComplementarios: { id: string; palabraNahuatl: string; origen: OrigenContenido }[];
  notasPendientes: number;
  entradasConAudio: number;
  referenciasCognadosRotas: { entradaId: string; palabraNahuatl: string; cognadoFaltanteId: string }[];
}

export interface FamiliaLexica {
  raizNormalizada: string;
  raizMostrar: string;
  entradas: EntradaDiccionario[];
}

export interface ResultadoAnalisisMorfologico {
  palabraOriginal: string;
  palabraNormalizada: string;
  segmentos: SegmentoMorfologico[];
  traduccionAproximada: string;
  raizIdentificada: boolean;
  entradaRaiz?: EntradaDiccionario;
  mensajeError?: string;
}

export interface PiezaConstructor {
  id: string;
  forma: string;
  glosa: string;
  descripcion: string;
  entradaId?: string;
}

export interface SeleccionConstructorVerbal {
  modo: 'verbal';
  sujetoId: string;
  objetoId: string;
  raizId: string;
  tiempoId: string;
}

export interface SeleccionConstructorNominal {
  modo: 'nominal';
  poseedorId: string;
  sustantivoId: string;
  plural: boolean;
}

export type SeleccionConstructor =
  | SeleccionConstructorVerbal
  | SeleccionConstructorNominal;

export interface PalabraConstruida {
  palabraResultante: string;
  segmentos: SegmentoMorfologico[];
  traduccionConstruida: string;
  notaMorfofonologica: string;
  entradaId?: string;
  palabraBase?: string;
}

export interface EjercicioPractica {
  id: string;
  tipo: 'tarjeta' | 'reconocimiento' | 'armado';
  enunciado: string;
  pista?: string;
  entradaId: string;
  opciones?: string[];
  respuestaCorrecta: string;
  explicacion: string;
  armadoConfig?: {
    prefijoCorrecto: string;
    raiz: string;
    sufijoCorrecto: string;
    prefijosOpciones: string[];
    sufijosOpciones: string[];
    glosaResultado: string;
  };
}

export interface LeccionPractica {
  id: string;
  numero: number;
  titulo: string;
  subtituloNahuatl: string;
  descripcion: string;
  nivel: 'Inicial' | 'Intermedio' | 'Morfología';
  ejercicios: EjercicioPractica[];
}

export interface ProgresoPracticaLocal {
  leccionesCompletadas: string[];
  tarjetasDominadas: string[];
  tarjetasPorRepasar: string[];
  aciertosPorLeccion: Record<string, number>;
}
