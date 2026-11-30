// Tipos e interfaces del dominio léxico y morfológico (100 % en español)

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

export type FuncionMorfema = 'prefijo' | 'raiz' | 'sufijo' | 'absolutivo';

export interface SegmentoMorfologico {
  forma: string;
  funcion: FuncionMorfema;
  glosa: string;
}

export interface EjemploUso {
  nahuatl: string;
  espanol: string;
}

export interface EntradaLexicaCruda {
  palabranahuatl: string;
  traduccionespanol: string;
  audiourl: string;
  ejemplonahuatl: string;
  audioejemplourl: string;
  raiz: string;
  categoria: string;
}

export interface EntradaLexica {
  id: string;
  termino: string;
  variantesOrtograficas: string[];
  varianteDialectal: VarianteDialectal;
  categoriaGramatical: CategoriaGramatical;
  campoSemantico: CampoSemantico;
  etiquetasOriginales: string[];
  definicion: string;
  raiz: string;
  desgloseMorfologico: SegmentoMorfologico[];
  ejemplos: EjemploUso[];
  notaCultural?: string;
  urlAudio?: string;
  urlAudioEjemplo?: string;
}

export interface FiltrosDiccionario {
  variante?: string;
  categoria?: string;
  campoSemantico?: string;
}

export interface ResultadoBusqueda {
  entrada: EntradaLexica;
  puntaje: number;
  tipoCoincidencia: 'exacta' | 'ortografica' | 'espanol' | 'ejemplo';
}

export interface ResultadoAnalisisMorfologico {
  palabraOriginal: string;
  palabraNormalizada: string;
  segmentos: SegmentoMorfologico[];
  traduccionAproximada: string;
  raizIdentificada: boolean;
  mensajeError?: string;
}

export interface PiezaConstructor {
  id: string;
  forma: string;
  glosa: string;
  descripcion: string;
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
}
