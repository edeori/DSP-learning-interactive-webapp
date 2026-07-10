import type { LessonDefinition } from '../../types/dsp'

export const hysteresisBasicsLesson: LessonDefinition = {
    id: 'hysteresis-basics',
    title: 'Hiszterézis',
    shortTitle: 'Hiszterézis',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A hiszterézis azt jelenti, hogy a kimenet nem csak a pillanatnyi bemenettől, hanem az előzményektől is függ.',
    takeaway: 'Ezért tud két azonos pillanatnyi jelszint másképp viselkedni attól függően, hogy a rendszer éppen “felfelé” vagy “lefelé” tartott.',
    formula: 'y[n] = f(x[n], y[n-1])',
    beginnerText: [
      'A legegyszerűbb torzító modellek memória nélküliek: ugyanarra a bemenetre mindig ugyanazt adják vissza. A hiszterézis ennél összetettebb, mert van benne emlékezet.',
      'Ez gyakran tape, transformer vagy más mágneses jellegű rendszereknél kerül elő. Hallásra ettől a hang nem csak torzabb, hanem tapadósabb, lassabban elengedő vagy “vasasabb” érzetű is lehet.',
    ],
    mathText: [
      'A hiszterézis miatt a transfer curve nem egyetlen vonal, hanem hurok lehet: külön út tartozik a növekvő és a csökkenő bemeneti állapothoz.',
      'Ez már nem tisztán memoryless waveshaping, hanem állapotfüggő nemlinearitás. Emiatt a spektrum és a tranziensreakció is más lesz, mint egy statikus görbénél.',
    ],
    quiz: [
      { prompt: 'Mi a hiszterézis lényege?', answer: 'Az, hogy a kimenet az előzményektől is függ, nem csak az aktuális bemenettől.' },
      { prompt: 'Miért lesz ilyenkor hurok a görbén?', answer: 'Mert ugyanaz a bemenet más kimenetet adhat növekvő és csökkenő irányban.' },
      { prompt: 'Hol érdekes ez audio DSP-ben?', answer: 'Tape-, transformer- és más mágneses vagy állapotfüggő modelleknél.' },
    ],
    blocks: [{ type: 'hysteresis-advanced' }],
  }
