import { NavLink } from 'react-router-dom';
import { LEXICO_COMPLETO } from '../datos/lexicoEnriquecido';

export function PiePagina() {
  return (
    <footer className="mt-20 border-t border-stone-200 dark:border-slate-800 bg-[#F4EFE4]/60 dark:bg-[#16191D]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-md">
          <p className="font-serif text-lg font-semibold text-stone-900 dark:text-slate-100">
            Nahuatl Vivo
          </p>
          <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
            Archivo léxico, morfológico y cultural para la consulta y revitalización del náhuatl.{' '}
            <span className="font-mono tabular-nums">{LEXICO_COMPLETO.length}</span> entradas registradas.
          </p>
        </div>

        <nav aria-label="Enlaces del pie de página" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <NavLink
            to="/diccionario"
            className="text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 transition-colors whitespace-nowrap"
          >
            Diccionario
          </NavLink>
          <NavLink
            to="/practica"
            className="text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 transition-colors whitespace-nowrap"
          >
            Práctica
          </NavLink>
          <NavLink
            to="/guia-dialectal"
            className="text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 transition-colors whitespace-nowrap"
          >
            Guía Dialectal
          </NavLink>
          <NavLink
            to="/saberes"
            className="text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 transition-colors whitespace-nowrap"
          >
            Saberes
          </NavLink>
          <NavLink
            to="/morfologia"
            className="text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 transition-colors whitespace-nowrap"
          >
            Morfología
          </NavLink>
          <NavLink
            to="/historia"
            className="text-stone-600 dark:text-slate-300 hover:text-[#9A3412] dark:hover:text-teal-300 transition-colors whitespace-nowrap"
          >
            Historia de la lengua
          </NavLink>
        </nav>
      </div>
    </footer>
  );
}
