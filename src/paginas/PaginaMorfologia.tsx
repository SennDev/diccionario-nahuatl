import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Layers, RotateCcw, Search } from 'lucide-react';
import { LEXICO_COMPLETO } from '../datos/lexicoEnriquecido';
import type { SegmentoMorfologico } from '../tipos/diccionario';
import {
  analizarPalabraNahuatl,
  construirPalabraNahuatl,
  extraerSustantivosParaConstructor,
  extraerVerbosParaConstructor,
  PREFIJOS_OBJETO_VERBAL,
  PREFIJOS_POSESIVOS,
  PREFIJOS_SUJETO,
  TIEMPOS_VERBALES,
} from '../utilidades/morfologiaNahuatl';

type PestanaMorfologia = 'constructor' | 'analizador';
type ModoConstructor = 'verbal' | 'nominal';

const EJEMPLOS_ANALISIS = [
  'nimitztlazohtla',
  'nikochitok',
  'niquitta',
  'nokaltah',
  'tinekih',
  'kwawitlan',
];

const ETIQUETA_FUNCION: Record<SegmentoMorfologico['funcion'], string> = {
  prefijo: 'Prefijo',
  raiz: 'Raíz léxica',
  sufijo: 'Sufijo',
  absolutivo: 'Absolutivo',
};

