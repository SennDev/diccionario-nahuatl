import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Check,
  Copy,
  GitBranch,
  Layers,
  Link2,
  X,
} from 'lucide-react';
import { ETIQUETA_ESTADO_CURADURIA } from '../datos/lexicoEnriquecido';
import type {
  EntradaDiccionario,
  OrigenContenido,
  SegmentoMorfologico,
} from '../tipos/diccionario';
import {
  obtenerCognados,
  obtenerFamiliaPorRaiz,
} from '../utilidades/auditoriaCatalogo';
import { ReproductorAudioEntrada } from './ReproductorAudioEntrada';

interface PropiedadesDetalleEntrada {
  entrada: EntradaDiccionario | null;
  todasLasEntradas: EntradaDiccionario[];
  esFavorito: boolean;
  alAlternarFavorito: (id: string) => void;
  alSeleccionarEntrada: (entrada: EntradaDiccionario) => void;
  alFiltrarPorRaiz: (raiz: string) => void;
  alCerrar: () => void;
}

const FUNCION_TEXTO: Record<SegmentoMorfologico['funcion'], string> = {
  prefijo: 'Prefijo',
  raiz: 'Raíz léxica',
  sufijo: 'Sufijo',
  absolutivo: 'Sufijo absolutivo',
};

const ETIQUETA_ORIGEN_EJEMPLO: Record<OrigenContenido, string> = {
  original_verificado: 'Ejemplo verificado',
  original_con_traduccion: 'Traducción incluida en fuente base',
  traduccion_complementaria: 'Traducción editorial complementaria (por validar)',
  curado_editorial: 'Ejemplo curado editorialmente',
  pendiente_validacion: 'Traducción pendiente de validación',
};

