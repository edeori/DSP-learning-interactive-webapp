import type { LessonDefinition } from '../../types/dsp'

export const guitarAmpModelingLesson: LessonDefinition = {
    id: 'guitar-amp-modeling',
    title: 'Példa: gitárerősítő és torzító modellek',
    shortTitle: 'Gitár amp modellek',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Konkrét modellezési minták torzítópedálokra és gitárerősítőkre: filter + nonlinearity + EQ, illetve grey-box / block-oriented megközelítések.',
    takeaway: 'A gyakorlatban a jól magyarázható gitártorzítók gyakran blokkos modellekből állnak: előszűrés, nemlinearitás, utószűrés, esetleg többször egymás után.',
    formula: 'H1(z) -> f(x) -> H2(z)',
    beginnerText: [
      'Sok gitártorzító nem egyetlen varázsfüggvény. Inkább több egymás utáni lépés: bemeneti szűrés, clipping vagy csöves jellegű torzítás, majd hangszínkorrekció.',
      'Ez azért jó hír, mert a pluginfejlesztésben egy ilyen blokkos lánc jól érthető, jól mérhető és jól finomhangolható.',
    ],
    mathText: [
      'A DAFx irodalomban gyakori a filter-distortion-filter vagy Wiener / Wiener-Hammerstein jellegű struktúra. Ez kompromisszum az értelmezhetőség és a hiteles hang között.',
      'A klasszikus Tube Screamer típusú pedáloknál a diódás clipping környékét sokszor conditioning filter + memoryless nonlinearity + equalization filter közelítésben írják le.',
    ],
    quiz: [
      { prompt: 'Mi a blokkos gitármodell előnye?', answer: 'Könnyen értelmezhető, hangolható és számításilag is ésszerű.' },
      { prompt: 'Miért van a clipping előtt és után is szűrés?', answer: 'Mert a torzítás színét erősen befolyásolja, milyen spektrumot tolsz bele és mit hagysz meg utána.' },
      { prompt: 'Miért nem mindig kell teljes circuit simulation?', answer: 'Mert egy jól választott grey-box modell gyakran elég jó és sokkal olcsóbb számolni.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Konkrét algoritmusminta: filter -> nonlinearity -> EQ',
          paragraphs: [
            'A Yeh–Abel–Smith DAFx-07 cikk egy fizikailag motivált, de számításilag olcsó megközelítést mutat be gitár overdrive és distortion pedálokra. A fő ötlet: conditioning filter, memória nélküli nemlinearitás, majd equalization filter.',
            'Ez kiváló tananyag, mert jól látni benne, hogy a torzítás hangját nem csak maga a clipping, hanem a torzítás elé és mögé rakott frekvenciaformálás adja.',
            'Kapcsolódó interaktív részek: {{ref:distortion|Torzítás és szaturáció}}, {{ref:aliasing|Aliasing és oversampling}}.',
          ],
        },
      },
      {
        type: 'concept-text',
        payload: {
          title: 'Miért nem látványos néha a sag?',
          paragraphs: [
            'A sag gyakran nem a statikus transfer görbén látszik igazán, hanem időfüggő jelenségként: a nagy tranziens kicsit összeroppantja a következő pillanatok drive-ját. Emiatt került be külön sag görbe is a modellbe.',
          ],
        },
      },
      { type: 'guitar-amp-advanced' },
      {
        type: 'concept-text',
        payload: {
          title: 'Grey-box és black-box',
          paragraphs: [
            'Ha ismered a kapcsolást és az elemek jellegét, grey-box vagy circuit-informed modellt építhetsz. Ha csak bemenet-kimenet méréseid vannak, akkor block-oriented black-box modell is működhet.',
            'A DAFx-16 cikkben lineáris blokk és paraméteres input/output nemlinearitás együttese ad rugalmas torzítómodellt. Ez közel áll ahhoz, ahogy sok modern plugin iterál prototípusokon.',
          ],
        },
      },
    ],
    sources: [
      { label: 'DAFx-07: Simplified, physically-informed models of distortion and overdrive guitar effects pedals', url: 'https://dafx.labri.fr/main/papers/p189.pdf' },
      { label: 'DAFx-16: Black-box modeling of distortion circuits with block-oriented models', url: 'https://www.dafx.de/paper-archive/2016/dafxpapers/06-DAFx-16_paper_16-PN.pdf' },
      { label: 'Computer Music Journal review of vacuum-tube guitar amplifier modeling', url: 'https://direct.mit.edu/comj/article-pdf/33/2/85/1855308/comj.2009.33.2.85.pdf' },
    ],
  }