export function PaginaMorfologia() {
  const [parametrosUrl] = useSearchParams();
  const palabraInicialUrl = parametrosUrl.get('palabra') ?? '';

  const verbosCatalogo = useMemo(
    () => extraerVerbosParaConstructor(LEXICO_COMPLETO),
    [],
  );
  const sustantivosCatalogo = useMemo(
    () => extraerSustantivosParaConstructor(LEXICO_COMPLETO),
    [],
  );

  const idVerboInicial = useMemo(
    () =>
      verbosCatalogo.find((v) => v.palabraBase === 'Tlazohtla')?.id ??
      verbosCatalogo[0]?.id ??
      'tlazohtla',
    [verbosCatalogo],
  );
  const idSustantivoInicial = useMemo(
    () =>
      sustantivosCatalogo.find((s) => s.palabraBase === 'Kalli')?.id ??
      sustantivosCatalogo[0]?.id ??
      'kalli',
    [sustantivosCatalogo],
  );

  const [pestana, setPestana] = useState<PestanaMorfologia>(() =>
    palabraInicialUrl ? 'analizador' : 'constructor',
  );

  const [modoConstructor, setModoConstructor] = useState<ModoConstructor>('verbal');
  const [sujetoId, setSujetoId] = useState('ni');
  const [objetoId, setObjetoId] = useState('mitz');
  const [raizId, setRaizId] = useState(idVerboInicial);
  const [tiempoId, setTiempoId] = useState('presente');

  const [poseedorId, setPoseedorId] = useState('no');
  const [sustantivoId, setSustantivoId] = useState(idSustantivoInicial);
  const [esPluralNominal, setEsPluralNominal] = useState(false);

  const [palabraEntrada, setPalabraEntrada] = useState(
    () => palabraInicialUrl || 'nimitztlazohtla',
  );
  const [palabraAnalizada, setPalabraAnalizada] = useState(
    () => palabraInicialUrl || 'nimitztlazohtla',
  );

  useEffect(() => {
    if (palabraInicialUrl) {
      setPestana('analizador');
      setPalabraEntrada(palabraInicialUrl);
      setPalabraAnalizada(palabraInicialUrl);
    }
  }, [palabraInicialUrl]);

  const resultadoConstruido = useMemo(() => {
    if (modoConstructor === 'nominal') {
      return construirPalabraNahuatl(
        {
          modo: 'nominal',
          poseedorId,
          sustantivoId,
          plural: esPluralNominal,
        },
        { verbos: verbosCatalogo, sustantivos: sustantivosCatalogo },
      );
    }
    return construirPalabraNahuatl(
      {
        modo: 'verbal',
        sujetoId,
        objetoId,
        raizId,
        tiempoId,
      },
      { verbos: verbosCatalogo, sustantivos: sustantivosCatalogo },
    );
  }, [
    modoConstructor,
    poseedorId,
    sustantivoId,
    esPluralNominal,
    sujetoId,
    objetoId,
    raizId,
    tiempoId,
    verbosCatalogo,
    sustantivosCatalogo,
  ]);

  const resultadoAnalisis = useMemo(
    () => analizarPalabraNahuatl(palabraAnalizada, LEXICO_COMPLETO),
    [palabraAnalizada],
  );

  const manejarAnalisis = (evento: FormEvent) => {
    evento.preventDefault();
    setPalabraAnalizada(palabraEntrada);
  };

  const enviarAlAnalizador = (termino: string) => {
    setPalabraEntrada(termino);
    setPalabraAnalizada(termino);
    setPestana('analizador');
  };

  const reiniciarConstructor = () => {
    setSujetoId('ni');
    setObjetoId('mitz');
    setRaizId(idVerboInicial);
    setTiempoId('presente');
    setPoseedorId('no');
    setSustantivoId(idSustantivoInicial);
    setEsPluralNominal(false);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-10 pb-16 space-y-10">
      {/* Cabecera */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
            Explorador morfológico conectado al acervo
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100">
            Cómo se forman las palabras en náhuatl
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-slate-300 leading-relaxed">
            Ensambla palabras directamente con verbos y sustantivos reales del catálogo o descompón
            términos completos para identificar prefijos, raíz y sufijos.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Modo del explorador morfológico"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 self-start md:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'constructor'}
            onClick={() => setPestana('constructor')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              pestana === 'constructor'
                ? 'bg-white dark:bg-[#1A1D21] text-[#9A3412] dark:text-teal-300 shadow-xs'
                : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            Constructor de palabras
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'analizador'}
            onClick={() => setPestana('analizador')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              pestana === 'analizador'
                ? 'bg-white dark:bg-[#1A1D21] text-[#9A3412] dark:text-teal-300 shadow-xs'
                : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            Analizador de términos
          </button>
        </div>
      </header>

      {pestana === 'constructor' ? (
        <section aria-label="Constructor interactivo de palabras" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Panel izquierdo: Escenario de resultado en tiempo real */}
          <div className="lg:col-span-5 bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Palabra ensamblada
              </span>
              <button
                type="button"
                onClick={reiniciarConstructor}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-slate-400 hover:text-[#9A3412] dark:hover:text-teal-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reiniciar</span>
              </button>
            </div>

            <div className="py-4 border-y border-stone-200 dark:border-slate-800 space-y-2">
              <p
                data-testid="palabra-construida"
                className="font-serif text-3xl sm:text-4xl font-semibold text-[#9A3412] dark:text-teal-300 break-words"
              >
                {resultadoConstruido.palabraResultante}
              </p>
              <p className="text-lg font-medium text-stone-900 dark:text-slate-100">
                «{resultadoConstruido.traduccionConstruida}»
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Desglose por piezas
              </p>
              <div className="space-y-2">
                {resultadoConstruido.segmentos.map((seg, i) => (
                  <div
                    key={`${seg.forma}-${i}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#111315]"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-sm font-semibold text-[#9A3412] dark:text-teal-300">
                        {seg.forma}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-slate-400">
                        {ETIQUETA_FUNCION[seg.funcion]}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-stone-700 dark:text-slate-200 text-right">
                      {seg.glosa}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
              {resultadoConstruido.notaMorfofonologica}
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => enviarAlAnalizador(resultadoConstruido.palabraResultante)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#9A3412] dark:text-teal-300" aria-hidden="true" />
                <span>Descomponer en el analizador</span>
              </button>

              {resultadoConstruido.entradaId && (
                <Link
                  to={`/diccionario/entrada/${encodeURIComponent(resultadoConstruido.entradaId)}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 transition-colors"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Abrir ficha de «{resultadoConstruido.palabraBase}» en el diccionario</span>
                </Link>
              )}
            </div>
          </div>

          {/* Panel derecho: Selectores de piezas morfológicas */}
          <div className="lg:col-span-7 space-y-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModoConstructor('verbal')}
                aria-pressed={modoConstructor === 'verbal'}
                className={`px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  modoConstructor === 'verbal'
                    ? 'bg-[#9A3412] dark:bg-teal-400 border-[#9A3412] dark:border-teal-400 text-white dark:text-slate-950'
                    : 'bg-white dark:bg-[#1A1D21] border-stone-200 dark:border-slate-800 text-stone-700 dark:text-slate-300'
                }`}
              >
                Construcción verbal ({verbosCatalogo.length} verbos del acervo)
              </button>
              <button
                type="button"
                onClick={() => setModoConstructor('nominal')}
                aria-pressed={modoConstructor === 'nominal'}
                className={`px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  modoConstructor === 'nominal'
                    ? 'bg-[#9A3412] dark:bg-teal-400 border-[#9A3412] dark:border-teal-400 text-white dark:text-slate-950'
                    : 'bg-white dark:bg-[#1A1D21] border-stone-200 dark:border-slate-800 text-stone-700 dark:text-slate-300'
                }`}
              >
                Posesión nominal ({sustantivosCatalogo.length} sustantivos)
              </button>
            </div>

            {modoConstructor === 'verbal' ? (
              <div className="space-y-7">
                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    01. Prefijo de sujeto (quién realiza la acción)
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {PREFIJOS_SUJETO.map((pieza) => (
                      <button
                        key={pieza.id}
                        type="button"
                        onClick={() => setSujetoId(pieza.id)}
                        aria-pressed={sujetoId === pieza.id}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          sujetoId === pieza.id
                            ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40'
                            : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] hover:border-stone-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold text-[#9A3412] dark:text-teal-300">
                          {pieza.forma}
                        </p>
                        <p className="text-xs text-stone-700 dark:text-slate-300 mt-0.5">
                          {pieza.glosa}
                        </p>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    02. Prefijo de objeto o reflexivo
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {PREFIJOS_OBJETO_VERBAL.map((pieza) => (
                      <button
                        key={pieza.id}
                        type="button"
                        onClick={() => setObjetoId(pieza.id)}
                        aria-pressed={objetoId === pieza.id}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          objetoId === pieza.id
                            ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40'
                            : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] hover:border-stone-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold text-[#9A3412] dark:text-teal-300">
                          {pieza.forma || 'Ø'}
                        </p>
                        <p className="text-xs text-stone-700 dark:text-slate-300 mt-0.5">
                          {pieza.glosa}
                        </p>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    03. Verbo del catálogo ({verbosCatalogo.length} raíces disponibles)
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {verbosCatalogo.map((raiz) => (
                      <button
                        key={raiz.id}
                        type="button"
                        onClick={() => setRaizId(raiz.id)}
                        aria-pressed={raizId === raiz.id}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          raizId === raiz.id
                            ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40'
                            : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] hover:border-stone-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <p className="font-serif text-base font-semibold text-stone-900 dark:text-slate-100">
                          {raiz.forma}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-slate-400 mt-0.5 truncate">
                          {raiz.glosa} · {raiz.transitivo ? 'transitivo' : 'intransitivo'}
                        </p>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    04. Sufijo de tiempo o aspecto
                  </legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {TIEMPOS_VERBALES.map((tiempo) => (
                      <button
                        key={tiempo.id}
                        type="button"
                        onClick={() => setTiempoId(tiempo.id)}
                        aria-pressed={tiempoId === tiempo.id}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          tiempoId === tiempo.id
                            ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40'
                            : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] hover:border-stone-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold text-[#9A3412] dark:text-teal-300">
                          {tiempo.forma || 'Presente simple'}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-slate-400 mt-0.5">
                          {tiempo.descripcion}
                        </p>
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            ) : (
              <div className="space-y-7">
                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    01. Prefijo posesivo
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {PREFIJOS_POSESIVOS.map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => setPoseedorId(pos.id)}
                        aria-pressed={poseedorId === pos.id}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          poseedorId === pos.id
                            ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40'
                            : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] hover:border-stone-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold text-[#9A3412] dark:text-teal-300">
                          {pos.forma}
                        </p>
                        <p className="text-xs text-stone-700 dark:text-slate-300 mt-0.5">
                          {pos.glosa}
                        </p>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    02. Sustantivos reales del acervo ({sustantivosCatalogo.length} disponibles)
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {sustantivosCatalogo.map((sust) => (
                      <button
                        key={sust.id}
                        type="button"
                        onClick={() => setSustantivoId(sust.id)}
                        aria-pressed={sustantivoId === sust.id}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          sustantivoId === sust.id
                            ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40'
                            : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] hover:border-stone-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <p className="font-serif text-base font-semibold text-stone-900 dark:text-slate-100">
                          {sust.forma}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-slate-400 mt-0.5 truncate">
                          {sust.traduccion} (raíz {sust.raizNominal}-)
                        </p>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    03. Número nominal
                  </legend>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setEsPluralNominal(false)}
                      aria-pressed={!esPluralNominal}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        !esPluralNominal
                          ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40 text-[#9A3412] dark:text-teal-300'
                          : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] text-stone-700 dark:text-slate-300'
                      }`}
                    >
                      Singular
                    </button>
                    <button
                      type="button"
                      onClick={() => setEsPluralNominal(true)}
                      aria-pressed={esPluralNominal}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        esPluralNominal
                          ? 'border-[#9A3412] dark:border-teal-400 bg-amber-50/70 dark:bg-teal-950/40 text-[#9A3412] dark:text-teal-300'
                          : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#1A1D21] text-stone-700 dark:text-slate-300'
                      }`}
                    >
                      Plural (-wān / -meh)
                    </button>
                  </div>
                </fieldset>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section aria-label="Analizador morfológico de palabras" className="max-w-3xl space-y-8">
          <form onSubmit={manejarAnalisis} className="space-y-3">
            <label htmlFor="entrada-analizador" className="block text-sm font-medium text-stone-700 dark:text-slate-300">
              Ingresa una palabra en náhuatl (admite ortografía clásica o moderna)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-5 h-5 text-stone-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="entrada-analizador"
                  type="text"
                  value={palabraEntrada}
                  onChange={(e) => setPalabraEntrada(e.target.value)}
                  placeholder="Ej. nimitztlazohtla, niquitta, nokaltah..."
                  className="w-full pl-11 pr-4 py-3.5 min-h-[48px] rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#1A1D21] text-stone-900 dark:text-slate-100 text-base focus:outline-none focus:ring-2 focus:ring-[#9A3412] dark:focus:ring-teal-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#9A3412] dark:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold hover:bg-[#7C2D12] dark:hover:bg-teal-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Analizar</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
              <span>Ejemplos rápidos:</span>
              {EJEMPLOS_ANALISIS.map((ej) => (
                <button
                  key={ej}
                  type="button"
                  onClick={() => {
                    setPalabraEntrada(ej);
                    setPalabraAnalizada(ej);
                  }}
                  className="px-2.5 py-1 rounded-md border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#1A1D21] font-mono text-stone-700 dark:text-slate-300 hover:border-[#9A3412] dark:hover:border-teal-400 cursor-pointer"
                >
                  {ej}
                </button>
              ))}
            </div>
          </form>

          {resultadoAnalisis.mensajeError ? (
            <p role="alert" className="text-sm font-medium text-[#9A3412] dark:text-amber-300">
              {resultadoAnalisis.mensajeError}
            </p>
          ) : (
            <div className="bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-4">
                <div>
                  <p className="text-xs text-stone-500 dark:text-slate-400">
                    Descomposición morfológica
                  </p>
                  <h2 className="font-serif text-3xl font-semibold text-stone-900 dark:text-slate-100 mt-1">
                    {resultadoAnalisis.segmentos.map((s) => s.forma.replace(/-/g, '')).join(' · ')}
                  </h2>
                </div>
                <span className="text-xs font-mono text-stone-500 dark:text-slate-400">
                  {resultadoAnalisis.raizIdentificada
                    ? 'Raíz identificada en el acervo'
                    : 'Segmentación tentativa'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 dark:border-slate-800 text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      <th className="py-2.5 pr-4 font-semibold">Segmento</th>
                      <th className="py-2.5 pr-4 font-semibold">Función</th>
                      <th className="py-2.5 font-semibold">Significado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                    {resultadoAnalisis.segmentos.map((seg, idx) => (
                      <tr key={`${seg.forma}-${idx}`}>
                        <td className="py-3 pr-4 font-mono font-semibold text-[#9A3412] dark:text-teal-300 whitespace-nowrap">
                          {seg.forma}
                        </td>
                        <td className="py-3 pr-4 text-stone-700 dark:text-slate-300 whitespace-nowrap">
                          {ETIQUETA_FUNCION[seg.funcion]}
                        </td>
                        <td className="py-3 text-stone-600 dark:text-slate-400">
                          {seg.glosa}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone-100 dark:border-slate-800">
                <p className="text-sm text-stone-700 dark:text-slate-300">
                  Lectura de componentes:{' '}
                  <strong className="font-semibold text-stone-900 dark:text-slate-100">
                    {resultadoAnalisis.traduccionAproximada}
                  </strong>
                </p>

                {resultadoAnalisis.entradaRaiz && (
                  <Link
                    to={`/diccionario/entrada/${encodeURIComponent(resultadoAnalisis.entradaRaiz.id)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] dark:text-teal-300 hover:underline whitespace-nowrap"
                  >
                    <span>Ver ficha de «{resultadoAnalisis.entradaRaiz.palabraNahuatl}»</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
