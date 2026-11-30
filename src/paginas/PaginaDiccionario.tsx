import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  History,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  CAMPOS_SEMANTICOS_DISPONIBLES,
  CATEGORIAS_DISPONIBLES,
  ESTADOS_CURADURIA_DISPONIBLES,
  LEXICO_COMPLETO,
  REPORTE_AUDITORIA,
  VARIANTES_DISPONIBLES,
} from '../datos/lexicoEnriquecido';
import type { EntradaDiccionario, EstadoCuraduria } from '../tipos/diccionario';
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
  const { entradaId } = useParams<{ entradaId?: string }>();
  const navegar = useNavigate();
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
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<EstadoCuraduria | ''>(
    () => (parametrosUrl.get('estado') as EstadoCuraduria | null) ?? '',
  );
  const [raizFiltro, setRaizFiltro] = useState(() => parametrosUrl.get('raiz') ?? '');
  const [soloSinRaiz, setSoloSinRaiz] = useState(
    () => parametrosUrl.get('sinRaiz') === '1',
  );
  const [vistaActiva, setVistaActiva] = useState<VistaDiccionario>('todos');
  const [auditoriaAbierta, setAuditoriaAbierta] = useState(false);

  const [favoritosIds, setFavoritosIds] = usarAlmacenLocal<string[]>('nahuatl_favoritos', []);
  const [historialIds, setHistorialIds] = usarAlmacenLocal<string[]>('nahuatl_historial', []);

  // Sincronizar si cambia la URL desde navegación externa
  useEffect(() => {
    const qUrl = parametrosUrl.get('q');
    const campoUrl = parametrosUrl.get('campo');
    const varianteUrl = parametrosUrl.get('variante');
    const raizUrl = parametrosUrl.get('raiz');
    const estadoUrl = parametrosUrl.get('estado') as EstadoCuraduria | null;
    const sinRaizUrl = parametrosUrl.get('sinRaiz');

    if (qUrl !== null && qUrl !== consulta) setConsulta(qUrl);
    if (campoUrl !== null && campoUrl !== campoSeleccionado) setCampoSeleccionado(campoUrl);
    if (varianteUrl !== null && varianteUrl !== varianteSeleccionada) {
      setVarianteSeleccionada(varianteUrl);
    }
    if (raizUrl !== null && raizUrl !== raizFiltro) setRaizFiltro(raizUrl);
    if (estadoUrl !== null && estadoUrl !== estadoSeleccionado) {
      setEstadoSeleccionado(estadoUrl);
    }
    if (sinRaizUrl !== null) setSoloSinRaiz(sinRaizUrl === '1');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parametrosUrl]);

  // Resolver ficha activa directamente desde la ruta compartible /diccionario/entrada/:entradaId
  const entradaActiva = useMemo(() => {
    if (!entradaId) return null;
    const decodificado = decodeURIComponent(entradaId);
    return LEXICO_COMPLETO.find((e) => e.id === decodificado) ?? null;
  }, [entradaId]);

  useEffect(() => {
    if (!entradaActiva) return;
    setHistorialIds((prev) =>
      [entradaActiva.id, ...prev.filter((id) => id !== entradaActiva.id)].slice(0, 20),
    );
  }, [entradaActiva, setHistorialIds]);

  const alternarFavorito = useCallback(
    (id: string) => {
      setFavoritosIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev],
      );
    },
    [setFavoritosIds],
  );

  const abrirDetalle = useCallback(
    (entrada: EntradaDiccionario) => {
      const query = parametrosUrl.toString();
      navegar(
        `/diccionario/entrada/${encodeURIComponent(entrada.id)}${query ? `?${query}` : ''}`,
      );
    },
    [navegar, parametrosUrl],
  );

  const cerrarDetalle = useCallback(() => {
    const query = parametrosUrl.toString();
    navegar(`/diccionario${query ? `?${query}` : ''}`);
  }, [navegar, parametrosUrl]);

  const filtrarPorRaiz = useCallback(
    (raiz: string) => {
      setVistaActiva('todos');
      setVarianteSeleccionada('');
      setCategoriaSeleccionada('');
      setCampoSeleccionado('');
      setEstadoSeleccionado('');
      setSoloSinRaiz(false);
      setRaizFiltro(raiz);
      setConsulta('');
      navegar(`/diccionario?raiz=${encodeURIComponent(raiz)}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navegar],
  );

  const limpiarFiltros = () => {
    setConsulta('');
    setVarianteSeleccionada('');
    setCategoriaSeleccionada('');
    setCampoSeleccionado('');
    setEstadoSeleccionado('');
    setRaizFiltro('');
    setSoloSinRaiz(false);
    setVistaActiva('todos');
    setParametrosUrl({});
    if (entradaId) navegar('/diccionario');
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
      return historialIds
        .map((id) => mapa.get(id))
        .filter((e): e is EntradaDiccionario => Boolean(e));
    }
    return LEXICO_COMPLETO;
  }, [vistaActiva, favoritosIds, historialIds]);

  const resultadosFiltrados = useMemo(() => {
    return buscarEntradasLexicas(entradasBaseVista, consulta, {
      variante: varianteSeleccionada || undefined,
      categoria: categoriaSeleccionada || undefined,
      campoSemantico: campoSeleccionado || undefined,
      estadoCuraduria: estadoSeleccionado || undefined,
      raiz: raizFiltro || undefined,
      soloSinRaiz,
    }).map((r) => r.entrada);
  }, [
    entradasBaseVista,
    consulta,
    varianteSeleccionada,
    categoriaSeleccionada,
    campoSeleccionado,
    estadoSeleccionado,
    raizFiltro,
    soloSinRaiz,
  ]);

  const agrupadasPorLetra = useMemo(() => {
    if (
      consulta.trim().length > 0 ||
      vistaActiva === 'recientes' ||
      Boolean(raizFiltro) ||
      soloSinRaiz
    ) {
      return null;
    }

    const grupos: Record<string, EntradaDiccionario[]> = {};
    for (const entrada of resultadosFiltrados) {
      let inicial = entrada.palabraNahuatl[0]
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (inicial === '-') inicial = '#';
      else if (!ALFABETO_NAHUATL.includes(inicial)) inicial = '?';

      if (!grupos[inicial]) grupos[inicial] = [];
      grupos[inicial].push(entrada);
    }
    return grupos;
  }, [resultadosFiltrados, consulta, vistaActiva, raizFiltro, soloSinRaiz]);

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
    Boolean(estadoSeleccionado) ||
    Boolean(raizFiltro) ||
    soloSinRaiz ||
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

      {/* Panel colapsable de auditoría y curaduría filológica */}
      <section aria-label="Auditoría del catálogo" className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21]">
        <button
          type="button"
          onClick={() => setAuditoriaAbierta((prev) => !prev)}
          aria-expanded={auditoriaAbierta}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <ClipboardCheck className="w-4 h-4 text-[#9A3412] dark:text-teal-300 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-stone-900 dark:text-slate-100">
              Estado de curaduría y auditoría del acervo
            </span>
            <span className="hidden sm:inline text-stone-500 dark:text-slate-400 font-mono text-xs tabular-nums">
              · {REPORTE_AUDITORIA.desglosesCurados} curados · {REPORTE_AUDITORIA.desglosesInferidos} inferidos · {REPORTE_AUDITORIA.entradasSinRaizExplicita.length} sin raíz explícita
            </span>
          </div>
          {auditoriaAbierta ? (
            <ChevronUp className="w-4 h-4 text-stone-500 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" aria-hidden="true" />
          )}
        </button>

        {auditoriaAbierta && (
          <div className="px-5 pb-5 pt-2 border-t border-stone-100 dark:border-slate-800 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="font-mono text-xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
                  {REPORTE_AUDITORIA.desglosesCurados} / {REPORTE_AUDITORIA.desglosesInferidos}
                </p>
                <p className="text-stone-500 dark:text-slate-400 mt-0.5">
                  Desglose curado vs. inferido
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-amber-800 dark:text-amber-300 tabular-nums">
                  {REPORTE_AUDITORIA.entradasSinRaizExplicita.length}
                </p>
                <p className="text-stone-500 dark:text-slate-400 mt-0.5">
                  Entradas sin raíz explícita
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
                  {REPORTE_AUDITORIA.ejemplosPendientesOComplementarios.length}
                </p>
                <p className="text-stone-500 dark:text-slate-400 mt-0.5">
                  Ejemplos por validar
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
                  {REPORTE_AUDITORIA.entradasConAudio} / {REPORTE_AUDITORIA.referenciasCognadosRotas.length}
                </p>
                <p className="text-stone-500 dark:text-slate-400 mt-0.5">
                  Con audio / cognados rotos
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setVistaActiva('todos');
                  setSoloSinRaiz(true);
                  setEstadoSeleccionado('');
                  setRaizFiltro('');
                }}
                className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-[#FBF9F5] dark:bg-[#111315] text-xs font-semibold text-stone-800 dark:text-slate-200 hover:border-[#9A3412] dark:hover:border-teal-400 cursor-pointer"
              >
                Filtrar {REPORTE_AUDITORIA.entradasSinRaizExplicita.length} entradas sin raíz explícita
              </button>
              <button
                type="button"
                onClick={() => {
                  setVistaActiva('todos');
                  setSoloSinRaiz(false);
                  setEstadoSeleccionado('pendiente_validacion');
                  setRaizFiltro('');
                }}
                className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-[#FBF9F5] dark:bg-[#111315] text-xs font-semibold text-stone-800 dark:text-slate-200 hover:border-[#9A3412] dark:hover:border-teal-400 cursor-pointer"
              >
                Filtrar pendientes de validación ({REPORTE_AUDITORIA.porEstadoCuraduria.pendiente_validacion})
              </button>
              <button
                type="button"
                onClick={() => {
                  setVistaActiva('todos');
                  setSoloSinRaiz(false);
                  setEstadoSeleccionado('curado');
                  setRaizFiltro('');
                }}
                className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-[#FBF9F5] dark:bg-[#111315] text-xs font-semibold text-stone-800 dark:text-slate-200 hover:border-[#9A3412] dark:hover:border-teal-400 cursor-pointer"
              >
                Ver fichas curadas ({REPORTE_AUDITORIA.porEstadoCuraduria.curado})
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Barra de controles: Buscador + Vistas + Filtros */}
      <section aria-label="Controles de búsqueda y filtrado" className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1">
            <label htmlFor="buscador-diccionario" className="sr-only">
              Buscar en náhuatl, español, raíces o ejemplos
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
              placeholder="Buscar en náhuatl, español, raíz o ejemplo (ej. cualli, kwalli, kal, agua)..."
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

          <div
            role="group"
            aria-label="Colección a mostrar"
            className="flex flex-wrap sm:inline-flex w-full lg:w-auto items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-slate-800/90 border border-stone-200 dark:border-slate-700"
          >
            <button
              type="button"
              onClick={() => setVistaActiva('todos')}
              className={`flex-1 sm:flex-initial justify-center px-2.5 sm:px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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
              className={`flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                vistaActiva === 'favoritos'
                  ? 'bg-white dark:bg-[#1A1D21] text-[#9A3412] dark:text-teal-300 shadow-xs'
                  : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Favoritos</span>
              <span className="font-mono tabular-nums">({favoritosIds.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setVistaActiva('recientes')}
              className={`flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                vistaActiva === 'recientes'
                  ? 'bg-white dark:bg-[#1A1D21] text-[#9A3412] dark:text-teal-300 shadow-xs'
                  : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Recientes</span>
              <span className="font-mono tabular-nums">({historialIds.length})</span>
            </button>
          </div>
        </div>

        {/* Nota discreta de normalización ortográfica o filtro de familia */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {notaEquivalencia && (
            <p className="text-[#9A3412] dark:text-teal-300 font-medium">
              {notaEquivalencia}
            </p>
          )}
          {raizFiltro && (
            <div className="inline-flex items-center gap-2 text-stone-700 dark:text-slate-200">
              <span>
                Mostrando familia léxica de la raíz{' '}
                <strong className="font-mono text-[#9A3412] dark:text-teal-300">
                  {raizFiltro}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setRaizFiltro('')}
                className="underline hover:text-[#9A3412] dark:hover:text-teal-300 cursor-pointer"
              >
                Quitar filtro de raíz
              </button>
            </div>
          )}
          {soloSinRaiz && (
            <div className="inline-flex items-center gap-2 text-amber-800 dark:text-amber-300">
              <span>Mostrando únicamente entradas sin raíz explícita (auditoría pendiente)</span>
              <button
                type="button"
                onClick={() => setSoloSinRaiz(false)}
                className="underline cursor-pointer"
              >
                Quitar
              </button>
            </div>
          )}
        </div>

        {/* Cuatro selectores de filtro equilibrados */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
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

          <div>
            <label htmlFor="filtro-curaduria" className="block text-xs font-medium text-stone-500 dark:text-slate-400 mb-1">
              Estado de curaduría
            </label>
            <select
              id="filtro-curaduria"
              value={estadoSeleccionado}
              onChange={(e) => setEstadoSeleccionado(e.target.value as EstadoCuraduria | '')}
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-sm text-stone-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#9A3412] dark:focus:ring-teal-400"
            >
              <option value="">Todos los estados</option>
              {ESTADOS_CURADURIA_DISPONIBLES.map((estado) => (
                <option key={estado.valor} value={estado.valor}>
                  {estado.etiqueta}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Aviso si se abrió una URL de entrada inexistente */}
      {entradaId && !entradaActiva && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
          <span>
            No encontramos una ficha con el identificador «{decodeURIComponent(entradaId)}». Puedes buscar el término en el catálogo.
          </span>
          <button
            type="button"
            onClick={cerrarDetalle}
            className="font-semibold underline cursor-pointer"
          >
            Volver al diccionario
          </button>
        </div>
      )}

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
                    alFiltrarPorRaiz={filtrarPorRaiz}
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
              alFiltrarPorRaiz={filtrarPorRaiz}
            />
          ))}
        </div>
      )}

      <DetalleEntradaModal
        entrada={entradaActiva}
        todasLasEntradas={LEXICO_COMPLETO}
        esFavorito={entradaActiva ? favoritosIds.includes(entradaActiva.id) : false}
        alAlternarFavorito={alternarFavorito}
        alSeleccionarEntrada={abrirDetalle}
        alFiltrarPorRaiz={filtrarPorRaiz}
        alCerrar={cerrarDetalle}
      />
    </div>
  );
}
