import { useEffect, useState } from 'react';
import { MicOff, Volume2 } from 'lucide-react';
import { esUrlAudioValida } from '../utilidades/auditoriaCatalogo';

interface PropiedadesReproductorAudio {
  url?: string;
  etiqueta: string;
  compacto?: boolean;
}

export function ReproductorAudioEntrada({
  url,
  etiqueta,
  compacto = false,
}: PropiedadesReproductorAudio) {
  const [errorCarga, setErrorCarga] = useState(false);

  useEffect(() => {
    setErrorCarga(false);
  }, [url]);

  const tieneAudioValido = esUrlAudioValida(url) && !errorCarga;

  if (!tieneAudioValido) {
    return (
      <div
        className={`flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400 ${
          compacto ? '' : 'py-1'
        }`}
      >
        <MicOff className="w-3.5 h-3.5 shrink-0 text-stone-400 dark:text-slate-500" aria-hidden="true" />
        <span>
          {etiqueta}: <span className="italic">Audio pendiente de grabación</span>
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-slate-300">
        <Volume2 className="w-3.5 h-3.5 text-[#9A3412] dark:text-teal-300 shrink-0" aria-hidden="true" />
        <span>{etiqueta}</span>
      </div>
      <audio
        controls
        preload="none"
        onError={() => setErrorCarga(true)}
        className="w-full h-9"
        aria-label={etiqueta}
      >
        <source src={url} />
        Tu navegador no admite reproducción de audio HTML5.
      </audio>
    </div>
  );
}
