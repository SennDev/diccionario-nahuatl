import { Link } from 'react-router-dom';

export function PaginaNoEncontrada() {
  return (
    <div className="mx-auto max-w-[720px] px-4 sm:px-6 py-24 text-center space-y-5">
      <p className="font-mono text-xs uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
        Error 404
      </p>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100">
        Amo mopanti · Página no encontrada
      </h1>
      <p className="text-base text-stone-600 dark:text-slate-400">
        La ruta solicitada no existe o fue reubicada dentro de la plataforma.
      </p>
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 transition-colors"
        >
          Volver al inicio
        </Link>
        <Link
          to="/diccionario"
          className="px-5 py-2.5 rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-stone-800 dark:text-slate-200 text-sm font-semibold hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
        >
          Ir al diccionario
        </Link>
      </div>
    </div>
  );
}
