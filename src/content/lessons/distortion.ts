import type { LessonDefinition } from '../../types/dsp'

export const distortionLesson: LessonDefinition = {
    id: 'distortion',
    title: 'Torzítás és szaturáció',
    shortTitle: 'Torzítás',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A nemlinearitás új harmonikusokat hoz létre, ezért lesz a hang gazdagabb.',
    takeaway: 'Minél keményebb a clip, annál több magas harmonikus keletkezik, ezért fontos a drive és az oversampling együtt kezelése.',
    formula: 'y = f(x)',
    beginnerText: ['A torzító nem csak hangosít, hanem át is formálja a hullámot. Ettől jelennek meg új felharmonikusok.', 'A lágyabb görbék zeneibbek, a kemény clippelés agresszívebb és fényesebb spektrumot ad.'],
    mathText: ['A waveshaper statikus nemlineáris függvényként modellezhető. A bemeneti szinusz kimenetén új harmonikusok jelennek meg.', 'A kimeneti spektrum itt valódi FFT-ből számolódik, nem analitikus feltételezésből.'],
    quiz: [
      { prompt: 'Miért jelennek meg új harmonikusok?', answer: 'Mert a nemlineáris görbe átformálja a szinuszt.' },
      { prompt: 'Mit csinál a drive?', answer: 'Erősebben nyomja bele a jelet a waveshaper karakterisztikájába.' },
      { prompt: 'Miért lesz kemény clipnél fényesebb a hang?', answer: 'Mert több magas harmonikus termelődik.' },
    ],
    blocks: [{ type: 'distortion' }],
    sources: [
      { label: 'Yeh, Abel, Smith (DAFx-07): Distortion and Overdrive Pedals', url: 'https://dafx.labri.fr/main/papers/p189.pdf' },
      { label: 'Eichas, Zölzer (DAFx-16): Black-box Distortion Modeling', url: 'https://www.dafx.de/paper-archive/2016/dafxpapers/06-DAFx-16_paper_16-PN.pdf' },
    ],
  }