export function DetalleEntradaModal({
  entrada,
  todasLasEntradas,
  esFavorito,
  alAlternarFavorito,
  alSeleccionarEntrada,
  alFiltrarPorRaiz,
  alCerrar,
}: PropiedadesDetalleEntrada) {
  const [estadoCopiado, setEstadoCopiado] = useState<'ninguno' | 'texto' | 'enlace'>('ninguno');
  const contenedorDialogoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEstadoCopiado('ninguno');
    if (contenedorDialogoRef.current) {
      contenedorDialogoRef.current.scrollTop = 0;
    }
    if (!entrada) return;

    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        alCerrar();
      }
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [entrada, alCerrar]);

  const familiaLexica = useMemo(() => {
    if (!entrada || entrada.raizPendiente || !entrada.raiz.trim()) return [];
    return obtenerFamiliaPorRaiz(
      todasLasEntradas,
      entrada.raiz,
      entrada.id,
      entrada.categoria,
    );
  }, [entrada, todasLasEntradas]);

  const cognados = useMemo(() => {
    if (!entrada) return [];
    return obtenerCognados(entrada, todasLasEntradas);
  }, [entrada, todasLasEntradas]);

  if (!entrada) return null;

  const urlCompartible = `${window.location.origin}${window.location.pathname}#/diccionario/entrada/${encodeURIComponent(entrada.id)}`;

  const copiarTexto = async () => {
    try {
      await navigator.clipboard.writeText(
        `${entrada.palabraNahuatl} (${entrada.varianteDialectal}) — ${entrada.traduccionEspanol}`,
      );
      setEstadoCopiado('texto');
      setTimeout(() => setEstadoCopiado('ninguno'), 1800);
    } catch {
      // Portapapeles no disponible
    }
  };

  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(urlCompartible);
      setEstadoCopiado('enlace');
      setTimeout(() => setEstadoCopiado('ninguno'), 1800);
    } catch {
      // Portapapeles no disponible
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
      role="presentation"
      onClick={alCerrar}
    >
      <div
        key={entrada.id}
        ref={contenedorDialogoRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalle-entrada"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FBF9F5] dark:bg-[#1A1D21] border border-stone-300 dark:border-slate-700 rounded-2xl p-6 sm:p-8 text-stone-900 dark:text-slate-100"
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
              {entrada.varianteDialectal} · {entrada.categoria} · {entrada.campoSemantico} ·{' '}
              <span className="text-[#9A3412] dark:text-teal-300 font-semibold">
                {ETIQUETA_ESTADO_CURADURIA[entrada.estadoCuraduria]}
              </span>
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2
                id="titulo-detalle-entrada"
                className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100"
              >
                {entrada.palabraNahuatl}
              </h2>
              {entrada.transcripcionAfi && (
                <span className="font-mono text-sm text-stone-600 dark:text-slate-300">
                  {entrada.transcripcionAfi}
                </span>
              )}
            </div>
            {entrada.variantesOrtograficas.length > 0 && (
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Grafías equivalentes:{' '}
                <span className="font-mono text-stone-700 dark:text-slate-300">
                  {entrada.variantesOrtograficas.join(' · ')}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar ficha léxica"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Definición y audio */}
        <div className="py-5 border-b border-stone-200 dark:border-slate-800 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Definición en español
            </h3>
            <p className="mt-2 text-lg font-medium text-stone-900 dark:text-slate-100 leading-relaxed">
              {entrada.traduccionEspanol}
            </p>
          </div>
          <ReproductorAudioEntrada url={entrada.audioUrl} etiqueta="Pronunciación del término" />
        </div>

        {/* Desglose morfológico + Familia léxica por raíz */}
        <div className="py-5 border-b border-stone-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Estructura morfológica ({entrada.origenDesglose === 'curado' ? 'Curado' : 'Inferido'})
            </h3>
            {entrada.raizPendiente || !entrada.raiz.trim() ? (
              <span className="text-xs font-medium text-amber-800 dark:text-amber-300">
                Raíz pendiente de validación
              </span>
            ) : (
              <button
                type="button"
                onClick={() => alFiltrarPorRaiz(entrada.raiz)}
                className="font-mono text-xs font-semibold text-[#9A3412] dark:text-teal-300 hover:underline cursor-pointer"
              >
                Raíz: {entrada.raiz} (ver familia en catálogo →)
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-stone-200 dark:border-slate-800 text-xs text-stone-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">Morfema</th>
                  <th className="py-2 pr-4 font-medium">Función</th>
                  <th className="py-2 font-medium">Significado o glosa</th>
                </tr>
              </thead>
              <tbody>
                {entrada.desglose.map((seg, idx) => (
                  <tr
                    key={`${seg.forma}-${idx}`}
                    className="border-b border-stone-100 dark:border-slate-800/60 last:border-b-0"
                  >
                    <td className="py-2.5 pr-4 font-mono font-semibold text-[#9A3412] dark:text-teal-300 whitespace-nowrap">
                      {seg.forma}
                    </td>
                    <td className="py-2.5 pr-4 text-stone-700 dark:text-slate-300 whitespace-nowrap">
                      {FUNCION_TEXTO[seg.funcion]}
                    </td>
                    <td className="py-2.5 text-stone-600 dark:text-slate-400">
                      {seg.glosa}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Familia léxica por raíz */}
          {familiaLexica.length > 0 && (
            <div className="pt-3 border-t border-stone-200/70 dark:border-slate-800/70 space-y-2">
              <p className="text-xs font-semibold text-stone-600 dark:text-slate-300">
                Familia léxica de «{entrada.raiz}» ({familiaLexica.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {familiaLexica.map((pariente) => (
                  <button
                    key={pariente.id}
                    type="button"
                    onClick={() => alSeleccionarEntrada(pariente)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#111315] text-xs text-left hover:border-[#9A3412] dark:hover:border-teal-400 transition-colors cursor-pointer"
                  >
                    <span className="font-serif font-semibold text-stone-900 dark:text-slate-100">
                      {pariente.palabraNahuatl}
                    </span>{' '}
                    <span className="text-stone-500 dark:text-slate-400">
                      · {pariente.traduccionEspanol.split('/')[0].trim()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Puente entre cognados */}
        {cognados.length > 0 && (
          <div className="py-5 border-b border-stone-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Puente entre variantes (cognados vinculados)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cognados.map((cog) => (
                <button
                  key={cog.id}
                  type="button"
                  onClick={() => alSeleccionarEntrada(cog)}
                  className="p-3.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#111315] text-left hover:border-[#9A3412] dark:hover:border-teal-400 transition-colors cursor-pointer"
                >
                  <p className="text-xs text-stone-500 dark:text-slate-400">
                    {cog.varianteDialectal}
                  </p>
                  <p className="font-serif text-lg font-semibold text-[#9A3412] dark:text-teal-300 mt-0.5">
                    {cog.palabraNahuatl}
                  </p>
                  <p className="text-xs text-stone-600 dark:text-slate-300 mt-0.5 truncate">
                    {cog.traduccionEspanol}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ejemplos de uso */}
        {entrada.ejemplos.length > 0 && (
          <div className="py-5 border-b border-stone-200 dark:border-slate-800 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Ejemplos de uso en oración
            </h3>
            {entrada.ejemplos.map((ej, idx) => (
              <div key={idx} className="space-y-1.5">
                <p className="text-base italic font-serif text-stone-900 dark:text-slate-100">
                  «{ej.nahuatl}»
                </p>
                <p
                  className={`text-sm ${
                    ej.origen === 'pendiente_validacion'
                      ? 'italic text-amber-800 dark:text-amber-300'
                      : 'text-stone-700 dark:text-slate-300'
                  }`}
                >
                  {ej.espanol}
                </p>
                <p className="text-xs text-stone-400 dark:text-slate-500">
                  {ETIQUETA_ORIGEN_EJEMPLO[ej.origen]}
                </p>
              </div>
            ))}
            <ReproductorAudioEntrada
              url={entrada.audioEjemploUrl}
              etiqueta="Audio de la oración de ejemplo"
            />
          </div>
        )}

        {/* Nota cultural */}
        <div className="py-5 border-b border-stone-200 dark:border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Nota lingüística y cultural
          </h3>
          {entrada.notaCultural ? (
            <p className="mt-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
              {entrada.notaCultural}
            </p>
          ) : (
            <p className="mt-2 text-xs italic text-stone-500 dark:text-slate-400">
              Nota cultural pendiente de documentación comunitaria.
            </p>
          )}
        </div>

        {/* Acciones: Favoritos, Copiar texto, Copiar enlace compartible y Analizar */}
        <div className="pt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => alAlternarFavorito(entrada.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              <Bookmark
                className="w-4 h-4 text-[#9A3412] dark:text-teal-300"
                fill={esFavorito ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{esFavorito ? 'En favoritos' : 'Guardar'}</span>
            </button>

            <button
              type="button"
              onClick={copiarEnlace}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              {estadoCopiado === 'enlace' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 dark:text-teal-300" aria-hidden="true" />
                  <span>Enlace copiado</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={copiarTexto}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              {estadoCopiado === 'texto' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 dark:text-teal-300" aria-hidden="true" />
                  <span>Ficha copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar ficha</span>
                </>
              )}
            </button>
          </div>

          <Link
            to={`/morfologia?palabra=${encodeURIComponent(entrada.palabraNahuatl.replace(/^-|-$/g, ''))}`}
            onClick={alCerrar}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 transition-colors whitespace-nowrap"
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>Analizar morfología</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
