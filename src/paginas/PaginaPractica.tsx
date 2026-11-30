import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { LECCIONES_PRACTICA } from '../datos/leccionesPractica';
import { LEXICO_COMPLETO } from '../datos/lexicoEnriquecido';
import { usarAlmacenLocal } from '../hooks/usarAlmacenLocal';
import type { ProgresoPracticaLocal } from '../tipos/diccionario';
import {
  PROGRESO_INICIAL_PRACTICA,
  calcularResumenProgreso,
  marcarTarjetaEstado,
  registrarResultadoLeccion,
  validarRespuestaArmado,
} from '../utilidades/practicaNahuatl';

export function PaginaPractica() {
  const [progreso, setProgreso] = usarAlmacenLocal<ProgresoPracticaLocal>(
    'nahuatl_practica_progreso',
    PROGRESO_INICIAL_PRACTICA,
  );
  const [favoritosIds, setFavoritosIds] = usarAlmacenLocal<string[]>('nahuatl_favoritos', []);

  const [leccionIdActiva, setLeccionIdActiva] = useState(LECCIONES_PRACTICA[0].id);
  const [indiceEjercicio, setIndiceEjercicio] = useState(0);
  const [aciertosSesion, setAciertosSesion] = useState(0);
  const [leccionTerminada, setLeccionTerminada] = useState(false);

  // Estado por ejercicio
  const [tarjetaRevelada, setTarjetaRevelada] = useState(false);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<string | null>(null);
  const [prefijoArmado, setPrefijoArmado] = useState('');
  const [sufijoArmado, setSufijoArmado] = useState('');
  const [armadoComprobado, setArmadoComprobado] = useState<boolean | null>(null);

  const mapaEntradas = useMemo(
    () => new Map(LEXICO_COMPLETO.map((e) => [e.id, e])),
    [],
  );

  const leccionActiva = useMemo(
    () => LECCIONES_PRACTICA.find((l) => l.id === leccionIdActiva) ?? LECCIONES_PRACTICA[0],
    [leccionIdActiva],
  );

  const ejercicioActual = leccionActiva.ejercicios[indiceEjercicio];
  const entradaActual = ejercicioActual
    ? mapaEntradas.get(ejercicioActual.entradaId)
    : undefined;

  const resumen = useMemo(
    () => calcularResumenProgreso(progreso, LECCIONES_PRACTICA),
    [progreso],
  );

  const reiniciarEstadoEjercicio = (siguienteLeccionId?: string, siguienteIndice = 0) => {
    const lec = siguienteLeccionId
      ? LECCIONES_PRACTICA.find((l) => l.id === siguienteLeccionId) ?? leccionActiva
      : leccionActiva;
    const ej = lec.ejercicios[siguienteIndice];

    setTarjetaRevelada(false);
    setOpcionSeleccionada(null);
    setArmadoComprobado(null);
    if (ej?.armadoConfig) {
      setPrefijoArmado(ej.armadoConfig.prefijosOpciones[0] ?? '');
      setSufijoArmado(ej.armadoConfig.sufijosOpciones[0] ?? '');
    } else {
      setPrefijoArmado('');
      setSufijoArmado('');
    }
  };

  const seleccionarLeccion = (id: string) => {
    setLeccionIdActiva(id);
    setIndiceEjercicio(0);
    setAciertosSesion(0);
    setLeccionTerminada(false);
    reiniciarEstadoEjercicio(id, 0);
  };

  const alternarFavorito = (id: string) => {
    setFavoritosIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev],
    );
  };

  const avanzarEjercicio = (sumarAcierto: boolean) => {
    const nuevosAciertos = sumarAcierto ? aciertosSesion + 1 : aciertosSesion;
    setAciertosSesion(nuevosAciertos);

    const siguienteIndice = indiceEjercicio + 1;
    if (siguienteIndice >= leccionActiva.ejercicios.length) {
      setProgreso((prev) =>
        registrarResultadoLeccion(
          prev,
          leccionActiva,
          nuevosAciertos,
          leccionActiva.ejercicios.length,
        ),
      );
      setLeccionTerminada(true);
      return;
    }

    setIndiceEjercicio(siguienteIndice);
    reiniciarEstadoEjercicio(leccionActiva.id, siguienteIndice);
  };

  const manejarRespuestaTarjeta = (dominada: boolean) => {
    if (entradaActual) {
      setProgreso((prev) => marcarTarjetaEstado(prev, entradaActual.id, dominada));
    }
    avanzarEjercicio(dominada);
  };

  const manejarEleccion = (opcion: string) => {
    if (opcionSeleccionada !== null) return;
    setOpcionSeleccionada(opcion);
  };

  const comprobarArmado = () => {
    if (!ejercicioActual?.armadoConfig || armadoComprobado !== null) return;
    const correcto = validarRespuestaArmado(
      prefijoArmado,
      ejercicioActual.armadoConfig.raiz,
      sufijoArmado,
      ejercicioActual.respuestaCorrecta,
    );
    setArmadoComprobado(correcto);
  };

  const palabraArmadaVista = ejercicioActual?.armadoConfig
    ? `${prefijoArmado.replace(/ø-/gi, '').replace(/-/g, '')}${ejercicioActual.armadoConfig.raiz}${sufijoArmado.replace(/-/g, '')}`
    : '';

  const esFavoritoActual = entradaActual ? favoritosIds.includes(entradaActual.id) : false;

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-10 pb-16 space-y-10">
      {/* Cabecera con resumen de progreso persistente */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-stone-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
            Práctica y aprendizaje guiado
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100">
            Lecciones breves y repaso activo
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-slate-300 leading-relaxed">
            Practica vocabulario real del acervo con tarjetas de memoria, reconocimiento y armado
            morfológico. Tu progreso y tus favoritos se guardan localmente en este dispositivo.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 border-t lg:border-t-0 lg:border-l border-stone-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-8">
          <div>
            <p className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
              {resumen.completadas}/{resumen.totalLecciones}
            </p>
            <p className="text-xs text-stone-500 dark:text-slate-400">Lecciones</p>
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold text-[#9A3412] dark:text-teal-300 tabular-nums">
              {resumen.tarjetasDominadas}
            </p>
            <p className="text-xs text-stone-500 dark:text-slate-400">Dominadas</p>
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
              {resumen.tarjetasPorRepasar}
            </p>
            <p className="text-xs text-stone-500 dark:text-slate-400">Por repasar</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Columna izquierda: Selector de lecciones progresivas */}
        <aside aria-label="Lecciones disponibles" className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Ruta de aprendizaje
            </h2>
            {resumen.completadas > 0 && (
              <button
                type="button"
                onClick={() => setProgreso(PROGRESO_INICIAL_PRACTICA)}
                className="text-xs text-stone-500 hover:text-[#9A3412] dark:hover:text-teal-300 cursor-pointer"
              >
                Reiniciar avance
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {LECCIONES_PRACTICA.map((leccion) => {
              const activa = leccion.id === leccionActiva.id;
              const completada = progreso.leccionesCompletadas.includes(leccion.id);
              const mejorPuntaje = progreso.aciertosPorLeccion[leccion.id];

              return (
                <button
                  key={leccion.id}
                  type="button"
                  onClick={() => seleccionarLeccion(leccion.id)}
                  aria-current={activa ? 'step' : undefined}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    activa
                      ? 'border-[#9A3412] dark:border-teal-400 bg-white dark:bg-[#1A1D21]'
                      : 'border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-[#1A1D21]/60 hover:border-stone-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#9A3412] dark:text-teal-300 font-semibold">
                      0{leccion.numero}. {leccion.nivel}
                    </span>
                    {completada && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-teal-300 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{mejorPuntaje ?? 100}%</span>
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-slate-100 mt-1">
                    {leccion.titulo}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                    {leccion.subtituloNahuatl} · {leccion.ejercicios.length} actividades
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Columna derecha: Área interactiva de práctica */}
        <section
          aria-label="Actividad de práctica activa"
          className="lg:col-span-8 bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
            <div>
              <p className="text-xs font-mono text-[#9A3412] dark:text-teal-300">
                Lección 0{leccionActiva.numero} · {leccionActiva.nivel}
              </p>
              <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
                {leccionActiva.titulo}
              </h2>
            </div>

            {!leccionTerminada && (
              <span className="font-mono text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                Actividad {indiceEjercicio + 1} de {leccionActiva.ejercicios.length}
              </span>
            )}
          </div>

          {leccionTerminada ? (
            <div className="py-6 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-teal-300">
                  Sesión finalizada
                </p>
                <h3 className="font-serif text-3xl font-semibold text-stone-900 dark:text-slate-100">
                  Completaste «{leccionActiva.titulo}»
                </h3>
                <p className="text-base text-stone-600 dark:text-slate-300">
                  Obtuviste{' '}
                  <strong className="font-mono text-stone-900 dark:text-slate-100">
                    {aciertosSesion}/{leccionActiva.ejercicios.length}
                  </strong>{' '}
                  respuestas logradas (
                  {Math.round((aciertosSesion / leccionActiva.ejercicios.length) * 100)} %).
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => seleccionarLeccion(leccionActiva.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Repetir lección</span>
                </button>

                {leccionActiva.numero < LECCIONES_PRACTICA.length && (
                  <button
                    type="button"
                    onClick={() => {
                      const siguiente = LECCIONES_PRACTICA[leccionActiva.numero];
                      if (siguiente) seleccionarLeccion(siguiente.id);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 cursor-pointer"
                  >
                    <span>Siguiente lección</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ) : ejercicioActual ? (
            <div className="space-y-6">
              {/* Barra de progreso */}
              <div className="h-1.5 w-full rounded-full bg-stone-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#9A3412] dark:bg-teal-400 transition-all duration-200"
                  style={{
                    width: `${((indiceEjercicio + 1) / leccionActiva.ejercicios.length) * 100}%`,
                  }}
                />
              </div>

              <div className="flex items-start justify-between gap-4">
                <p className="text-sm sm:text-base font-medium text-stone-800 dark:text-slate-200 leading-relaxed">
                  {ejercicioActual.enunciado}
                </p>
                {entradaActual && (
                  <button
                    type="button"
                    onClick={() => alternarFavorito(entradaActual.id)}
                    aria-pressed={esFavoritoActual}
                    aria-label={
                      esFavoritoActual
                        ? `Quitar ${entradaActual.palabraNahuatl} de favoritos`
                        : `Guardar ${entradaActual.palabraNahuatl} en favoritos`
                    }
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      esFavoritoActual
                        ? 'border-[#9A3412] dark:border-teal-400 text-[#9A3412] dark:text-teal-300'
                        : 'border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300'
                    }`}
                  >
                    <Bookmark
                      className="w-3.5 h-3.5"
                      fill={esFavoritoActual ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    <span>{esFavoritoActual ? 'Guardada' : 'Favorito'}</span>
                  </button>
                )}
              </div>

              {/* Tipo 1: Tarjeta de repaso activo */}
              {ejercicioActual.tipo === 'tarjeta' && entradaActual && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315] p-6 sm:p-8 space-y-3">
                    <p className="text-xs text-stone-500 dark:text-slate-400">
                      {entradaActual.varianteDialectal} · {entradaActual.categoria}
                    </p>
                    <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#9A3412] dark:text-teal-300">
                      {entradaActual.palabraNahuatl}
                    </p>
                    {ejercicioActual.pista && (
                      <p className="text-xs text-stone-500 dark:text-slate-400">
                        Pista: {ejercicioActual.pista}
                      </p>
                    )}

                    {tarjetaRevelada && (
                      <div className="pt-4 mt-4 border-t border-stone-200 dark:border-slate-800 space-y-2">
                        <p className="text-lg font-semibold text-stone-900 dark:text-slate-100">
                          {entradaActual.traduccionEspanol}
                        </p>
                        {entradaActual.ejemplos[0] && (
                          <p className="text-sm italic text-stone-600 dark:text-slate-300">
                            «{entradaActual.ejemplos[0].nahuatl}» —{' '}
                            {entradaActual.ejemplos[0].espanol}
                          </p>
                        )}
                        <p className="text-xs text-stone-600 dark:text-slate-400">
                          {ejercicioActual.explicacion}
                        </p>
                      </div>
                    )}
                  </div>

                  {!tarjetaRevelada ? (
                    <button
                      type="button"
                      onClick={() => setTarjetaRevelada(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      <span>Mostrar significado</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => manejarRespuestaTarjeta(false)}
                          className="px-4 py-2.5 min-h-[42px] rounded-xl border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Repasar después
                        </button>
                        <button
                          type="button"
                          onClick={() => manejarRespuestaTarjeta(true)}
                          className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 cursor-pointer"
                        >
                          La domino
                        </button>
                      </div>
                      <Link
                        to={`/diccionario/entrada/${encodeURIComponent(entradaActual.id)}`}
                        className="text-xs font-semibold text-[#9A3412] dark:text-teal-300 hover:underline"
                      >
                        Ver ficha completa →
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Tipo 2: Reconocimiento por opción múltiple */}
              {ejercicioActual.tipo === 'reconocimiento' && ejercicioActual.opciones && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ejercicioActual.opciones.map((opcion) => {
                      const esElegida = opcionSeleccionada === opcion;
                      const esCorrecta = opcion === ejercicioActual.respuestaCorrecta;
                      const yaRespondido = opcionSeleccionada !== null;

                      let estilo =
                        'border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315] text-stone-800 dark:text-slate-200 hover:border-[#9A3412] dark:hover:border-teal-400';
                      if (yaRespondido) {
                        if (esCorrecta) {
                          estilo =
                            'border-emerald-600 dark:border-teal-400 bg-emerald-50 dark:bg-teal-950/40 text-stone-900 dark:text-slate-100 font-semibold';
                        } else if (esElegida) {
                          estilo =
                            'border-amber-700 dark:border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-stone-900 dark:text-slate-100';
                        }
                      }

                      return (
                        <button
                          key={opcion}
                          type="button"
                          disabled={yaRespondido}
                          onClick={() => manejarEleccion(opcion)}
                          className={`p-4 rounded-xl border text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${estilo}`}
                        >
                          {opcion}
                        </button>
                      );
                    })}
                  </div>

                  {opcionSeleccionada !== null && (
                    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
                          {opcionSeleccionada === ejercicioActual.respuestaCorrecta
                            ? 'Respuesta correcta'
                            : `Respuesta esperada: ${ejercicioActual.respuestaCorrecta}`}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-slate-300">
                          {ejercicioActual.explicacion}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          avanzarEjercicio(
                            opcionSeleccionada === ejercicioActual.respuestaCorrecta,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Continuar</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tipo 3: Armado guiado de palabras */}
              {ejercicioActual.tipo === 'armado' && ejercicioActual.armadoConfig && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315] p-5 space-y-2">
                    <p className="text-xs text-stone-500 dark:text-slate-400">
                      Vista previa del ensamble ({ejercicioActual.armadoConfig.glosaResultado})
                    </p>
                    <p className="font-serif text-3xl font-semibold text-[#9A3412] dark:text-teal-300">
                      {palabraArmadaVista}
                    </p>
                    {ejercicioActual.pista && (
                      <p className="text-xs text-stone-500 dark:text-slate-400">
                        Pista: {ejercicioActual.pista}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-stone-500 dark:text-slate-400">
                        1. Prefijo
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ejercicioActual.armadoConfig.prefijosOpciones.map((pref) => (
                          <button
                            key={pref || 'cero'}
                            type="button"
                            disabled={armadoComprobado !== null}
                            onClick={() => setPrefijoArmado(pref)}
                            className={`px-3 py-2 rounded-lg border font-mono text-xs font-semibold cursor-pointer ${
                              prefijoArmado === pref
                                ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40 text-[#9A3412] dark:text-teal-300'
                                : 'border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300'
                            }`}
                          >
                            {pref || 'Ø'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-stone-500 dark:text-slate-400">
                        2. Raíz
                      </p>
                      <div className="px-3.5 py-2 rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-100/70 dark:bg-slate-800/70 font-mono text-xs font-semibold text-stone-900 dark:text-slate-100 inline-block">
                        {ejercicioActual.armadoConfig.raiz}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-stone-500 dark:text-slate-400">
                        3. Sufijo
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ejercicioActual.armadoConfig.sufijosOpciones.map((suf) => (
                          <button
                            key={suf || 'sin-suf'}
                            type="button"
                            disabled={armadoComprobado !== null}
                            onClick={() => setSufijoArmado(suf)}
                            className={`px-3 py-2 rounded-lg border font-mono text-xs font-semibold cursor-pointer ${
                              sufijoArmado === suf
                                ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40 text-[#9A3412] dark:text-teal-300'
                                : 'border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300'
                            }`}
                          >
                            {suf || 'sin sufijo'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {armadoComprobado === null ? (
                    <button
                      type="button"
                      onClick={comprobarArmado}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 cursor-pointer"
                    >
                      Comprobar armado
                    </button>
                  ) : (
                    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#9A3412] dark:text-teal-300">
                          {armadoComprobado
                            ? 'Ensamble correcto'
                            : `Forma esperada: ${ejercicioActual.respuestaCorrecta}`}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-slate-300">
                          {ejercicioActual.explicacion}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => avanzarEjercicio(armadoComprobado)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Continuar</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
