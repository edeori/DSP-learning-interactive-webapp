import type { LessonDefinition } from '../../types/dsp'

export const compressorFamiliesLesson: LessonDefinition = {
    id: 'compressor-families',
    title: 'Kompresszorok: opto, vari-mu, VCA, FET',
    shortTitle: 'Kompresszorok',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'A kompresszor nem egyetlen eszközfajta: különböző érzékelési és gain-cell karakterek más viselkedést adnak.',
    takeaway: 'A kompresszor karakterét nem csak a threshold és ratio adja, hanem az attack/release dinamika és a gain cell típusa is.',
    formula: 'y[n] = g[n] * x[n]',
    beginnerText: [
      'A kompresszor automatikusan csökkenti a jel erős részeit egy szabályrendszer szerint. Ettől lehet kontrolláltabb, sűrűbb vagy ütősebb a hang.',
      'Az opto, vari-mu, VCA és FET nem egyszerű marketingcímke: más reakcióidőt, más “érzetet” és más használati szokást jelentenek.',
    ],
    mathText: [
      'A kompresszor tipikusan envelope detectorból, döntési görbéből és time-constant simításból áll. A különböző családok inkább a görbe és az időállandó viselkedésében térnek el.',
    ],
    quiz: [
      { prompt: 'Mi a threshold?', answer: 'Az a szint, amely fölött a kompresszor erősebben elkezd dolgozni.' },
      { prompt: 'Mi a ratio?', answer: 'Megmutatja, mennyire fogja vissza a threshold fölötti jelet.' },
      { prompt: 'Miért más az opto és a FET?', answer: 'Mert más reakciódinamikát és karaktert adnak.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Mit figyelj a modellen?',
          paragraphs: [
            'Az interaktív részben nem hardver-pontos emulációt látsz, hanem a fő DSP viselkedési különbségeket: görbe, gain reduction tempó, visszaengedés karaktere.',
            'A gain reduction görbén rögtön látható, mennyire gyors vagy lomha az adott család, a bemenet/kimenet hullámformán pedig az, hogyan fogja a tranzienscsúcsokat.',
          ],
        },
      },
      { type: 'compressor-advanced' },
    ],
    sources: [
      { label: 'DAFX archive', url: 'https://www.dafx.de/paper-archive/' },
    ],
  }
