import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type ModoTema = 'claro' | 'oscuro';

interface ValorContextoTema {
  tema: ModoTema;
  alternarTema: () => void;
}

const ContextoTema = createContext<ValorContextoTema | undefined>(undefined);

function obtenerTemaInicial(): ModoTema {
  try {
    const guardado = localStorage.getItem('tema') || localStorage.getItem('theme');
    if (guardado === 'oscuro' || guardado === 'dark') return 'oscuro';
    if (guardado === 'claro' || guardado === 'light') return 'claro';
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'oscuro';
    }
  } catch {
    // Sin acceso a almacenamiento local
  }
  return 'claro';
}

export function ProveedorTema({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<ModoTema>(obtenerTemaInicial);

  useEffect(() => {
    const raiz = document.documentElement;
    if (tema === 'oscuro') {
      raiz.classList.add('dark');
    } else {
      raiz.classList.remove('dark');
    }
    try {
      localStorage.setItem('tema', tema);
      localStorage.setItem('theme', tema === 'oscuro' ? 'dark' : 'light');
    } catch {
      // Ignorar si almacenamiento está bloqueado
    }
  }, [tema]);

  const alternarTema = () => {
    setTema((anterior) => (anterior === 'claro' ? 'oscuro' : 'claro'));
  };

  return (
    <ContextoTema.Provider value={{ tema, alternarTema }}>
      {children}
    </ContextoTema.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usarTema(): ValorContextoTema {
  const contexto = useContext(ContextoTema);
  if (!contexto) {
    throw new Error('usarTema debe utilizarse dentro de ProveedorTema');
  }
  return contexto;
}
