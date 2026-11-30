import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Layers, Search, Sprout } from 'lucide-react';
import imagenHero from '../assets/images/hero_amate_botanica_1796057715839.jpg';
import { LEXICO_COMPLETO, VARIANTES_DISPONIBLES } from '../datos/lexicoEnriquecido';
import { buscarEntradasLexicas } from '../utilidades/normalizadorNahuatl';

const CONSULTAS_EJEMPLO = ['cualli', 'hueyi', "tla'tolli", 'agua', 'milpa'];

export function PaginaInicio() {
  const [consulta, setConsulta] = useState('');
  const navegar = useNavigate();

  const palabraDelDia = useMemo(() => {
    const reales = LEXICO_COMPLETO.filter(
      (e) => e.categoriaGramatical !== 'Morfema' && e.ejemplos.length > 0,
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
    () => LEXICO_COMPLETO.filter((e) => e.categoriaGramatical === 'Morfema').length,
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
              Archivo léxico y morfológico del náhuatl
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-stone-900 dark:text-slate-100 leading-[1.1]">
              Nāhuatlahtōlli: consulta viva entre variantes y raíces
            </h1>
            <p className="text-base sm:text-lg text-stone-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Explora vocabulario en náhuatl y español con búsqueda ortográfica flexible, desglose
              morfológico de prefijos y raíces, comparativa regional y saberes culturales.
            </p>
          </div>

          {/* Buscador rápido bidireccional */}
          <div className="space-y-3">
            <form onSubmit={manejarEnvio} className="relative">
              <label htmlFor="buscador-inicio" className="sr-only">
                Buscar palabra en náhuatl o español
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
                    placeholder="Busca en náhuatl o español (ej. cualli, kwalli, agua)..."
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
                      to={`/diccionario?q=${encodeURIComponent(entrada.termino)}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-stone-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-base font-semibold text-stone-900 dark:text-slate-100 truncate">
                          {entrada.termino}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-slate-400 truncate">
                          {entrada.varianteDialectal} · {entrada.categoriaGramatical}
                        </p>
                      </div>
                      <p className="text-sm text-stone-700 dark:text-slate-300 shrink-0 max-w-[45%] truncate">
                        {entrada.definicion}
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
              {palabraDelDia.termino}
            </h2>
            <p className="text-lg font-medium text-stone-800 dark:text-slate-200">
              {palabraDelDia.definicion}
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
              to={`/diccionario?q=${encodeURIComponent(palabraDelDia.termino)}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] dark:text-teal-300 hover:underline"
            >
              <span>Ver ficha y morfología</span>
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

      {/* Módulos principales de la plataforma */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-100">
              Módulos de consulta y aprendizaje
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
              Herramientas diseñadas para explorar la lengua desde el léxico, la fonética, la cultura y la estructura aglutinante.
            </p>
          </div>
          <Link
            to="/historia"
            className="text-sm font-medium text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 whitespace-nowrap"
          >
            Leer historia de la lengua →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/diccionario"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  01. Léxico bidireccional
                </span>
                <BookOpen className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Diccionario y Buscador Inteligente
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Filtra por variante dialectal, categoría gramatical y campo semántico. Guarda favoritos y revisa tu historial reciente.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
              Explorar acervo →
            </span>
          </Link>

          <Link
            to="/guia-dialectal"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  02. Variación y escritura
                </span>
                <Compass className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Guía Dialectal y Ortográfica
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Compara el Náhuatl Clásico, Huasteco y Sierra Norte de Puebla junto con reglas prácticas de lectura y pronunciación.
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
                  03. Contexto cultural
                </span>
                <Sprout className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Campos Semánticos y Saberes
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Recorre ejes temáticos como la milpa y gastronomía, naturaleza, cuerpo humano, parentesco y vida cotidiana.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
              Abrir ejes temáticos →
            </span>
          </Link>

          <Link
            to="/morfologia"
            className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                  04. Estructura aglutinante
                </span>
                <Layers className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                Explorador Morfológico Interactivo
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Ensambla palabras combinando prefijos, raíces y sufijos o descompón términos completos automáticamente.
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
