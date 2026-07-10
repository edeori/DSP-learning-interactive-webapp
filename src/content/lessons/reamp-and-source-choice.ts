import type { LessonDefinition } from '../../types/dsp'

export const reampAndSourceChoiceLesson: LessonDefinition = {
    id: 'reamp-and-source-choice',
    title: 'DI, amp mic és reamp workflow',
    shortTitle: 'Reamp workflow',
    status: 'ready',
    section: 'Felvétel és forrásanyag',
    summary: 'Mikor jó a DI, mikor kell amp mikrofonnal felvenni, és hogyan segít a reamp a fejlesztésben és a produkcióban.',
    takeaway: 'A reamp workflow ideális fejlesztéshez: ugyanazt a DI forrást több modellen, amp simeken és IR-eken is végig tudod tolni.',
    beginnerText: [
      'A DI felvétel tiszta és újrapróbálható. Az amp mic már készebb hangzás, de kevésbé rugalmas.',
      'Fejlesztésnél a DI forrás azért erős, mert ugyanazt a bemenetet sok különböző DSP láncon át tudod küldeni.',
    ],
    mathText: [
      'A reamp workflow tulajdonképpen kontrollált input normalizációt is jelent: ugyanazzal a forrásanyaggal mérheted különböző algoritmusok reakcióját.',
      'Ez különösen fontos nemlineáris rendszerek összehasonlításánál.',
    ],
    quiz: [
      { prompt: 'Miért jó a DI fejlesztéshez?', answer: 'Mert ugyanaz a száraz forrás sokféle modellen újrafuttatható.' },
      { prompt: 'Mi a hátránya a csak mikrofonozott felvételnek?', answer: 'Már eleve benne van a láda, mikrofon és a helyiség karaktere.' },
      { prompt: 'Mi a reamp lényege?', answer: 'A DI jelet később újra küldöd más feldolgozóláncra vagy erősítőre.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Melyik forrást mikor használd?',
          paragraphs: [
            'Ha teljes kontroll kell az utómunka és a fejlesztés felett, rögzíts DI-t. Ha a játékos azonnal a valódi amp válaszára játszik, az amp mikrofonnal vett jel sokszor inspirálóbb.',
            'A legjobb workflow gyakran a kettő együtt: DI + amp mic, hogy később összevethető legyen, hol és mit csinál a DSP.',
          ],
        },
      },
    ],
    sources: [
      { label: 'Radial: DI vs preamps', url: 'https://www.radialeng.com/blog/dis-vs-preamps' },
      { label: 'Radial electric / reamp context', url: 'https://www.radialeng.com/electric' },
    ],
  }
