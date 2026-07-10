import type { LessonDefinition } from '../../types/dsp'

export const tapeSaturationCharacterLesson: LessonDefinition = {
    id: 'tape-saturation-character',
    title: 'Tape saturáció karakterrétegei',
    shortTitle: 'Tape karakter',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A tape nem egyetlen görbe: pre-emphasis, programfüggő telítődés, head bump és magasvesztés együttese.',
    takeaway: 'Tape modellezésnél a frekvenciafüggő és időfüggő részek majdnem olyan fontosak, mint maga a szaturációs görbe.',
    formula: 'y[n] = LP(f(pre(x[n]) + bias))',
    beginnerText: [
      'A tape karaktertől nem csak több harmonikust kapsz, hanem más tranziensérzetet és más frekvenciaegyensúlyt is.',
      'Ezért sok tape pluginben az input EQ, a telítődés, a magaslekerekítés és az alacsony frekvenciás bump külön is jelen van.',
    ],
    mathText: [
      'A pre-emphasis/de-emphasis pár azt jelenti, hogy bizonyos tartományokat célzottabban küldesz bele a nemlinearitásba.',
      'A programfüggő drive-visszaesés egyszerű envelope-függő kompresszív viselkedéssel is közelíthető, a head bump és HF loss pedig lineáris blokkokkal finomítható.',
    ],
    quiz: [
      { prompt: 'Mi a pre-emphasis szerepe?', answer: 'A nemlinearitás előtt bizonyos sávokat jobban meg tud hajtani.' },
      { prompt: 'Miért nem csak clipper a tape?', answer: 'Mert frekvenciafüggő simítás és programfüggő telítődés is tartozik hozzá.' },
      { prompt: 'Mit ad a head bump?', answer: 'Enyhe alsó tartománybeli domborítást.' },
    ],
    blocks: [{ type: 'tape-character-advanced' }],
  }
