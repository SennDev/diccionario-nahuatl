import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Copy, Layers, X } from 'lucide-react';
import type { EntradaLexica, SegmentoMorfologico } from '../tipos/lexico';

interface PropiedadesDetalleEntrada {
  entrada: EntradaLexica | null;
  esFavorito: boolean;
  alAlternarFavorito: (id: string) => void;
  alCerrar: () => void;
}

const FUNCION_TEXTO: Record<SegmentoMorfologico['funcion'], string> = {
  prefijo: 'Prefijo',
  raiz: 'Raíz léxica',
  sufijo: 'Sufijo',
  absolutivo: 'Sufijo absolutivo',
};

export function DetalleEntradaModal({
  entrada,
  esFavorito,
  alAlternarFavorito,
  alCerrar,
}: PropiedadesDetalleEntrada) {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    setCopiado(false);
    if (!entrada) return;

    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        alCerrar();
      }
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [entrada, alCerrar]);

  if (!entrada) return null;

  const copiarTermino = async () => {
    try {
      await navigator.clipboard.writeText(`${entrada.termino} — ${entrada.definicion}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalle-entrada"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FBF9F5] dark:bg-[#1A1D21] border border-stone-300 dark:border-slate-700 rounded-2xl p-6 sm:p-8 text-stone-900 dark:text-slate-100"
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-5">
          <div>
            <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
              {entrada.varianteDialectal} · {entrada.categoriaGramatical} · {entrada.campoSemantico}
            </p>
            <h2
              id="titulo-detalle-entrada"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100"
            >
              {entrada.termino}
            </h2>
            {entrada.variantesOrtograficas.length > 0 && (
              <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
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

        {/* Definición */}
        <div className="py-5 border-b border-stone-200 dark:border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Definición en español
          </h3>
          <p className="mt-2 text-lg font-medium text-stone-900 dark:text-slate-100 leading-relaxed">
            {entrada.definicion}
          </p>
        </div>

        {/* Desglose morfológico */}
        <div className="py-5 border-b border-stone-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Estructura morfológica
            </h3>
            <span className="font-mono text-xs text-stone-600 dark:text-slate-300">
              Raíz: {entrada.raiz}
            </span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-stone-200 dark:border-slate-800 text-xs text-stone-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">Morfema</th>
                  <th className="py-2 pr-4 font-medium">Función</th>
                  <th className="py-2 font-medium">Significado o glosa</th>
                </tr>
              </thead>
              <tbody>
                {entrada.desgloseMorfologico.map((seg, idx) => (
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
        </div>

        {/* Ejemplos de uso */}
        {entrada.ejemplos.length > 0 && (
          <div className="py-5 border-b border-stone-200 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Ejemplos de uso en oración
            </h3>
            {entrada.ejemplos.map((ej, idx) => (
              <div key={idx} className="space-y-1">
                <p className="text-base italic font-serif text-stone-900 dark:text-slate-100">
                  «{ej.nahuatl}»
                </p>
                <p className="text-sm text-stone-600 dark:text-slate-400">
                  Traducción: {ej.espanol}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Nota cultural */}
        {entrada.notaCultural && (
          <div className="py-5 border-b border-stone-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Nota lingüística y cultural
            </h3>
            <p className="mt-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
              {entrada.notaCultural}
            </p>
          </div>
        )}

        {/* Acciones */}
        <div className="pt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => alAlternarFavorito(entrada.id)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              <Bookmark
                className="w-4 h-4 text-[#9A3412] dark:text-teal-300"
                fill={esFavorito ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{esFavorito ? 'Guardada en favoritos' : 'Guardar en favoritos'}</span>
            </button>

            <button
              type="button"
              onClick={copiarTermino}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              {copiado ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 dark:text-teal-300" aria-hidden="true" />
                  <span>Copiado</span>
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
            to={`/morfologia?palabra=${encodeURIComponent(entrada.termino.replace(/^-|-$/g, ''))}`}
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
