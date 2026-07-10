import type { LessonDefinition } from '../../types/dsp'

export const tubeSaturationDeepDiveLesson: LessonDefinition = {
    id: 'tube-saturation-deep-dive',
    title: 'Tube saturáció részletesen',
    shortTitle: 'Tube saturation',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A csöves karakter nem csak annyi, hogy `tanh`: munkapont, félhullám-aszimmetria, fokozatközi visszacsatolás és drive-eloszlás is számít.',
    takeaway: 'A hiteles tube jelleghez nem elég egy lágy görbe; az is fontos, hogyan és hol lesz aszimmetrikus, illetve mennyire kompresszív a reakció.',
    formula: 'y[n] = f(x[n] + bias + fb * y[n-1])',
    beginnerText: [
      'A tube szaturációt sokszor lágy, zenei torzításként emlegetik, de valójában több dolog rakódik egymásra.',
      'A munkapont-eltolás, a pozitív és negatív félhullám eltérő viselkedése és a fokozatok közötti kölcsönhatás együtt adja a karaktert.',
      'Ha viszont túl messzire hajtod a modellt, a csöves jelleg átbillenhet fuzzosabb karakterbe. Ilyenkor a jel hosszabb ideig ül a plafon közelében, a lecsengés recésebb lesz, és a hang elveszítheti a természetesebb amp-érzetet.',
    ],
    mathText: [
      'A legegyszerűbb közelítés lehet statikus waveshaper, de sok plugin ezt bias, aszimmetria, lokális feedback és több fokozat kombinációjával finomítja.',
      'Az aszimmetria főleg páros harmonikusokat emelhet ki, míg a visszacsatolás kisimíthatja a görbe effektív meredekségét és más dinamikát adhat.',
      'Szélsőséges drive-nál a görbe egyre inkább kvázi hard-clipszerűen viselkedik, és a magasabb rendű harmonikusok gyors felszaporodása miatt a spektrum könnyen fuzz irányba tolódik.',
    ],
    quiz: [
      { prompt: 'Miért kevés önmagában a tanh?', answer: 'Mert nem mutatja meg a munkapont-eltolást, félhullám-különbséget és a fokozatközi kölcsönhatást.' },
      { prompt: 'Mit csinál a bias?', answer: 'Eltolja a működési pontot, ezért aszimmetrikusabb lehet a torzítás.' },
      { prompt: 'Miért érdekes a feedback?', answer: 'Mert kompresszívebb, simább reakciót adhat és módosítja a karaktert.' },
      { prompt: 'Miért válhat fuzzossá a tube modell nagyon nagy drive-nál?', answer: 'Mert a görbe túl sokat tölt közel a plafonon, összelapul a dinamika, és sok magas rendű harmonikus jelenik meg.' },
    ],
    blocks: [{ type: 'tube-saturation-advanced' }],
  }
