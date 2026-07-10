import type { LessonDefinition } from '../../types/dsp'

export const aliasingLesson: LessonDefinition = {
    id: 'aliasing',
    title: 'Aliasing és oversampling',
    shortTitle: 'Aliasing',
    status: 'ready',
    section: 'Haladó DSP',
    summary: 'A Nyquist fölötti komponensek visszahajlanak, ezért torzítóknál különösen fontos az oversampling.',
    takeaway: 'Oversampling nélkül a torzító saját hibahangokat dobhat vissza a hallható sávba.',
    formula: 'f_N = F_s / 2',
    beginnerText: ['Ha a torzítás túl magas harmonikusokat gyárt, a rendszer már nem tudja őket helyesen ábrázolni.', 'Ilyenkor ezek visszahajlanak a hallható tartományba, és oda nem illő komponenseket hoznak létre.'],
    mathText: ['Az alias komponens a diszkrét frekvencia-tér periodicitásából jön. Oversamplinggel kitolod a belső Nyquist-határt.', 'A ploton a Nyquist fölötti eredeti komponensek és a visszahajló helyettesük külön színnel jelenik meg.'],
    quiz: [
      { prompt: 'Mi a Nyquist frekvencia?', answer: 'A sample rate fele.' },
      { prompt: 'Mi történik Nyquist fölött?', answer: 'A komponens aliasolva visszahajlik.' },
      { prompt: 'Miért segít az oversampling?', answer: 'Mert magasabb belső frekvenciatartományban történik a nemlineáris feldolgozás.' },
    ],
    blocks: [{ type: 'aliasing' }],
  }
