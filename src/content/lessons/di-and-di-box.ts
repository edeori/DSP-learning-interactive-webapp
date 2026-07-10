import type { LessonDefinition } from '../../types/dsp'

export const diAndDiBoxLesson: LessonDefinition = {
    id: 'di-and-di-box',
    title: 'DI jel és DI box',
    shortTitle: 'DI és DI box',
    status: 'ready',
    section: 'Felvétel és forrásanyag',
    summary: 'Mi az a DI jel, miért unbalanced a hangszerkimenet, és hogyan segít ezen a DI box.',
    takeaway: 'A DI box nem csak csatlakozóátalakító: jelút-minőséget, zajállóságot és újrafeldolgozhatóságot ad.',
    beginnerText: [
      'A gitár vagy basszus pickupja tipikusan nagy impedanciás, {{term:unbalanced}} jelet ad. Ez rövidebb kábelekre jó, de hosszabb úton zajosabbá válhat.',
      'A {{term:DI}} box ezt alakítja át {{term:balanced}} jellé, így stabilabban és tisztábban vihető tovább a felvételi láncban.',
    ],
    mathText: [
      'A hangszerkimenet, kábelkapacitás és bemeneti impedancia együtt frekvenciafüggő viselkedést és zajérzékenységet okozhat.',
      'A DI lánc egy pluginfejlesztő számára is lényeges, mert a nyers bemeneti spektrum és a tranzienskarakter később mindent befolyásol.',
    ],
    quiz: [
      { prompt: 'Miért jobb hosszú útra a balanced jel?', answer: 'Mert jobban ellenáll a külső zajnak és stabilabban vihető nagyobb távolságra.' },
      { prompt: 'Miért érdemes DI-t rögzíteni?', answer: 'Mert tiszta, újrafeldolgozható és jól összehasonlítható referenciajelet ad.' },
      { prompt: 'A DI box csak hangerőt változtat?', answer: 'Nem, impedanciát és jelvezetési formát is illeszt.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Mit figyelj a vizualizáción?',
          paragraphs: [
            'Kapcsold ki-be a DI boxot, növeld a kábelhosszt, és figyeld meg, hogyan változik a zajosság és a spektrum. Ez nem laborpontosságú villamos modell, hanem hallható és fejlesztői intuíciót adó szemléltetés.',
          ],
        },
      },
      { type: 'di-box-advanced' },
    ],
    sources: [
      { label: 'Radial: What is a DI?', url: 'https://www.radialeng.com/what-is-a-direct-box' },
      { label: 'Radial: Direct Boxes Overview', url: 'https://www.radialeng.com/blog/direct-boxes-a-brief-overview' },
    ],
  }
