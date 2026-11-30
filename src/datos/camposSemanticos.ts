import type { CampoSemantico } from '../tipos/diccionario';
import imagenMilpa from '../assets/images/saber_milpa_maiz_1796057716595.jpg';
import imagenHuasteca from '../assets/images/saber_huasteca_niebla_1796057716553.jpg';
import imagenCodice from '../assets/images/historia_amoxtli_codice_1796057716804.jpg';
import imagenAmate from '../assets/images/hero_amate_botanica_1796057715839.jpg';

export interface EjeCultural {
  id: string;
  campoSemantico: CampoSemantico;
  tituloNahuatl: string;
  tituloEspanol: string;
  resumenCultural: string;
  contextoProfundo: string;
  expresionClave: {
    nahuatl: string;
    espanol: string;
    nota: string;
  };
  imagen?: string;
  pieImagen?: string;
}

export const EJES_SABERES: EjeCultural[] = [
  {
    id: 'gastronomia-milpa',
    campoSemantico: 'Gastronomía y milpa',
    tituloNahuatl: 'Mīlpah iwan Tlakwalli',
    tituloEspanol: 'Gastronomía y milpa',
    resumenCultural: 'El sistema de la milpa articula maíz, frijol, calabaza y chile como sustento físico y ceremonial.',
    contextoProfundo:
      'En las comunidades nahuas, el maíz (sentli / cintli) no es solo un cultivo: recibe trato respetuoso como ser vivo. Las palabras ligadas a la cocina —como tlaxkalli (tortilla), kōmitl (olla de barro) y elotl (elote tierno)— conservan raíces de enorme antigüedad.',
    expresionClave: {
      nahuatl: 'Nikpixka sentli ipan milpan.',
      espanol: 'Cosecho el maíz en la milpa.',
      nota: 'El locativo -pan indica «en / sobre la superficie de».',
    },
    imagen: imagenMilpa,
    pieImagen: 'Fig. 1 — Maíz criollo, flor de calabaza y cacao sobre petate tradicional.',
  },
  {
    id: 'naturaleza-cosmos',
    campoSemantico: 'Naturaleza y cosmos',
    tituloNahuatl: 'Tlalli, Ātl iwan Ilwikatl',
    tituloEspanol: 'Naturaleza y cosmos',
    resumenCultural: 'El territorio vivo se nombra desde la relación entre el agua, el cerro, el viento y los astros.',
    contextoProfundo:
      'La cosmovisión nahua concibe el entorno como una red de fuerzas complementarias: tōnatiw (el sol que calienta), mētstli (la luna), ehekatl (el viento) y āltepētl (agua y cerro, origen de la palabra para pueblo o ciudad).',
    expresionClave: {
      nahuatl: 'Ilwikatl xoxowik iwan mētstli kwalli nezi.',
      espanol: 'El cielo es azul y la luna se ve hermosa.',
      nota: '«Xoxowik» abarca tanto tonos verdes como azules en la naturaleza.',
    },
    imagen: imagenHuasteca,
    pieImagen: 'Fig. 2 — Sierra de la Huasteca entre niebla matinal, agua y montaña (āltepētl).',
  },
  {
    id: 'cuerpo-humano',
    campoSemantico: 'Cuerpo humano',
    tituloNahuatl: 'Tonakayo iwan Yōllōtl',
    tituloEspanol: 'Cuerpo humano',
    resumenCultural: 'Las partes del cuerpo funcionan también como metáforas espaciales y centros anímicos.',
    contextoProfundo:
      'En náhuatl, muchos términos anatómicos —como yōllōtl (corazón, ligado a yōli «vivir»), ixtololo (ojos) y nenepilli (lengua)— se utilizan casi siempre con prefijos posesivos (noyōllo «mi corazón») y estructuran expresiones emocionales y de salud.',
    expresionClave: {
      nahuatl: 'Noyōllo tlazohtla, kwalli iyōl.',
      espanol: 'Mi corazón ama; tiene buen ánimo.',
      nota: '«Yōl-» une las nociones de vida, movimiento interior y afecto.',
    },
    imagen: imagenAmate,
    pieImagen: 'Fig. 3 — Papel amate, pigmento mineral y pétalos de cempasúchil sobre basalto.',
  },
  {
    id: 'parentesco-comunidad',
    campoSemantico: 'Parentesco y comunidad',
    tituloNahuatl: 'Teikneliliztli iwan Altepētl',
    tituloEspanol: 'Parentesco y comunidad',
    resumenCultural: 'Fórmulas de cortesía, vínculos familiares y saludo comunitario que sostienen el tejido social.',
    contextoProfundo:
      'Los términos de parentesco (notah «mi padre», nonan «mi madre», noknīw «mi hermano/a») y fórmulas como ¡Ximopanolti! («¡Bienvenido! / Pase usted») reflejan un sistema de reciprocidad y respeto intergeneracional.',
    expresionClave: {
      nahuatl: 'Ximopanolti nokalko, noknīw.',
      espanol: 'Bienvenido a mi casa, hermano.',
      nota: 'El prefijo reflexivo honorífico «mo-» eleva el trato cortés hacia quien llega.',
    },
    imagen: imagenCodice,
    pieImagen: 'Fig. 4 — Códice en papel amate con escenas de diálogo y reciprocidad comunitaria.',
  },
  {
    id: 'vida-cotidiana',
    campoSemantico: 'Vida cotidiana y hogar',
    tituloNahuatl: 'Kalli iwan Tekitl',
    tituloEspanol: 'Vida cotidiana y hogar',
    resumenCultural: 'Objetos domésticos, vivienda, vestimenta y labores diarias del hogar y el mercado.',
    contextoProfundo:
      'Desde la arquitectura doméstica (kalli «casa», kaltenko «entrada», petlatl «estera tejida») hasta la vida económica del tiankistli (mercado o tianguis), el léxico cotidiano conserva términos adoptados ampliamente en el español de México.',
    expresionClave: {
      nahuatl: 'Niyaz tiankisko iwan teipan kalko.',
      espanol: 'Iré al mercado y después a casa.',
      nota: 'El sufijo locativo «-ko» indica dirección o interior de un espacio.',
    },
  },
];
