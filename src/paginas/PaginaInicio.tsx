import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  GitBranch,
  GraduationCap,
  Layers,
  Search,
  Sprout,
} from 'lucide-react';
import imagenHero from '../assets/images/hero_amate_botanica_1796057715839.jpg';
import { LEXICO_COMPLETO, VARIANTES_DISPONIBLES } from '../datos/lexicoEnriquecido';
import { obtenerRaicesFrecuentes } from '../utilidades/auditoriaCatalogo';
import { buscarEntradasLexicas } from '../utilidades/normalizadorNahuatl';

const CONSULTAS_EJEMPLO = ['cualli', 'hueyi', "tla'tolli", 'agua', 'milpa'];

const IDS_FRASES_ESENCIALES = [
  '154-pialli',
  '80-keniwki',
  '96-kwalli',
  '227-ximopanolti',
  '202-tlein-motoka',
  '181-timoittazkeh',
];

export function PaginaInicio() {
  const [consulta, setConsulta] = useState('');
  const navegar = useNavigate();

  const palabraDelDia = useMemo(() => {
    const reales = LEXICO_COMPLETO.filter(
      (e) => e.categoria !== 'Morfema' && e.ejemplos.length > 0,
    );
    const ahora = new Date();
    const inicioAnio = new Date(ahora.getFullYear(), 0, 0);
    const diaDelAnio = Math.floor((ahora.getTime() - inicioAnio.getTime()) / 86_400_000);
    return reales[diaDelAnio % reales.length] ?? LEXICO_COMPLETO[0];
  }, []);

  const sugerenciasEnVivo = useMemo(() => {
    if (consulta.trim().length < 2) return [];
    return buscarEntradasLexicas(LEXICO_COMPLETO, consulta).slice(0, 5);
  }, [consulta]);

  const totalMorfemas = useMemo(
    () => LEXICO_COMPLETO.filter((e) => e.categoria === 'Morfema').length,
    [],
  );

  const frasesEsenciales = useMemo(() => {
    const mapa = new Map(LEXICO_COMPLETO.map((e) => [e.id, e]));
    return IDS_FRASES_ESENCIALES.map((id) => mapa.get(id)).filter((e) => Boolean(e));
  }, []);

  const raicesFrecuentes = useMemo(
    () => obtenerRaicesFrecuentes(LEXICO_COMPLETO, 6),
    [],
  );

  const manejarEnvio = (evento: FormEvent) => {
    evento.preventDefault();
    const limpia = consulta.trim();
    navegar(limpia ? `/diccionario?q=${encodeURIComponent(limpia)}` : '/diccionario');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-10 pb-16 space-y-16">
      {/* Hero editorial de dos columnas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8 py-2">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
              Archivo léxico, morfológico y pedagógico del náhuatl
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-stone-900 dark:text-slate-100 leading-[1.1]">
              Nāhuatlahtōlli: consulta viva entre variantes y raíces
            </h1>
            <p className="text-base sm:text-lg text-stone-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Busca en náhuatl o español con ortografía flexible, explora familias de palabras por
              raíz, compara variantes regionales y practica con lecciones breves.
            </p>
          </div>

          {/* Buscador rápido bidireccional */}
          <div className="space-y-3">
            <form onSubmit={manejarEnvio} className="relative">
              <label htmlFor="buscador-inicio" className="sr-only">
                Buscar palabra en náhuatl, español o raíz
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-5 h-5 text-stone-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="buscador-inicio"
                    type="search"
                    value={consulta}
                    onChange={(e) => setConsulta(e.target.value)}
                    placeholder="Busca en náhuatl, español o raíz (ej. cualli, kwalli, kal, agua)..."
                    className="w-full pl-11 pr-4 py-3.5 min-h-[48px] rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-[#9A3412] dark:focus:ring-teal-400"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Buscar</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {sugerenciasEnVivo.length > 0 && (
                <div
                  aria-label="Resultados rápidos"
                  className="mt-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#1A1D21] divide-y divide-stone-100 dark:divide-slate-800"
                >
                  {sugerenciasEnVivo.map(({ entrada }) => (
                    <Link
                      key={entrada.id}
                      to={`/diccionario/entrada/${encodeURIComponent(entrada.id)}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-stone-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-base font-semibold text-stone-900 dark:text-slate-100 truncate">
                          {entrada.palabraNahuatl}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-slate-400 truncate">
                          {entrada.varianteDialectal} · {entrada.categoria}
                        </p>
                      </div>
                      <p className="text-sm text-stone-700 dark:text-slate-300 shrink-0 max-w-[45%] truncate">
                        {entrada.traduccionEspanol}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
              <span>Pruebas ortográficas:</span>
              {CONSULTAS_EJEMPLO.map((termino) => (
                <button
                  key={termino}
                  type="button"
                  onClick={() => setConsulta(termino)}
                  className="px-2.5 py-1 rounded-md border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-stone-700 dark:text-slate-300 hover:border-[#9A3412] dark:hover:border-teal-400 hover:text-[#9A3412] dark:hover:text-teal-300 font-mono transition-colors cursor-pointer"
                >
                  {termino}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Columna visual editorial */}
        <figure className="lg:col-span-5 flex flex-col">
          <div className="flex-1 min-h-[260px] rounded-2xl overflow-hidden border border-stone-200 dark:border-slate-800 bg-stone-200 dark:bg-slate-800">
            <img
              src={imagenHero}
              alt="Papel amate artesanal sobre piedra volcánica junto a maíz criollo, pétalos de cempasúchil y pigmento mineral"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="mt-2.5 text-xs font-serif italic text-stone-500 dark:text-slate-400">
            Archivo visual — Papel amate, maíz criollo y pigmento mineral sobre piedra volcánica.
          </figcaption>
        </figure>
      </section>

      {/* Franja de Palabra del Día + Cifras del acervo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch border-y border-stone-200 dark:border-slate-800 py-8">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-slate-400">
            Palabra del día · {palabraDelDia.varianteDialectal}
          </p>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#9A3412] dark:text-teal-300">
              {palabraDelDia.palabraNahuatl}
            </h2>
            <p className="text-lg font-medium text-stone-800 dark:text-slate-200">
              {palabraDelDia.traduccionEspanol}
            </p>
          </div>
          {palabraDelDia.ejemplos[0] && (
            <p className="text-sm text-stone-600 dark:text-slate-400">
              <span className="italic text-stone-800 dark:text-slate-200">
                «{palabraDelDia.ejemplos[0].nahuatl}»
              </span>{' '}
              — {palabraDelDia.ejemplos[0].espanol}
            </p>
          )}
          <div className="pt-1">
            <Link
              to={`/diccionario/entrada/${encodeURIComponent(palabraDelDia.id)}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] dark:text-teal-300 hover:underline"
            >
              <span>Abrir ficha completa y familia léxica</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-stone-200 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-8 items-center">
          <div>
            <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
              {LEXICO_COMPLETO.length}
            </p>
            <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
              Entradas léxicas
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
              {totalMorfemas}
            </p>
            <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
              Morfemas catalogados
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
              {VARIANTES_DISPONIBLES.length}
            </p>
            <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
              Variantes regionales
            </p>
          </div>
        </div>
      </section>

      {/* Sección pedagógica 1: Frases esenciales para empezar */}
      <section aria-labelledby="titulo-frases-esenciales" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
              Primeros pasos en la lengua
            </p>
            <h2 id="titulo-frases-esenciales" className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-100 mt-1">
              Frases esenciales para empezar
            </h2>
          </div>
          <Link
            to="/practica"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] dark:text-teal-300 hover:underline whitespace-nowrap"
          >
            <span>Practicar en lección inicial</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {frasesEsenciales.map((entrada) => {
            if (!entrada) return null;
            return (
              <Link
                key={entrada.id}
                to={`/diccionario/entrada/${encodeURIComponent(entrada.id)}`}
                className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3 hover:border-[#9A3412] dark:hover:border-teal-400 transition-colors"
              >
                <div className="space-y-1">
                  <p className="text-xs text-stone-500 dark:text-slate-400">
                    {entrada.varianteDialectal}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                    {entrada.palabraNahuatl}
                  </h3>
                  <p className="text-sm font-medium text-stone-700 dark:text-slate-300">
                    {entrada.traduccionEspanol}
                  </p>
                </div>
                {entrada.ejemplos[0] && (
                  <p className="text-xs italic text-stone-500 dark:text-slate-400 pt-2 border-t border-stone-100 dark:border-slate-800">
                    «{entrada.ejemplos[0].nahuatl}» — {entrada.ejemplos[0].espanol}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Sección pedagógica 2: Cómo leer una ficha + Raíces frecuentes y familias léxicas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
              Guía rápida de consulta
            </p>
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100 mt-1">
              Cómo leer una ficha léxica
            </h2>
          </div>

          <dl className="space-y-3.5 text-sm">
            <div className="pb-3 border-b border-stone-100 dark:border-slate-800">
              <dt className="font-semibold text-stone-900 dark:text-slate-100">
                1. Variante dialectal y grafías equivalentes
              </dt>
              <dd className="text-stone-600 dark:text-slate-400 mt-0.5">
                Cada entrada indica su variante (Huasteca, Clásico o Sierra Norte de Puebla) y
                muestra escrituras alternativas (ej. <span className="font-mono">cualli / kwalli / kuali</span>).
              </dd>
            </div>
            <div className="pb-3 border-b border-stone-100 dark:border-slate-800">
              <dt className="font-semibold text-stone-900 dark:text-slate-100">
                2. Raíz clicable y familia léxica
              </dt>
              <dd className="text-stone-600 dark:text-slate-400 mt-0.5">
                Al pulsar la raíz (por ejemplo <span className="font-mono text-[#9A3412] dark:text-teal-300">kal</span> o{' '}
                <span className="font-mono text-[#9A3412] dark:text-teal-300">kwa</span>), accedes a todas las palabras
                emparentadas y al puente con cognados de otras regiones.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-900 dark:text-slate-100">
                3. Estado de curaduría y audio honesto
              </dt>
              <dd className="text-stone-600 dark:text-slate-400 mt-0.5">
                Cada ficha distingue entre desglose <em>curado</em> o <em>inferido</em>, señala si la raíz o
                traducción sigue en validación y muestra audio real solo cuando existe grabación.
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
                Conexión morfológica
              </p>
              <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100 mt-1">
                Raíces frecuentes y familias
              </h2>
            </div>
            <GitBranch className="w-5 h-5 text-[#9A3412] dark:text-teal-300 shrink-0 mt-1" aria-hidden="true" />
          </div>

          <p className="text-sm text-stone-600 dark:text-slate-400">
            Selecciona una raíz productiva para explorar su familia de palabras en el diccionario:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {raicesFrecuentes.map((item) => (
              <Link
                key={item.raizNormalizada}
                to={`/diccionario?raiz=${encodeURIComponent(item.raiz)}`}
                className="group p-4 rounded-xl border border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315] hover:border-[#9A3412] dark:hover:border-teal-400 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-base font-semibold text-[#9A3412] dark:text-teal-300">
                    {item.raiz}-
                  </span>
                  <span className="font-mono text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                    {item.total} entradas
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-stone-600 dark:text-slate-300 truncate">
                  {item.ejemplos.join(' · ')}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Módulos principales de la plataforma */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-100">
              Módulos de consulta y aprendizaje
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
              Herramientas conectadas entre sí para explorar la lengua desde el léxico, la práctica activa, la fonética y la morfología.
            </p>
          </div>
          <Link
            to="/historia"
            className="text-sm font-medium text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 whitespace-nowrap"
          >
            Leer historia de la lengua →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            to="/diccionario"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  01. Léxico y familias
                </span>
                <BookOpen className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Diccionario y Buscador
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Filtra por variante, categoría, campo semántico o curaduría; salta entre raíces y cognados.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
              Explorar acervo →
            </span>
          </Link>

          <Link
            to="/practica"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  02. Aprendizaje guiado
                </span>
                <GraduationCap className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Práctica y Lecciones
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Repasa con tarjetas de vocabulario, reconocimiento y armado guiado guardando tu avance local.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
              Comenzar práctica →
            </span>
          </Link>

          <Link
            to="/guia-dialectal"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  03. Variación y lectura
                </span>
                <Compass className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Guía Dialectal y Ortográfica
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Compara Náhuatl Clásico, Huasteco y Sierra Norte de Puebla con reglas de pronunciación.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
              Consultar comparativa →
            </span>
          </Link>

          <Link
            to="/saberes"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  04. Contexto cultural
                </span>
                <Sprout className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Campos Semánticos y Saberes
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Recorre ejes temáticos como milpa, naturaleza, cuerpo humano, parentesco y hogar.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
              Abrir ejes temáticos →
            </span>
          </Link>

          <Link
            to="/morfologia"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors md:col-span-2 lg:col-span-2"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  05. Estructura aglutinante conectada al acervo
                </span>
                <Layers className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Explorador y Constructor Morfológico
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Ensambla formas verbales y posesivas directamente con los verbos y sustantivos reales del diccionario, o descompón palabras automáticamente.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
              Construir y analizar →
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
