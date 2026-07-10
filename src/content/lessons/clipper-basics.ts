import type { LessonDefinition } from '../../types/dsp'

export const clipperBasicsLesson: LessonDefinition = {
    id: 'clipper-basics',
    title: 'Clipper: sima és mastering jelleg',
    shortTitle: 'Clipper',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'A clipper nem ugyanaz, mint a limiter: közvetlen hullámforma-vágás, ami lehet brutális vagy finomabban lekerekített.',
    takeaway: 'A mastering clipper és a sima hard clipper közti különbség gyakran a görbe alakjában és a hallható mellékhatások mértékében van.',
    beginnerText: [
      'A clipper közvetlenül levágja vagy lekerekíti a csúcsokat. Ettől sokszor hangosabbnak és sűrűbbnek tűnik a jel.',
      'Nem minden clipper ugyanaz: a mastering környezetben általában finomabb, kevésbé zizegő viselkedésre törekednek.',
      'A ceiling nem egy mágikus szabályszám, hanem az a belső plafon, ahol a hullámforma hajlítása vagy levágása elkezdődik.',
      'A gyakran emlegetett `0.5` főleg akkor kerül elő, ha a belső jeltartomány `-1...1`, és a tervező fél headroomot akar hagyni a clipper körül. Ez gyakori konvenció, de nem kötelező érték.',
    ],
    mathText: [
      'A különbség sokszor ugyanannak az alapötletnek a transfer curve-jében van: kemény törés vagy lágyabb plafonkezelés.',
      'A ceiling jelentése mindig a teljes gain stagingtől függ: más input trim, oversampling vagy output trim mellett ugyanaz a szám más karaktert adhat.',
    ],
    quiz: [
      { prompt: 'Mi a hard clipper lényege?', answer: 'A csúcsokat keményen levágja egy plafonnál.' },
      { prompt: 'Mitől más a mastering clipper?', answer: 'Lágyabban és kontrolláltabban fogja a csúcsokat, kevesebb durva mellékhatással.' },
      { prompt: 'Miért nem ugyanaz, mint a limiter?', answer: 'Mert a clipper közvetlen hullámforma-vágást végez, nem csak dinamikus gain-szabályozást.' },
      { prompt: 'Kötelező-e a 0.5 ceiling?', answer: 'Nem. Ez csak egy gyakori referencia bizonyos normalizált belső jelszinteknél.' },
    ],
    blocks: [{ type: 'clipper-advanced' }],
  }
