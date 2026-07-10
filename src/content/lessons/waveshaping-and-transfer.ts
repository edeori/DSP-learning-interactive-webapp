import type { LessonDefinition } from '../../types/dsp'

export const waveshapingAndTransferLesson: LessonDefinition = {
    id: 'waveshaping-and-transfer',
    title: 'Waveshaping és transfer görbék',
    shortTitle: 'Transfer görbék',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A waveshaping konkrétan azt jelenti, hogy egy transfer görbével újrarajzolod a jel amplitúdóit.',
    takeaway: 'Ha a transfer görbét érted, a torzító plugin már nem fekete doboz.',
    formula: 'y = f(x)',
    beginnerText: ['A waveshaping nem más, mint bemenet-kimenet leképezés sample-enként. Egy adott bemeneti értékből a görbe szabja meg a kimenetet.', 'A görbe alakja eldönti, mennyire kerekít, mennyire vág és mennyire lesz aszimmetrikus a torzítás.'],
    mathText: ['A függvény deriváltja megmutatja, hol mennyire lineáris vagy kompresszív a leképezés. Az aszimmetria páros harmonikusokat, a keményebb törések magasabb rendű összetevőket is erősítenek.', 'Ez a fejezet átvezet a konkrét torzító karakterekhez és a tape modellekhez.'],
    quiz: [
      { prompt: 'Mi a waveshaping?', answer: 'Sample-enkénti nemlineáris leképezés egy transfer görbével.' },
      { prompt: 'Mit csinál az aszimmetria?', answer: 'Könnyebben termel páros harmonikusokat.' },
      { prompt: 'Mitől lesz agresszívebb a hang?', answer: 'Keményebb törésű vagy meredekebben telítő görbétől.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Miért alapfogalom a transfer curve?',
          paragraphs: [
            'A legtöbb saturator plugin belsejében van valamilyen görbe, ami a sample értékét átírja. Ez lehet egyszerű `tanh`, lehet összetett analóg modell közelítés vagy több fokozat lánca.',
            'Ha növeled a drive-ot, valójában sokszor nem mást csinálsz, mint ugyanabba a görbébe nagyobb amplitúdóval tolod bele a jelet.',
          ],
        },
      },
      { type: 'distortion-families' },
    ],
  }
