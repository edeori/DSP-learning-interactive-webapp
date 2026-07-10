import type { LessonDefinition } from '../../types/dsp'

export const tapeSaturatorAdvancedLesson: LessonDefinition = {
    id: 'tape-saturator-advanced',
    title: 'Haladó: tape saturator algoritmus',
    shortTitle: 'Tape advanced',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Mit modellez egy tape saturator plugin: bias, head bump, magasvesztés, meghajtásfüggő telítődés és harmonikus viselkedés.',
    takeaway: 'A tape saturator nem egyszerű clipper, hanem több egymásra rakódó jelenség együttese.',
    formula: 'y[n] ≈ LP(tanh(drive * (x[n] + bias + bump)))',
    beginnerText: ['A tape modell lényege, hogy a szalag nem teljesen lineárisan viszi át a jelet. Meghajtásnál egyszerre kapsz telítést, kompressziót és magaslekerekítést.', 'A bias és a frekvenciafüggő viselkedés miatt a tape karakter nem ugyanaz, mint egy sima soft clip.'],
    mathText: ['Egy egyszerű közelítésben van bemeneti meghajtás, munkapont-eltolás, nemlineáris telítő függvény, majd valamilyen frekvenciafüggő utóalakítás.', 'A head bump és a HF loss együtt adja azt az érzetet, hogy a tape egyszerre vastagít és simít.'],
    quiz: [
      { prompt: 'Mi a bias szerepe?', answer: 'Eltolja a működési pontot, így aszimmetriát és más harmonikus viselkedést is hozhat.' },
      { prompt: 'Mi a head bump?', answer: 'Alacsony frekvenciás kiemelés jelleg a tape rendszerben.' },
      { prompt: 'Miért nem csak clipper egy tape saturator?', answer: 'Mert frekvenciafüggő veszteség és kompressziós jelleg is van benne.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Mit tud egy tape saturator plugin a gyakorlatban?',
          paragraphs: [
            'Egy valós plugin gyakran több részből áll: input trim, esetleges pre-emphasis, nemlineáris telítés, bias vagy aszimmetria, magasvesztés, low-frequency head bump, output trim, néha zaj és wow/flutter.',
            'A drive növelésével nem csak több harmonikus jön létre. Gyakran nő az átlagos sűrűség, csökkennek a tranziensek csúcsai, és a legfelső tartomány kissé lekerekedik.',
            'A bias tipikusan ott érdekes, ahol a pozitív és negatív félhullám nem pontosan ugyanúgy viselkedik. Ettől más lehet a harmonikus szerkezet, különösen páros összetevőkben.',
          ],
          bullets: [
            'pre-emphasis/de-emphasis: a telítési érzékenység frekvenciafüggővé tehető',
            'bias: munkapont-eltolás, aszimmetria',
            'head bump: enyhe low-end púp',
            'HF loss: magasak lekerekítése nagy meghajtásnál',
          ],
        },
      },
      { type: 'tape-saturator-advanced' },
    ],
    sources: [
      { label: 'Airwindows ToTape9', url: 'https://www.airwindows.com/totape9/' },
      { label: 'Airwindows source repository', url: 'https://github.com/airwindows/airwindows' },
    ],
  }
