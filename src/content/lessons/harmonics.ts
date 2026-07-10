import type { LessonDefinition } from '../../types/dsp'

export const harmonicsLesson: LessonDefinition = {
    id: 'harmonics',
    title: 'Harmónikusok és overtone-ok',
    shortTitle: 'Harmónikusok',
    status: 'ready',
    section: 'Alapozás',
    summary: 'Az összetett hangok több szinusz összegéből állnak, és az arányok adják a hangszínt.',
    takeaway: 'EQ, torzítás és szintézis közben mindig a harmonikus eloszlást formálod, vagy közvetlenül, vagy közvetve.',
    formula: 'x(t) = Σ A_n sin(2π n f_0 t)',
    beginnerText: ['Egy 440 Hz-es alaphang fölött ott lehet a 880, 1320, 1760 Hz és így tovább. Ezek együtt adják a karaktert.', 'Más amplitúdó-eloszlás más timbre-t jelent. Ezért más a fuvola, gitár és torzított gitár hangszíne még azonos hangmagasságnál is.'],
    mathText: ['Az egész számú többszörösök a harmonikusok. A lecsengési görbe meghatározza, mennyi energia marad a magasabb partialokban.', 'A páros és páratlan készlet külön választása jól mutatja, miért viselkednek máshogy bizonyos hullámformák és waveshaperek.'],
    quiz: [
      { prompt: 'Mi az 1. harmonikus 440 Hz-nél?', answer: 'Maga az alaphang, 440 Hz.' },
      { prompt: 'Mit okoz a lassabb amplitúdó-lecsengés?', answer: 'Több magas harmonikust és fényesebb hangszínt.' },
      { prompt: 'Miért hasznos a páratlan/páros nézet?', answer: 'Könnyebb megérteni, milyen spektrumot hoznak létre különböző jelek és torzítók.' },
    ],
    blocks: [{ type: 'harmonics' }],
  }
