import type { LessonDefinition } from '../../types/dsp'

export const envelopeFollowerLesson: LessonDefinition = {
    id: 'envelope-follower',
    title: 'Envelope follower és detector alapok',
    shortTitle: 'Envelope',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'A jel amplitúdóburkának követése sok effekt alapja.',
    takeaway: 'Ha érted az envelope follower működését, könnyebb megérteni a kompresszorok, auto-wah-k és sidechain effektek belsejét.',
    beginnerText: [
      'Az envelope follower nem a gyors rezgést követi, hanem annak lassabb burkát, vagyis a jel erősségének változását.',
      'Ez rengeteg más effekt alatt ott van, még ha nem is látszik közvetlenül a kezelőfelületen.',
    ],
    mathText: [
      'A rectifier + attack/release simítás a legegyszerűbb és leggyakoribb detector-séma.',
    ],
    quiz: [
      { prompt: 'Mit követ az envelope follower?', answer: 'A jel amplitúdóburkát.' },
      { prompt: 'Miért kell attack/release?', answer: 'Hogy a követés kontrollált és sima legyen.' },
      { prompt: 'Hol használják?', answer: 'Kompresszorokban, auto-wah-ban, sidechain logikában.' },
    ],
    blocks: [{ type: 'envelope-follower-advanced' }],
  }
