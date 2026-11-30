import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, History, RotateCcw, Search, X } from 'lucide-react';
import {
  CAMPOS_SEMANTICOS_DISPONIBLES,
  CATEGORIAS_DISPONIBLES,
  LEXICO_COMPLETO,
  VARIANTES_DISPONIBLES,
} from '../datos/lexicoEnriquecido';
import type { EntradaLexica } from '../tipos/lexico';
import {
  buscarEntradasLexicas,
  describirEquivalenciaOrtografica,
} from '../utilidades/normalizadorNahuatl';
import { usarAlmacenLocal } from '../hooks/usarAlmacenLocal';
import { FichaLexica } from '../componentes/FichaLexica';
import { DetalleEntradaModal } from '../componentes/DetalleEntradaModal';

type VistaDiccionario = 'todos' | 'favoritos' | 'recientes';

const ALFABETO_NAHUATL = 'ACHEIKLMNOPSTWXY#?'.split('');

export function PaginaDiccionario() {
  const [parametrosUrl, setParametrosUrl] = useSearchParams();
  const [consulta, setConsulta] = useState(() => parametrosUrl.get('q') ?? '');
  const [varianteSeleccionada, setVarianteSeleccionada] = useState(
    () => parametrosUrl.get('variante') ?? '',
  );
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(
    () => parametrosUrl.get('categoria') ?? '',
  );
  const [campoSeleccionado, setCampoSeleccionado] = useState(
    () => parametrosUrl.get('campo') ?? '',
  );
  const [vistaActiva, setVistaActiva] = useState<VistaDiccionario>('todos');
  const [entradaActiva, setEntradaActiva] = useState<EntradaLexica | null>(null);

  const [favoritosIds, setFavoritosIds] = usarAlmacenLocal<string[]>('nahuatl_favoritos', []);
  const [historialIds, setHistorialIds] = usarAlmacenLocal<string[]>('nahuatl_historial', []);

  // Sincronizar si cambia la URL desde navegación externa
  useEffect(() => {
    const qUrl = parametrosUrl.get('q');
    const campoUrl = parametrosUrl.get('campo');
    const varianteUrl = parametrosUrl.get('variante');
    if (qUrl !== null && qUrl !== consulta) setConsulta(qUrl);
    if (campoUrl !== null && campoUrl !== campoSeleccionado) setCampoSeleccionado(campoUrl);
    if (varianteUrl !== null && varianteUrl !== varianteSeleccionada) {
      setVarianteSeleccionada(varianteUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parametrosUrl]);

  const alternarFavorito = (id: string) => {
    setFavoritosIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev],
    );
  };

  const abrirDetalle = (entrada: EntradaLexica) => {
    setEntradaActiva(entrada);
    setHistorialIds((prev) => [entrada.id, ...prev.filter((id) => id !== entrada.id)].slice(0, 20));
  };

  const limpiarFiltros = () => {
    setConsulta('');
    setVarianteSeleccionada('');
    setCategoriaSeleccionada('');
    setCampoSeleccionado('');
    setVistaActiva('todos');
    setParametrosUrl({});
  };

  const notaEquivalencia = useMemo(
    () => describirEquivalenciaOrtografica(consulta),
    [consulta],
  );

  const entradasBaseVista = useMemo(() => {
    if (vistaActiva === 'favoritos') {
      const conjunto = new Set(favoritosIds);
      return LEXICO_COMPLETO.filter((e) => conjunto.has(e.id));
    }
    if (vistaActiva === 'recientes') {
      const mapa = new Map(LEXICO_COMPLETO.map((e) => [e.id, e]));
      return historialIds.map((id) => mapa.get(id)).filter((e): e is EntradaLexica => Boolean(e));
    }
    return LEXICO_COMPLETO;
  }, [vistaActiva, favoritosIds, historialIds]);

  const resultadosFiltrados = useMemo(() => {
    return buscarEntradasLexicas(entradasBaseVista, consulta, {
      variante: varianteSeleccionada || undefined,
      categoria: categoriaSeleccionada || undefined,
      campoSemantico: campoSeleccionado || undefined,
    }).map((r) => r.entrada);
  }, [
    entradasBaseVista,
    consulta,
    varianteSeleccionada,
    categoriaSeleccionada,
    campoSeleccionado,
  ]);

  const agrupadasPorLetra = useMemo(() => {
    if (consulta.trim().length > 0 || vistaActiva === 'recientes') {
      return null; // Cuando hay búsqueda activa o historial, mostrar ordenadas por relevancia o recencia
    }

    const grupos: Record<string, EntradaLexica[]> = {};
    for (const entrada of resultadosFiltrados) {
      let inicial = entrada.termino[0]
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (inicial === '-') inicial = '#';
      else if (!ALFABETO_NAHUATL.includes(inicial)) inicial = '?';

      if (!grupos[inicial]) grupos[inicial] = [];
      grupos[inicial].push(entrada);
    }
    return grupos;
  }, [resultadosFiltrados, consulta, vistaActiva]);

  const letrasPresentes = useMemo(() => {
    if (!agrupadasPorLetra) return [];
    return Object.keys(agrupadasPorLetra).sort((a, b) => {
      if (a === '#') return 1;
      if (b === '#') return -1;
      if (a === '?') return 1;
      if (b === '?') return -1;
      return a.localeCompare(b, 'es');
    });
  }, [agrupadasPorLetra]);

  const hayFiltrosActivos =
    Boolean(consulta.trim()) ||
    Boolean(varianteSeleccionada) ||
    Boolean(categoriaSeleccionada) ||
    Boolean(campoSeleccionado) ||
    vistaActiva !== 'todos';

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-10 pb-16 space-y-8">
      {/* Cabecera */}
      <header className="space-y-2 border-b border-stone-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
          Diccionario y buscador bidireccional
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100">
            Acervo Léxico del Náhuatl
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-xs font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restablecer filtros</span>
              </button>
            )}
            <p className="text-sm text-stone-600 dark:text-slate-400 font-mono tabular-nums">
              {resultadosFiltrados.length}{' '}
              {resultadosFiltrados.length === 1 ? 'entrada mostrada' : 'entradas mostradas'}
            </p>
          </div>
        </div>
      </header>

      {/* Barra de controles: Buscador + Vistas + Filtros */}
      <section aria-label="Controles de búsqueda y filtrado" className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          {/* Input principal */}
          <div className="relative flex-1">
            <label htmlFor="buscador-diccionario" className="sr-only">
              Buscar en náhuatl o español
            </label>
            <Search
              className="w-5 h-5 text-stone-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="buscador-diccionario"
              type="search"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="Buscar en náhuatl o español (ej. cualli, kwalli, quiahuitl, agua)..."
              className="w-full pl-11 pr-10 py-3 min-h-[46px] rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-[#9A3412] dark:focus:ring-teal-400"
            />
            {consulta && (
              <button
                type="button"
                onClick={() => setConsulta('')}
                aria-label="Limpiar texto de búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Control segmentado: Todo / Favoritos / Recientes */}
          <div
            role="group"
            aria-label="Colección a mostrar"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-slate-800/90 border border-stone-200 dark:border-slate-700 self-start lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setVistaActiva('todos')}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vistaActiva === 'todos'
                  ? 'bg-white dark:bg-[#1A1D21] text-stone-900 dark:text-slate-100 shadow-xs'
                  : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              Todo el léxico
            </button>
            <button
              type="button"
              onClick={() => setVistaActiva('favoritos')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vistaActiva === 'favoritos'
                  ? 'bg-white dark:bg-[#1A1D21] text-[#9A3412] dark:text-teal-300 shadow-xs'
                  : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Favoritos</span>
              <span className="font-mono tabular-nums">({favoritosIds.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setVistaActiva('recientes')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vistaActiva === 'recientes'
                  ? 'bg-white dark:bg-[#1A1D21] text-[#9A3412] dark:text-teal-300 shadow-xs'
                  : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recientes</span>
              <span className="font-mono tabular-nums">({historialIds.length})</span>
            </button>
          </div>
        </div>

        {/* Nota discreta de normalización ortográfica */}
        {notaEquivalencia && (
          <p className="text-xs text-[#9A3412] dark:text-teal-300 font-medium">
            {notaEquivalencia}
          </p>
        )}

        {/* Tres selectores de filtro equilibrados */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <label htmlFor="filtro-variante" className="block text-xs font-medium text-stone-500 dark:text-slate-400 mb-1">
              Variante dialectal
            </label>
            <select
              id="filtro-variante"
              value={varianteSeleccionada}
              onChange={(e) => setVarianteSeleccionada(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-sm text-stone-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#9A3412] dark:focus:ring-teal-400"
            >
              <option value="">Todas las variantes</option>
              {VARIANTES_DISPONIBLES.map((variante) => (
                <option key={variante} value={variante}>
                  {variante}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-categoria" className="block text-xs font-medium text-stone-500 dark:text-slate-400 mb-1">
              Categoría gramatical
            </label>
            <select
              id="filtro-categoria"
              value={categoriaSeleccionada}
              onChange={(e) => setCategoriaSeleccionada(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-sm text-stone-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#9A3412] dark:focus:ring-teal-400"
            >
              <option value="">Todas las categorías</option>
              {CATEGORIAS_DISPONIBLES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-campo" className="block text-xs font-medium text-stone-500 dark:text-slate-400 mb-1">
              Campo semántico
            </label>
            <select
              id="filtro-campo"
              value={campoSeleccionado}
              onChange={(e) => setCampoSeleccionado(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-sm text-stone-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#9A3412] dark:focus:ring-teal-400"
            >
              <option value="">Todos los campos</option>
              {CAMPOS_SEMANTICOS_DISPONIBLES.map((campo) => (
                <option key={campo} value={campo}>
                  {campo}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Índice alfabético cuando no hay búsqueda libre */}
      {agrupadasPorLetra && letrasPresentes.length > 0 && (
        <nav aria-label="Índice alfabético" className="flex flex-wrap gap-1.5 pt-1">
          {letrasPresentes.map((letra) => (
            <button
              key={letra}
              type="button"
              onClick={() => {
                document
                  .getElementById(`seccion-letra-${letra}`)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="min-w-[36px] min-h-[36px] px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] text-xs font-mono font-semibold text-stone-700 dark:text-slate-300 hover:border-[#9A3412] dark:hover:border-teal-400 hover:text-[#9A3412] dark:hover:text-teal-300 transition-colors cursor-pointer"
            >
              {letra}
            </button>
          ))}
        </nav>
      )}

      {/* Resultados */}
      {resultadosFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] p-10 text-center space-y-4">
          <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100">
            {vistaActiva === 'favoritos' && favoritosIds.length === 0
              ? 'Aún no tienes palabras guardadas en favoritos'
              : vistaActiva === 'recientes' && historialIds.length === 0
                ? 'Todavía no has consultado fichas léxicas recientemente'
                : 'No se encontraron entradas con estos criterios'}
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-400 max-w-md mx-auto">
            {vistaActiva === 'favoritos'
              ? 'Pulsa el icono de marcador en cualquier ficha léxica para guardarla en esta lista persistente.'
              : vistaActiva === 'recientes'
                ? 'Al abrir cualquier ficha completa del diccionario, quedará registrada aquí para acceso rápido.'
                : 'Prueba otra grafía (por ejemplo cualli / kwalli, hueyi / weyi) o restablece los filtros activos.'}
          </p>
          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
            >
              Mostrar todo el diccionario
            </button>
          )}
        </div>
      ) : agrupadasPorLetra ? (
        <div className="space-y-12">
          {letrasPresentes.map((letra) => (
            <section
              key={letra}
              id={`seccion-letra-${letra}`}
              className="scroll-mt-24 space-y-5"
            >
              <div className="flex items-baseline justify-between border-b border-stone-200 dark:border-slate-800 pb-2">
                <h2 className="font-serif text-2xl font-semibold text-[#9A3412] dark:text-teal-300">
                  {letra === '#'
                    ? 'Morfemas y afijos'
                    : letra === '?'
                      ? 'Otras entradas'
                      : `Letra ${letra}`}
                </h2>
                <span className="text-xs font-mono text-stone-500 dark:text-slate-400 tabular-nums">
                  {agrupadasPorLetra[letra].length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {agrupadasPorLetra[letra].map((entrada) => (
                  <FichaLexica
                    key={entrada.id}
                    entrada={entrada}
                    esFavorito={favoritosIds.includes(entrada.id)}
                    alAlternarFavorito={alternarFavorito}
                    alAbrirDetalle={abrirDetalle}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resultadosFiltrados.map((entrada) => (
            <FichaLexica
              key={entrada.id}
              entrada={entrada}
              esFavorito={favoritosIds.includes(entrada.id)}
              alAlternarFavorito={alternarFavorito}
              alAbrirDetalle={abrirDetalle}
            />
          ))}
        </div>
      )}

      <DetalleEntradaModal
        entrada={entradaActiva}
        esFavorito={entradaActiva ? favoritosIds.includes(entradaActiva.id) : false}
        alAlternarFavorito={alternarFavorito}
        alCerrar={() => setEntradaActiva(null)}
      />
    </div>
  );
}
