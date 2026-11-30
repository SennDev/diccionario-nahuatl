import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  PERFILES_VARIANTES,
  REGLAS_PRONUNCIACION,
  TABLA_EQUIVALENCIAS,
} from '../datos/guiaDialectal';

export function PaginaGuiaDialectal() {
  const [varianteActivaId, setVarianteActivaId] = useState(PERFILES_VARIANTES[0].id);

  const perfilActivo =
    PERFILES_VARIANTES.find((v) => v.id === varianteActivaId) ?? PERFILES_VARIANTES[0];

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-10 pb-16 space-y-16">
      {/* Cabecera */}
      <header className="space-y-3 border-b border-stone-200 dark:border-slate-800 pb-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
          Guía dialectal y ortográfica
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100">
          Variantes regionales y lectura del náhuatl
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed">
          El náhuatl conforma una familia viva de variantes hermanas. Comprender sus correspondencias
          sonoras y convenciones de escritura permite consultar textos clásicos y contemporáneos sin barreras.
        </p>
      </header>

      {/* Comparativa interactiva de variantes regionales */}
      <section aria-labelledby="titulo-comparativa" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 id="titulo-comparativa" className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            01. Comparativa de variantes regionales
          </h2>

          <div
            role="tablist"
            aria-label="Seleccionar variante dialectal"
            className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-slate-800 border border-stone-200 dark:border-slate-700"
          >
            {PERFILES_VARIANTES.map((variante) => {
              const activa = variante.id === perfilActivo.id;
              return (
                <button
                  key={variante.id}
                  type="button"
                  role="tab"
                  aria-selected={activa}
                  onClick={() => setVarianteActivaId(variante.id)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activa
                      ? 'bg-white dark:bg-[#1A1D21] text-[#9A3412] dark:text-teal-300 shadow-xs'
                      : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  {variante.nombre}
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel detallado de la variante seleccionada */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-mono text-stone-500 dark:text-slate-400">
                Autodenominación: {perfilActivo.autodenominacion}
              </p>
              <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-100">
                {perfilActivo.nombre}
              </h3>
              <p className="mt-1 text-sm text-stone-600 dark:text-slate-300">
                Territorio o ámbito: {perfilActivo.regiones}
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-stone-100 dark:border-slate-800">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Rasgos fonológicos y ortográficos clave
              </h4>
              <ul className="space-y-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed list-disc pl-5">
                {perfilActivo.rasgosFonologicos.map((rasgo, i) => (
                  <li key={i}>{rasgo}</li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-stone-500 dark:text-slate-400 pt-2">
              {perfilActivo.notaEditorial}
            </p>

            <div>
              <Link
                to={`/diccionario?variante=${encodeURIComponent(perfilActivo.nombre)}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 transition-colors"
              >
                <span>Ver entradas de esta variante</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l border-stone-200 dark:border-slate-800 lg:pl-8 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Muestra léxica comparativa
            </h4>
            <dl className="divide-y divide-stone-100 dark:divide-slate-800">
              {perfilActivo.ejemplosComparados.map((item) => (
                <div
                  key={item.concepto}
                  className="py-3 flex items-baseline justify-between gap-4"
                >
                  <div>
                    <dt className="text-xs text-stone-500 dark:text-slate-400">
                      {item.concepto}
                    </dt>
                    <dd className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100">
                      {item.forma}
                    </dd>
                  </div>
                  <span className="font-mono text-xs text-[#9A3412] dark:text-teal-300">
                    {item.pronunciacion}
                  </span>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Tabla comparativa de ortografías */}
      <section aria-labelledby="titulo-ortografias" className="space-y-5">
        <div className="max-w-2xl space-y-1">
          <h2 id="titulo-ortografias" className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            02. Equivalencias entre sistemas de escritura
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-400">
            El buscador del diccionario reconoce automáticamente estas equivalencias para que encuentres palabras sin importar la convención ortográfica.
          </p>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-stone-200 dark:border-slate-800 text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">
                <th className="py-3.5 px-5 font-semibold">Sonido (AFI)</th>
                <th className="py-3.5 px-5 font-semibold">Clásica</th>
                <th className="py-3.5 px-5 font-semibold">Huasteca</th>
                <th className="py-3.5 px-5 font-semibold">Sierra Norte / INALI</th>
                <th className="py-3.5 px-5 font-semibold">Ejemplo comparado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
              {TABLA_EQUIVALENCIAS.map((fila) => (
                <tr key={fila.sonidoAfi} className="align-top">
                  <td className="py-4 px-5 font-mono font-semibold text-[#9A3412] dark:text-teal-300 whitespace-nowrap">
                    {fila.sonidoAfi}
                  </td>
                  <td className="py-4 px-5 font-mono text-stone-800 dark:text-slate-200 whitespace-nowrap">
                    {fila.clasica}
                  </td>
                  <td className="py-4 px-5 font-mono text-stone-800 dark:text-slate-200 whitespace-nowrap">
                    {fila.huasteca}
                  </td>
                  <td className="py-4 px-5 font-mono text-stone-800 dark:text-slate-200 whitespace-nowrap">
                    {fila.pueblaInali}
                  </td>
                  <td className="py-4 px-5 space-y-1 min-w-[240px]">
                    <p className="font-medium text-stone-900 dark:text-slate-100">
                      {fila.ejemplo}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
                      {fila.explicacion}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Guía práctica de lectura y pronunciación */}
      <section aria-labelledby="titulo-pronunciacion" className="space-y-6">
        <div className="max-w-2xl space-y-1">
          <h2 id="titulo-pronunciacion" className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            03. Guía práctica de lectura y pronunciación
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-400">
            Cuatro principios esenciales para leer en voz alta cualquier entrada del diccionario.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {REGLAS_PRONUNCIACION.map((regla) => (
            <article
              key={regla.titulo}
              className="bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100">
                  {regla.titulo}
                </h3>
                <span className="font-mono text-xs font-semibold text-[#9A3412] dark:text-teal-300 shrink-0">
                  {regla.simbolo}
                </span>
              </div>
              <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                {regla.explicacion}
              </p>
              <div className="pt-3 border-t border-stone-100 dark:border-slate-800 space-y-1">
                <p className="font-mono text-xs font-semibold text-stone-800 dark:text-slate-200">
                  {regla.ejemploNahuatl}
                </p>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  {regla.ejemploEspanol}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
