import { Outlet } from 'react-router-dom';
import { BarraNavegacion } from './BarraNavegacion';
import { PiePagina } from './PiePagina';

export function MarcoPrincipal() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#111315] text-stone-900 dark:text-slate-100">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#9A3412] focus:text-white focus:text-sm focus:font-semibold"
      >
        Saltar al contenido principal
      </a>
      <BarraNavegacion />
      <main id="contenido-principal" className="flex-1">
        <Outlet />
      </main>
      <PiePagina />
    </div>
  );
}
