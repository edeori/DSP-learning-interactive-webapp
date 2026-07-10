import type { LessonDefinition } from '../../types/dsp'

export const overdrivePedalModelLesson: LessonDefinition = {
    id: 'overdrive-pedal-model',
    title: 'Példa: overdrive pedál modell',
    shortTitle: 'Overdrive modell',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Aszimmetrikus clipping, bemeneti-kimeneti szűrés és a drive/tone összjátéka egy pedálban.',
    takeaway: 'Az overdrive hangja tipikusan nem egyetlen függvényből, hanem hangsúlyozott előszűrésből, clippingből és utóhangszínezésből áll össze.',
    formula: 'Hpre(z) -> f_asym(x) -> Hpost(z)',
    beginnerText: [
      'Egy overdrive pedál gyakran középre fókuszál, mielőtt torzítana, majd a clipping után újra hangszínez.',
      'Ezért lesz “pedálosabb” és fókuszáltabb, mint egy teljes amp sim vagy egy sima clipper.',
    ],
    mathText: [
      'A klasszikus megközelítésben a karaktert a diódás vagy aszimmetrikus clipping mellett a környező szűrők adják.',
      'A DAFx-07 megközelítés jól tanítható minta: conditioning filter, memoryless nonlinearity, EQ filter.',
    ],
    quiz: [
      { prompt: 'Miért fontos az aszimmetria?', answer: 'Más harmonikus szerkezetet hoz létre, gyakran több páros komponenssel.' },
      { prompt: 'Miért kell tone szabályzó?', answer: 'Mert a clipping elé és mögé rakott spektrum nagyban meghatározza a karaktert.' },
      { prompt: 'Miért nem ugyanaz, mint egy amp?', answer: 'Mert a pedál gyakran csak az első torzító szakasz jellegét modellezi, nem a teljes erősítő+hangfal láncot.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Mit nézz az interaktív modellen?',
          paragraphs: [
            'A `drive` emeli a clipping intenzitását, a `symmetry` aszimmetriát ad a pozitív és negatív félhullám közé, a `tone` pedig a torzítás előtti/utáni frekvenciatartalmat mozgatja.',
            'Így jól látható, hogy ugyanaz a clipping függvény teljesen másképp szól, ha más spektrumot tolsz bele.',
          ],
        },
      },
      { type: 'overdrive-pedal-advanced' },
    ],
    sources: [
      { label: 'DAFx-07: Distortion and Overdrive Pedals', url: 'https://dafx.labri.fr/main/papers/p189.pdf' },
    ],
  }
