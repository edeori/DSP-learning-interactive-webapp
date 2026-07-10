import type { LessonDefinition } from '../../types/dsp'

export const fuzzModelLesson: LessonDefinition = {
    id: 'fuzz-model',
    title: 'Példa: fuzz mint külön torzításfajta',
    shortTitle: 'Fuzz',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Miért más a fuzz, mint a sima torzító: agresszívebb átviteli görbe, gate-szerű lecsengés és szélsőséges harmonikus szerkezet.',
    takeaway: 'A fuzz nem egyszerűen több drive, hanem más karakterlogika.',
    beginnerText: [
      'A fuzz sokszor szétszaggatja a jelet, nem csak lekerekíti. Emiatt nyersebb, recsegőbb és néha szándékosan “hibásabb” karaktert ad.',
      'Gitárnál ez teljesen más játékérzetet jelent, mint egy overdrive vagy klasszikus distortion.',
    ],
    mathText: [
      'DSP-ben a fuzz jól közelíthető erős aszimmetriával, gating-jelleggel és sokkal agresszívebb nemlinearitással, mint az overdrive.',
    ],
    quiz: [
      { prompt: 'Miért más a fuzz?', answer: 'Mert gyakran gate-szerűbb, agresszívebb és szélsőségesebb, mint az overdrive.' },
      { prompt: 'Miért számít a bias?', answer: 'Mert aszimmetriát és más félhullám-viselkedést okoz.' },
      { prompt: 'Mit okozhat a gate?', answer: 'Szakadozó, sputteres lecsengést.' },
    ],
    blocks: [{ type: 'fuzz-advanced' }],
  }
