import type { LessonDefinition } from '../../types/dsp'

export const distortionFamiliesLesson: LessonDefinition = {
    id: 'distortion-families',
    title: 'Torzítási karakterek és szaturációk',
    shortTitle: 'Karakterek',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'Nem minden torzítás ugyanaz: csöves, tranzisztoros, tape és console jelleg más görbével és más spektrummal dolgozik.',
    takeaway: 'A hangkarakter szempontjából legalább annyira fontos a torzítás görbéje, mint a drive mennyisége.',
    formula: 'y = f(x), ahol f karakterfüggő',
    beginnerText: ['A csöves és tape jelleg általában lágyabban kerekít, a keményebb tranzisztoros clipping gyorsabban falba ütközik.', 'A különböző karakterek nem csak másképp néznek ki matematikailag, hanem más harmonikus eloszlást is adnak. Innen tovább ugorhatsz a {{ref:tape-saturator-advanced|haladó tape saturator}} részhez is.'],
    mathText: ['Különböző statikus nemlinearitások eltérő harmonikus struktúrát hoznak létre. A transfer curve alakja erősen meghatározza a kimeneti FFT-t.', 'A tape és console jelleg sokszor nem tiszta clip, hanem enyhe kompressziót és lekerekítést is hordoz.'],
    quiz: [
      { prompt: 'Miért nem ugyanaz minden torzítás?', answer: 'Mert más transfer curve szerint formálják át a jelet.' },
      { prompt: 'Miben más a csöves és a kemény clipping?', answer: 'A csöves általában fokozatosabb, a kemény clipping hirtelen vág.' },
      { prompt: 'Miért fontos ezt külön látni?', answer: 'Mert a hangszín és a harmonikus spektrum közvetlenül ebből jön.' },
    ],
    blocks: [{ type: 'distortion-families' }],
  }
