import entradasCrudasJson from '../data/entradas.json';
import type {
  CampoSemantico,
  CategoriaGramatical,
  EntradaDiccionario,
  EstadoCuraduria,
} from '../tipos/diccionario';
import { auditarCatalogo } from '../utilidades/auditoriaCatalogo';

export const LEXICO_COMPLETO: EntradaDiccionario[] =
  entradasCrudasJson as EntradaDiccionario[];

export const REPORTE_AUDITORIA = auditarCatalogo(LEXICO_COMPLETO);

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

export const ESTADOS_CURADURIA_DISPONIBLES: {
  valor: EstadoCuraduria;
  etiqueta: string;
  descripcion: string;
}[] = [
  {
    valor: 'verificado',
    etiqueta: 'Verificado',
    descripcion: 'Ficha revisada y protegida contra sobrescritura.',
  },
  {
    valor: 'curado',
    etiqueta: 'Curado',
    descripcion: 'Entrada con desglose y notas editoriales estructuradas.',
  },
  {
    valor: 'inferido',
    etiqueta: 'Desglose inferido',
    descripcion: 'Entrada base con segmentación morfológica automática.',
  },
  {
    valor: 'pendiente_validacion',
    etiqueta: 'Pendiente de validación',
    descripcion: 'Sin raíz explícita o con traducción de ejemplo por confirmar.',
  },
];

export const ETIQUETA_ESTADO_CURADURIA: Record<EstadoCuraduria, string> = {
  verificado: 'Verificado',
  curado: 'Curado',
  inferido: 'Desglose inferido',
  pendiente_validacion: 'Pendiente de validación',
};
