import { useCallback, useEffect, useState } from 'react';

/**
 * Hook tipado para persistir preferencias, favoritos e historial en localStorage.
 */
export function usarAlmacenLocal<T>(clave: string, valorInicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const guardado = localStorage.getItem(clave);
      return guardado ? (JSON.parse(guardado) as T) : valorInicial;
    } catch {
      return valorInicial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Almacenamiento no disponible o lleno
    }
  }, [clave, valor]);

  const actualizar = useCallback((nuevoValor: T | ((anterior: T) => T)) => {
    setValor(nuevoValor);
  }, []);

  return [valor, actualizar] as const;
}
