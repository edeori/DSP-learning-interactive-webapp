import type { LessonDefinition } from '../../types/dsp'

export const phaseLesson: LessonDefinition = {
    id: 'phase',
    title: 'Fázis',
    shortTitle: 'Fázis',
    status: 'ready',
    section: 'Haladó DSP',
    summary: 'Két azonos frekvenciájú jel összege attól függ, mekkora köztük a fáziseltérés.',
    takeaway: 'Doboknál, DI + amp kombónál és többmikrofonos felvételnél a fázisviszonyok konkrétan hangszínt és punchot döntenek el.',
    formula: 'x_1[n] + x_2[n + φ]',
    beginnerText: ['A két hullám lehet ugyanaz a hangmagasság, mégis erősíthetik vagy gyengíthetik egymást.', 'Ezért kell figyelni a phase alignment pluginekre és a több forrásból érkező azonos jelre.'],
    mathText: ['Az összeg amplitúdója a relatív fázisból vezethető le. 180°-nál ideális esetben teljes kioltás történik.', 'A gyakorlatban a frekvenciafüggő késleltetés miatt ez ritkán teljesen egyforma minden sávban.'],
    quiz: [
      { prompt: 'Mi történik 0°-nál?', answer: 'A két jel teljesen együtt mozog, ezért erősítik egymást.' },
      { prompt: 'Mi történik 180°-nál?', answer: 'Ideális esetben kioltják egymást.' },
      { prompt: 'Hol kritikus ez a gyakorlatban?', answer: 'Többmikrofonos felvételnél és párhuzamos jelutaknál.' },
    ],
    blocks: [{ type: 'phase' }],
  }
