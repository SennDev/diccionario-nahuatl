import { memo } from 'react';
import { ArrowUpRight, Bookmark, GitBranch, MicOff, Volume2 } from 'lucide-react';
import { ETIQUETA_ESTADO_CURADURIA } from '../datos/lexicoEnriquecido';
import type { EntradaDiccionario, SegmentoMorfologico } from '../tipos/diccionario';
import { esUrlAudioValida } from '../utilidades/auditoriaCatalogo';

interface PropiedadesFichaLexica {
  entrada: EntradaDiccionario;
  esFavorito: boolean;
  alAlternarFavorito: (id: string) => void;
  alAbrirDetalle: (entrada: EntradaDiccionario) => void;
  alFiltrarPorRaiz: (raiz: string) => void;
}

const ETIQUETA_FUNCION: Record<SegmentoMorfologico['funcion'], string> = {
  prefijo: 'Prefijo',
  raiz: 'Raíz',
  sufijo: 'Sufijo',
  absolutivo: 'Absolutivo',
};

export const FichaLexica = memo(function FichaLexica({
  entrada,
  esFavorito,
  alAlternarFavorito,
  alAbrirDetalle,
  alFiltrarPorRaiz,
}: PropiedadesFichaLexica) {
  const ejemploPrincipal = entrada.ejemplos[0];
  const tieneAudio = esUrlAudioValida(entrada.audioUrl);

  return (
    <article className="flex flex-col justify-between bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 transition-transform duration-150 hover:-translate-y-0.5">
      <div>
        {/* Metadatos editoriales sin cápsulas */}
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs text-stone-500 dark:text-slate-400 leading-snug">
            <span>{entrada.varianteDialectal}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{entrada.categoria}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{entrada.campoSemantico}</span>
          </p>

          <button
            type="button"
            onClick={() => alAlternarFavorito(entrada.id)}
            aria-pressed={esFavorito}
            aria-label={
              esFavorito
                ? `Quitar ${entrada.palabraNahuatl} de favoritos`
                : `Guardar ${entrada.palabraNahuatl} en favoritos`
            }
            className={`shrink-0 inline-flex items-center justify-center w-10 h-10 -mt-1.5 -mr-1.5 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:focus-visible:outline-teal-400 ${
              esFavorito
                ? 'text-[#9A3412] dark:text-teal-300 bg-amber-50 dark:bg-teal-950/50'
                : 'text-stone-400 dark:text-slate-500 hover:text-stone-700 dark:hover:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={esFavorito ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Término principal en náhuatl */}
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-2xl font-semibold tracking-tight text-stone-900 dark:text-slate-100 break-words">
            {entrada.palabraNahuatl}
          </h3>
          {entrada.variantesOrtograficas.length > 0 && (
            <span className="font-mono text-xs text-stone-500 dark:text-slate-400 shrink-0">
              {entrada.variantesOrtograficas.slice(0, 2).join(' / ')}
            </span>
          )}
        </div>

        {/* Definición en español */}
        <p className="mt-2 text-base font-medium text-stone-800 dark:text-slate-200 leading-relaxed">
          {entrada.traduccionEspanol}
        </p>

        {/* Desglose morfológico estructurado con raíz clicable hacia su familia */}
        <div className="mt-4 pt-3 border-t border-stone-100 dark:border-slate-800/80 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {entrada.raizPendiente || !entrada.raiz.trim() ? (
              <span className="text-amber-800 dark:text-amber-300 font-medium">
                Raíz pendiente de validación
              </span>
            ) : (
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-slate-400">
                <span>Raíz:</span>
                <button
                  type="button"
                  onClick={() => alFiltrarPorRaiz(entrada.raiz)}
                  title={`Ver familia léxica de la raíz ${entrada.raiz}`}
                  className="font-mono font-semibold text-[#9A3412] dark:text-teal-300 hover:underline cursor-pointer"
                >
                  {entrada.raiz}
                </button>
              </div>
            )}

            <span className="text-stone-400 dark:text-slate-500">
              {entrada.origenDesglose === 'curado' ? 'Desglose curado' : 'Desglose inferido'}
            </span>
          </div>

          {entrada.desglose.length > 1 && (
            <dl className="space-y-1 text-xs">
              {entrada.desglose.map((seg, indice) => (
                <div key={`${seg.forma}-${indice}`} className="flex items-baseline gap-2">
                  <dt className="font-mono font-semibold text-[#9A3412] dark:text-teal-300 shrink-0">
                    {seg.forma}
                  </dt>
                  <dd className="text-stone-600 dark:text-slate-300">
                    {ETIQUETA_FUNCION[seg.funcion]} · {seg.glosa}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Ejemplo de uso con traducción y estado honesto de audio */}
        {ejemploPrincipal && (
          <div className="mt-4 pt-3 border-t border-stone-100 dark:border-slate-800/80 space-y-1">
            <p className="text-sm italic text-stone-900 dark:text-slate-100">
              «{ejemploPrincipal.nahuatl}»
            </p>
            <p
              className={`text-xs ${
                ejemploPrincipal.origen === 'pendiente_validacion'
                  ? 'italic text-amber-800 dark:text-amber-300'
                  : 'text-stone-600 dark:text-slate-400'
              }`}
            >
              {ejemploPrincipal.espanol}
            </p>
          </div>
        )}
      </div>

      {/* Pie de ficha */}
      <div className="mt-5 pt-3 border-t border-stone-100 dark:border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 truncate">
            {tieneAudio ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#9A3412] dark:text-teal-300 shrink-0" aria-hidden="true" />
                <span>Audio disponible</span>
              </>
            ) : (
              <>
                <MicOff className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
                <span>Audio pendiente de grabación</span>
              </>
            )}
          </span>
          {entrada.cognados.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[#9A3412] dark:text-teal-300 font-medium shrink-0">
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{entrada.cognados.length} {entrada.cognados.length === 1 ? 'cognado' : 'cognados'}</span>
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-stone-500 dark:text-slate-400 truncate">
            {ETIQUETA_ESTADO_CURADURIA[entrada.estadoCuraduria]}
          </span>
          <button
            type="button"
            onClick={() => alAbrirDetalle(entrada)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold text-[#9A3412] dark:text-teal-300 hover:bg-stone-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:focus-visible:outline-teal-400"
          >
            <span>Ver ficha completa</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
});
