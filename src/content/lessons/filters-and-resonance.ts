import type { LessonDefinition } from '../../types/dsp'

export const filtersAndResonanceLesson: LessonDefinition = {
    id: 'filters-and-resonance',
    title: 'Szűrők és rezonancia',
    shortTitle: 'Szűrők',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Low-pass, cutoff és rezonancia: hogyan formálod a spektrumot és a karaktert.',
    takeaway: 'A szűrő nem csak vág, hanem a rezonanciával hangsúlyt és karaktert is ad.',
    beginnerText: [
      'A cutoff megadja, hol kezdjen a szűrő erősen hatni. A rezonancia a cutoff környékét emeli meg.',
      'Ettől lesz sok szűrő “éneklő”, karakteres vagy szintiszerű.',
    ],
    mathText: [
      'A frekvencia-válasz görbe és a kimeneti spektrum együtt jól mutatja, mit csinál a szűrő a jellel.',
    ],
    quiz: [
      { prompt: 'Mit csinál a cutoff?', answer: 'Meghatározza, hol kezdjen erősebben szűrni a rendszer.' },
      { prompt: 'Mit csinál a rezonancia?', answer: 'A cutoff környékét megemeli.' },
      { prompt: 'Miért hasznos ez vizuálisan?', answer: 'Mert a görbén rögtön látszik, mi fog történni a spektrummal.' },
    ],
    blocks: [{ type: 'filter-advanced' }],
  }
