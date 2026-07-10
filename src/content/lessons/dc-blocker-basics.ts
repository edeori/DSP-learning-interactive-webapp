import type { LessonDefinition } from '../../types/dsp'

export const dcBlockerBasicsLesson: LessonDefinition = {
    id: 'dc-blocker-basics',
    title: 'DC blocker: mi ez egyáltalán?',
    shortTitle: 'DC blocker',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A DC blocker azt takarítja el, amikor a jel középvonala elcsúszik a nulla környékéről.',
    takeaway: 'A DC blocker nem “hangszínszűrőként” érdekes, hanem azért, mert stabilizálja a jel középvonalát és megóvja a következő feldolgozó fokozatokat.',
    formula: 'y[n] = x[n] - LP(x[n])',
    beginnerText: [
      'Ideális esetben egy audiojel nagyjából a nulla körül leng. Ha valami miatt tartósan felfelé vagy lefelé eltolódik, azt DC offsetnek vagy középvonal-eltolódásnak hívjuk.',
      'A DC blocker ezt az eltolódást szedi ki. Ettől a jel újra középre kerül, és a következő torzító, kompresszor vagy mérő már nem félrecsúszott bemenettel dolgozik.',
    ],
    mathText: [
      'A legegyszerűbb DC blocker gyakorlati értelemben nagyon alacsony frekvenciás high-pass viselkedésű blokk. Nem a hasznos hanganyagot akarja vágni, hanem a nagyon lassú vagy konstans eltolódást.',
      'Nemlineáris láncokban ez különösen fontos, mert a bias, aszimmetria vagy hibás numerikus felhalmozódás könnyen eltolhatja a jel átlagát.',
    ],
    quiz: [
      { prompt: 'Mi a DC blocker feladata?', answer: 'A jel középvonal-eltolódásának eltávolítása.' },
      { prompt: 'Miért lehet baj a DC offset?', answer: 'Mert félrevezetheti a torzítókat, kompresszorokat, detektorokat és mérőket.' },
      { prompt: 'Hallatszik-e közvetlenül a DC blocker?', answer: 'Inkább közvetetten: tisztább, stabilabb működést ad a következő fokozatokban.' },
    ],
    blocks: [{ type: 'dc-blocker-advanced' }],
  }
