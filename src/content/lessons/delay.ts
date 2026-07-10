import type { LessonDefinition } from '../../types/dsp'

export const delayLesson: LessonDefinition = {
    id: 'delay',
    title: 'Delay és sample offset',
    shortTitle: 'Delay',
    status: 'ready',
    section: 'Haladó DSP',
    summary: 'Pár sample csúszás már mérhető időeltolást és hallható különbséget okozhat.',
    takeaway: 'A sample-alapú időgondolkodás phase alignmentnél és alacsony késésű pluginfejlesztésnél alapkövetelmény.',
    formula: 'y[n] = x[n - d]',
    beginnerText: ['A delay nem feltétlenül nagy, visszhangos effekt. Pár sample eltolás is számít.', 'Minél nagyobb a sample rate, annál rövidebb időt jelent egyetlen sample.'],
    mathText: ['A késleltetés diszkrét formában indexelt eltolás. Ennek időbeli megfelelője `d / Fs` másodperc.', 'Ez a kapcsolat lényeges minden sample delay és fractional delay implementációnál.'],
    quiz: [
      { prompt: 'Mit jelent az 1 sample delay?', answer: 'A jel egyetlen mintával később jelenik meg.' },
      { prompt: 'Miért függ a ms érték a sample rate-től?', answer: 'Mert ugyanannyi sample különböző időhosszt fed le más-más mintavételezésnél.' },
      { prompt: 'Hol fontos ez pluginben?', answer: 'Phase alignmentnél, delay effekteknél és latency kezelésnél.' },
    ],
    blocks: [{ type: 'delay' }],
  }
