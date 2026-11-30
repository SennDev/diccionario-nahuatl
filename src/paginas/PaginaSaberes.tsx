import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EJES_SABERES } from '../datos/camposSemanticos';
import { LEXICO_COMPLETO } from '../datos/lexicoEnriquecido';

export function PaginaSaberes() {
  const [ejeActivoId, setEjeActivoId] = useState(EJES_SABERES[0].id);

  const ejeActivo = useMemo(
    () => EJES_SABERES.find((e) => e.id === ejeActivoId) ?? EJES_SABERES[0],
    [ejeActivoId],
  );

  const vocabularioRelacionado = useMemo(() => {
    return LEXICO_COMPLETO.filter(
      (entrada) =>
        entrada.campoSemantico === ejeActivo.campoSemantico &&
        entrada.categoriaGramatical !== 'Morfema',
    ).slice(0, 12);
  }, [ejeActivo]);

  const conteoTotalCampo = useMemo(() => {
    return LEXICO_COMPLETO.filter(
      (entrada) => entrada.campoSemantico === ejeActivo.campoSemantico,
    ).length;
  }, [ejeActivo]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-10 pb-16 space-y-12">
      {/* Cabecera */}
      <header className="space-y-3 border-b border-stone-200 dark:border-slate-800 pb-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
          Campos semánticos y saberes culturales
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100">
          La lengua como memoria de la vida cotidiana
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed">
          Explora el vocabulario agrupado por ámbitos de experiencia comunitaria, desde la milpa
          y el cosmos hasta las relaciones familiares y el hogar.
        </p>
      </header>

      {/* Selector temático */}
      <nav aria-label="Campos semánticos" className="flex flex-wrap gap-2">
        {EJES_SABERES.map((eje) => {
          const activo = eje.id === ejeActivo.id;
          return (
            <button
              key={eje.id}
              type="button"
              onClick={() => setEjeActivoId(eje.id)}
              aria-pressed={activo}
              className={`px-4 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activo
                  ? 'bg-[#9A3412] dark:bg-teal-400 border-[#9A3412] dark:border-teal-400 text-white dark:text-slate-950'
                  : 'bg-white dark:bg-[#1A1D21] border-stone-200 dark:border-slate-800 text-stone-700 dark:text-slate-300 hover:border-stone-400 dark:hover:border-slate-600'
              }`}
            >
              {eje.tituloEspanol}
            </button>
          );
        })}
      </nav>

      {/* Presentación editorial del eje activo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div
          className={`${
            ejeActivo.imagen ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-xs text-[#9A3412] dark:text-teal-300">
                {ejeActivo.tituloNahuatl}
              </p>
              <span className="text-xs font-mono text-stone-500 dark:text-slate-400 tabular-nums">
                {conteoTotalCampo} términos en este campo
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-100">
              {ejeActivo.tituloEspanol}
            </h2>
            <p className="text-base font-medium text-stone-800 dark:text-slate-200 leading-relaxed">
              {ejeActivo.resumenCultural}
            </p>
            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              {ejeActivo.contextoProfundo}
            </p>
          </div>

          <div className="pt-5 border-t border-stone-200 dark:border-slate-800 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Expresión representativa
            </p>
            <p className="font-serif text-xl italic text-stone-900 dark:text-slate-100">
              «{ejeActivo.expresionClave.nahuatl}»
            </p>
            <p className="text-sm text-stone-700 dark:text-slate-300">
              {ejeActivo.expresionClave.espanol}
            </p>
            <p className="text-xs text-stone-500 dark:text-slate-400">
              {ejeActivo.expresionClave.nota}
            </p>
          </div>
        </div>

        {ejeActivo.imagen && (
          <figure className="lg:col-span-5 flex flex-col">
            <div className="flex-1 min-h-[240px] rounded-2xl overflow-hidden border border-stone-200 dark:border-slate-800 bg-stone-200 dark:bg-slate-800">
              <img
                src={ejeActivo.imagen}
                alt={ejeActivo.pieImagen || ejeActivo.tituloEspanol}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            {ejeActivo.pieImagen && (
              <figcaption className="mt-2.5 text-xs font-serif italic text-stone-500 dark:text-slate-400">
                {ejeActivo.pieImagen}
              </figcaption>
            )}
          </figure>
        )}
      </section>

      {/* Vocabulario filtrado del campo semántico */}
      <section aria-labelledby="titulo-vocabulario-campo" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-3">
          <h2 id="titulo-vocabulario-campo" className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            Vocabulario destacado de «{ejeActivo.tituloEspanol}»
          </h2>
          <Link
            to={`/diccionario?campo=${encodeURIComponent(ejeActivo.campoSemantico)}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] dark:text-teal-300 hover:underline whitespace-nowrap"
          >
            <span>Abrir todos en el diccionario</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vocabularioRelacionado.map((entrada) => (
            <Link
              key={entrada.id}
              to={`/diccionario?q=${encodeURIComponent(entrada.termino)}`}
              className="group bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3 hover:border-stone-400 dark:hover:border-slate-600 transition-colors"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  {entrada.varianteDialectal} · {entrada.categoriaGramatical}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100 group-hover:text-[#9A3412] dark:group-hover:text-teal-300 transition-colors">
                  {entrada.termino}
                </h3>
                <p className="text-sm font-medium text-stone-700 dark:text-slate-300">
                  {entrada.definicion}
                </p>
              </div>
              {entrada.ejemplos[0] && (
                <p className="text-xs italic text-stone-500 dark:text-slate-400 pt-2 border-t border-stone-100 dark:border-slate-800">
                  «{entrada.ejemplos[0].nahuatl}» — {entrada.ejemplos[0].espanol}
                </p>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
