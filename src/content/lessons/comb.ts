import type { LessonDefinition } from '../../types/dsp'

export const combLesson: LessonDefinition = {
    id: 'comb',
    title: 'Comb filtering',
    shortTitle: 'Comb',
    status: 'ready',
    section: 'Haladó DSP',
    summary: 'Egy jel és a késleltetett másolata fogazott kioltási mintát okoz a spektrumban.',
    takeaway: 'Ettől lesz a hang vékony, üreges vagy furán színezett, amikor két majdnem azonos jel kissé elcsúszva szól együtt.',
    formula: 'y[n] = x[n] + g * x[n - d]',
    beginnerText: ['A két hasonló jel bizonyos frekvenciákon erősít, máshol gyengít vagy kiolt.', 'A frekvenciatartományban ez szabályos fogszerű mintát ad, innen a név.'],
    mathText: ['A kioltási nullák helye a késleltetéstől függ. Minél rövidebb a delay, annál ritkább a fogazat.', 'Ez a legegyszerűbb FIR-comb intuíció, és közvetlenül megjelenik FFT analyserben is.'],
    quiz: [
      { prompt: 'Mi okozza a comb filtert?', answer: 'Egy jel és a kissé késleltetett másolata.' },
      { prompt: 'Miért fogazott a spektrum?', answer: 'Mert periodikusan ismétlődnek az erősítések és kioltások.' },
      { prompt: 'Milyen hangérzetet ad?', answer: 'Vékony, üreges, néha fázisos karaktert.' },
    ],
    blocks: [{ type: 'comb' }],
  }
