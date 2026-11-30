import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { usarTema } from '../contexto/TemaContexto';

const ENLACES_PRINCIPALES = [
  { ruta: '/', etiqueta: 'Inicio', exacto: true },
  { ruta: '/diccionario', etiqueta: 'Diccionario', exacto: false },
  { ruta: '/practica', etiqueta: 'Práctica', exacto: false },
  { ruta: '/guia-dialectal', etiqueta: 'Guía Dialectal', exacto: false },
  { ruta: '/saberes', etiqueta: 'Saberes', exacto: false },
  { ruta: '/morfologia', etiqueta: 'Morfología', exacto: false },
] as const;

export function BarraNavegacion() {
  const { tema, alternarTema } = usarTema();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const ubicacion = useLocation();

  useEffect(() => {
    setMenuMovilAbierto(false);
  }, [ubicacion.pathname]);

  const esOscuro = tema === 'oscuro';

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 dark:border-slate-800 bg-[#FBF9F5]/95 dark:bg-[#111315]/95 backdrop-blur-sm transition-colors duration-200">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zona 1: Marca tipográfica en una sola línea */}
        <NavLink
          to="/"
          className="font-serif text-xl font-semibold tracking-tight text-stone-900 dark:text-slate-100 whitespace-nowrap shrink-0 hover:text-amber-900 dark:hover:text-teal-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-800 dark:focus-visible:outline-teal-400"
        >
          Nahuatl Vivo
        </NavLink>

        {/* Zona 2: Enlaces limpios de navegación en texto */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-5 text-sm font-medium"
        >
          {ENLACES_PRINCIPALES.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              end={enlace.exacto}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-800 dark:focus-visible:outline-teal-400 ${
                  isActive
                    ? 'border-[#9A3412] dark:border-teal-400 text-[#9A3412] dark:text-teal-300 font-semibold'
                    : 'border-transparent text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white hover:border-stone-300 dark:hover:border-slate-600'
                }`
              }
            >
              {enlace.etiqueta}
            </NavLink>
          ))}
        </nav>

        {/* Zona 3: 1 acción primaria de alternancia de tema + disparador móvil */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={alternarTema}
            aria-label={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:focus-visible:outline-teal-400"
          >
            {esOscuro ? (
              <>
                <Sun className="w-4 h-4 text-teal-400" aria-hidden="true" />
                <span>Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                <span>Oscuro</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuMovilAbierto((prev) => !prev)}
            aria-expanded={menuMovilAbierto}
            aria-label={menuMovilAbierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-stone-800 dark:text-slate-100 cursor-pointer"
          >
            {menuMovilAbierto ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {menuMovilAbierto && (
        <nav
          aria-label="Menú móvil"
          className="md:hidden border-t border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315] px-4 py-3 flex flex-col gap-1"
        >
          {ENLACES_PRINCIPALES.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              end={enlace.exacto}
              onClick={() => setMenuMovilAbierto(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 min-h-[44px] flex items-center rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-stone-200/70 dark:bg-slate-800 text-[#9A3412] dark:text-teal-300 font-semibold'
                    : 'text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800/60'
                }`
              }
            >
              {enlace.etiqueta}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
