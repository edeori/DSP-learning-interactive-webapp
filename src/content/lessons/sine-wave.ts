import type { LessonDefinition } from '../../types/dsp'

export const sineWaveLesson: LessonDefinition = {
    id: 'sine-wave',
    title: 'Szinuszhullám',
    shortTitle: 'Szinusz',
    status: 'ready',
    section: 'Alapozás',
    summary: 'Az audio DSP alap építőkockája: amplitúdó, frekvencia, fázis és sample rate.',
    takeaway: 'Ha érted a szinuszt, érted az LFO-kat, oszcillátorokat, fáziseltolást és az alap spektrális intuíciót is.',
    formula: 'y[n] = A * sin(2π f n / Fs + φ)',
    beginnerText: ['A frekvencia megmondja, milyen gyorsan ismétlődik a hullám. Az amplitúdó a kilengés nagysága.', 'A fázis azt mondja meg, hol indul a hullám a cikluson belül. Két azonos frekvenciájú jel ettől még eltérhet.'],
    mathText: ['A szinusz periódusa `1 / f`, a sample-ekben mért hullámhossz pedig `Fs / f`.', 'A fázis radiánban kényelmes a számoláshoz, de plugin UI-ban gyakran fokban kommunikáljuk.'],
    quiz: [
      { prompt: 'Mit csinál az amplitúdó?', answer: 'A jel függőleges kilengését szabályozza.' },
      { prompt: 'Mitől rövidebb a periódus?', answer: 'Nagyobb frekvenciától.' },
      { prompt: 'Mit jelent a fázis?', answer: 'A hullám kezdőpozícióját a cikluson belül.' },
    ],
    blocks: [{ type: 'sine-wave' }],
  }
