import imagenCodice from '../assets/images/historia_amoxtli_codice_1796057716804.jpg';
import imagenHuasteca from '../assets/images/saber_huasteca_niebla_1796057716553.jpg';

export function PaginaHistoria() {
  return (
    <div className="mx-auto max-w-[960px] px-4 sm:px-6 pt-10 pb-16 space-y-12">
      <header className="space-y-3 border-b border-stone-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412] dark:text-teal-300">
          Memoria histórica bilingüe
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-slate-100">
          Historia del Nāhuatlahtōlli
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300">
          Tlahtōlli tlen ōmochīw, ōtlachix ōjtika panōki · Una lengua de orígenes, resistencia y presente vivo
        </p>
      </header>

      <article className="space-y-12 text-base leading-relaxed">
        {/* Sección 1 */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#9A3412] dark:text-teal-300">
            01. Ixkintlan · Orígenes yuto-aztecas y migración
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Español
              </p>
              <p>
                El náhuatl, o <em className="italic">nāhuatlahtōlli</em> («lengua clara»), pertenece a la gran familia lingüística{' '}
                <strong>yuto-azteca</strong>, originaria del suroeste de Estados Unidos y noroeste de México. A lo largo de milenios,
                grupos proto-nahuas migraron hacia el sur, diversificándose y asentándose en Mesoamérica mucho antes de la era mexica.
              </p>
              <p>
                Esta temprana dispersión dio lugar a variantes antiguas. Se debate la presencia náhuatl en{' '}
                <strong>Teotihuacan</strong>, pero es clara su asociación con la cultura <strong>tolteca</strong> en Tula (aprox. 900–1150 d.C.),
                cuyo prestigio influyó en lenguas y culturas posteriores.
              </p>
            </div>

            <div className="bg-stone-100/80 dark:bg-[#16191D] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A3412] dark:text-teal-300">
                Náhuatl de la Huasteca
              </p>
              <p>
                Nin tlahtōlli nāhuatl, tlen itoka <em className="italic">nāhuatlahtōlli</em> («tlahtōlli tlen kwalli kāki»), walajki itech se weyi sentetl
                tlahtōlli tlen motoka <strong>yuto-azteca</strong>, ixkintlan ompa tlen axan Estados Unidos iwan Mēxihko tlani.
              </p>
              <p>
                Pampa yohwi moixpanakeh, mochīw miyek tlahtōlli tlahko tlahko. Kitoah ompa <strong>Teotihuacan</strong> tlahtoāyah nāhuatl, uan okachi
                kimatih kwalli ompa <strong>Tōllan</strong>, ik weyi altepētl toltekatl (kemah 900–1150 xiwitl).
              </p>
            </div>
          </div>
        </section>

        {/* Sección 2 */}
        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#9A3412] dark:text-teal-300">
            02. Achto Nemiliztli · Época clásica y expansión mexica
          </h2>

          <figure>
            <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-slate-800 max-h-[380px]">
              <img
                src={imagenCodice}
                alt="Códice mesoamericano doblado en papel amate con pigmentos minerales"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="mt-2 text-xs font-serif italic text-stone-500 dark:text-slate-400">
              Fig. 1 — Tradición de amoxtli (códices) en papel amate y escritura pictográfica.
            </figcaption>
          </figure>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Español
              </p>
              <p>
                En el Posclásico Tardío (1200–1521 d.C.), la variante de <strong>México-Tenochtitlan</strong>, <strong>Texcoco</strong> y{' '}
                <strong>Tlacopan</strong> se consolidó como <strong>Náhuatl Clásico</strong>, usado como lengua franca en gobierno, comercio y poesía (<em className="italic">cuīcatl</em>).
              </p>
              <p>
                Se registró en códices (<em className="italic">āmoxtli</em>) mediante un sistema logosilábico, mientras los <em className="italic">tlamatinimeh</em>{' '}
                desarrollaron una profunda tradición literaria y filosófica.
              </p>
            </div>

            <div className="bg-stone-100/80 dark:bg-[#16191D] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A3412] dark:text-teal-300">
                Náhuatl de la Huasteca
              </p>
              <p>
                Kemah yiyi wehkawitl (1200–1521 xiwitl), tlen tlahtoāyah ompa <strong>Mēxihko-Tenochtitlan</strong>, <strong>Texkoko</strong> iwan{' '}
                <strong>Tlakopan</strong> itoka axan <strong>Nāhuatl Wewehkapan</strong>.
              </p>
              <p>
                Otlakuilōke ipan <strong>āmoxtli</strong> ika se machiyotl tlen kinextiā tlamantli iwan tlahtōlli. In <em className="italic">tlamatinimeh</em>{' '}
                okichīwkeh weyi tlahtōlli iwan nemilizmachiyotl.
              </p>
            </div>
          </div>
        </section>

        {/* Sección 3 */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#9A3412] dark:text-teal-300">
            03. Tlachihchihualiztli · Colonia y resistencia lingüística
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Español
              </p>
              <p>
                Tras 1521, las comunidades nahuas resistieron manteniendo su lengua en la vida diaria y adoptaron el alfabeto latino para redactar
                testamentos, crónicas locales, peticiones y títulos de tierras durante toda la época colonial.
              </p>
            </div>

            <div className="bg-stone-100/80 dark:bg-[#16191D] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A3412] dark:text-teal-300">
                Náhuatl de la Huasteca
              </p>
              <p>
                In māsēwalmeh <strong>otlachixkeh</strong>, omomachtihkeh ken tlakuiloah ika in kaxtil machiotl <strong>ipan intlahtōl</strong>:
                okichīwkeh amatl tlen kitoah ken tlaxexeloah intlatki iwan ken opanōk ipan innaltepētl.
              </p>
            </div>
          </div>
        </section>

        {/* Sección 4 */}
        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#9A3412] dark:text-teal-300">
            04. Axan Ipan · Presente diverso y revitalización
          </h2>

          <figure>
            <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-slate-800 max-h-[380px]">
              <img
                src={imagenHuasteca}
                alt="Paisaje serrano de la Huasteca con neblina matinal y comunidades rurales"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="mt-2 text-xs font-serif italic text-stone-500 dark:text-slate-400">
              Fig. 2 — Territorio serrano de la Huasteca, una de las regiones con mayor vitalidad del náhuatl actual.
            </figcaption>
          </figure>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#1A1D21] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Español
              </p>
              <p>
                Hoy más de 1.6 millones de personas hablan náhuatl (INEGI 2020), siendo la lengua originaria con mayor número de hablantes en México.
                Hablantes, docentes y colectivos impulsan su transmisión y presencia en espacios digitales.
              </p>
            </div>

            <div className="bg-stone-100/80 dark:bg-[#16191D] border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-stone-800 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A3412] dark:text-teal-300">
                Náhuatl de la Huasteca
              </p>
              <p>
                Okachi 1.6 millones tlakameh kitlahtoah (INEGI 2020). Axan onkah se weyi yōlchikawaliztli para <strong>ma oksepa yoliki</strong> nin tlahtōlli,
                tlen kichihuah altepēmeh, temachtihkeh iwan oksekin ipan internet.
              </p>
            </div>
          </div>
        </section>

        {/* Fuentes */}
        <section className="pt-8 border-t border-stone-200 dark:border-slate-800 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100">
            Tlen Ōtechpalehui · Fuentes de referencia
          </h2>
          <ul className="space-y-2 text-sm text-stone-600 dark:text-slate-400 list-disc pl-5">
            <li>Beller, Richard &amp; Patricia Beller (1979). <em className="italic">Huasteca Nahuatl</em>. Modern Aztec Grammatical Sketches.</li>
            <li>Croft, Kenneth (1953). <em className="italic">Matlapa Nahuatl: A Study in Descriptive Linguistics</em>.</li>
            <li>INALI. <em className="italic">Catálogo de las Lenguas Indígenas Nacionales</em>.</li>
            <li>Launey, Michel (2011). <em className="italic">An Introduction to Classical Nahuatl</em>.</li>
            <li>Lockhart, James (1992). <em className="italic">The Nahuas After the Conquest</em>.</li>
            <li>Peralta Ramírez, Valentín (2007). <em className="italic">El Nawat de la Huasteca</em>. INPI/CDI.</li>
            <li>Stiles, Neville (1983). <em className="italic">A Huasteca Nahuatl (Hidalgo) Fieldworker&apos;s Vocabulary</em>.</li>
          </ul>
        </section>
      </article>
    </div>
  );
}
